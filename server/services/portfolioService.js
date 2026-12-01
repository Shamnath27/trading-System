const mongoose = require('mongoose');
const Portfolio = require('../models/Portfolio');
const Holding = require('../models/Holding');
const Transaction = require('../models/Transaction');
const Trade = require('../models/Trade');
const marketDataService = require('./marketData/marketDataService');
const logger = require('../utils/logger');

/**
 * Get portfolio with calculated real-time holdings, PnL, total value and returns
 * @param {string} portfolioId
 * @param {string} userId
 */
const getPortfolioWithValues = async (portfolioId, userId) => {
  const query = { _id: portfolioId, isDeleted: false };
  if (userId) {
    query.owner = userId;
  }

  const portfolio = await Portfolio.findOne(query);
  if (!portfolio) {
    throw new Error('Portfolio not found or access denied');
  }

  const holdings = await Holding.find({ portfolio: portfolio._id, quantity: { $gt: 0 } });

  let totalCost = 0;
  let totalHoldingsValue = 0;

  const enrichedHoldings = await Promise.all(
    holdings.map(async (holding) => {
      let currentPrice = holding.avgCostPrice;
      try {
        const quote = await marketDataService.getQuote(holding.symbol, holding.assetType);
        if (quote && typeof quote.price === 'number') {
          currentPrice = quote.price;
        }
      } catch (err) {
        logger.warn(`Could not get live quote for ${holding.symbol}: ${err.message}`);
      }

      const invested = +(holding.quantity * holding.avgCostPrice).toFixed(2);
      const curVal = +(holding.quantity * currentPrice).toFixed(2);
      const pnl = +(curVal - invested).toFixed(2);
      const pnlPercent = invested > 0 ? +((pnl / invested) * 100).toFixed(2) : 0;

      totalCost += invested;
      totalHoldingsValue += curVal;

      return {
        ...holding.toObject(),
        currentPrice: +currentPrice.toFixed(2),
        investedValue: invested,
        currentValue: curVal,
        unrealizedPnL: pnl,
        unrealizedPnLPercent: pnlPercent
      };
    })
  );

  totalCost = +totalCost.toFixed(2);
  totalHoldingsValue = +totalHoldingsValue.toFixed(2);
  const totalValue = +(portfolio.cashBalance + totalHoldingsValue).toFixed(2);
  const unrealizedPnL = +(totalHoldingsValue - totalCost).toFixed(2);
  const totalReturn = totalCost > 0 ? +((unrealizedPnL / totalCost) * 100).toFixed(2) : 0;

  return {
    ...portfolio.toObject(),
    cashBalance: portfolio.cashBalance,
    totalCost,
    totalHoldingsValue,
    totalValue,
    unrealizedPnL,
    totalReturn,
    holdings: enrichedHoldings
  };
};

/**
 * Execute paper trade order (buy / sell) atomically
 * @param {string} portfolioId
 * @param {string} [userId]
 * @param {object} orderDetails
 */
const executePaperOrder = async (portfolioId, userId, orderDetails = {}) => {
  const {
    symbol,
    side,
    quantity,
    price,
    fees: customFees,
    orderType = 'market',
    limitPrice,
    notes = '',
    assetType = 'stock',
    companyName = ''
  } = orderDetails;

  const cleanSymbol = symbol.trim().toUpperCase();
  const numQuantity = Number(quantity);

  if (!numQuantity || numQuantity <= 0) {
    throw new Error('Quantity must be greater than zero');
  }

  let session = null;
  try {
    session = await mongoose.startSession();
    session.startTransaction();
  } catch (err) {
    session = null;
  }

  try {
    const portfolioQuery = { _id: portfolioId, isDeleted: false };
    if (userId) {
      portfolioQuery.owner = userId;
    }

    const portfolio = await Portfolio.findOne(portfolioQuery).session(session || undefined);
    if (!portfolio) {
      throw new Error('Portfolio not found or access denied');
    }

    // Determine execution price
    let executionPrice = price;
    if (!executionPrice) {
      const quote = await marketDataService.getQuote(cleanSymbol, assetType);
      if (!quote || !quote.price) {
        throw new Error(`Unable to fetch real-time market price for ${cleanSymbol}`);
      }
      executionPrice = quote.price;
    }

    if (orderType === 'limit') {
      if (!limitPrice) {
        throw new Error('limitPrice is required when orderType is limit');
      }
      if (side === 'buy' && executionPrice > limitPrice) {
        throw new Error(`Limit price INR ${limitPrice} is below market price INR ${executionPrice}. Buy order cancelled.`);
      }
      if (side === 'sell' && executionPrice < limitPrice) {
        throw new Error(`Limit price INR ${limitPrice} is above market price INR ${executionPrice}. Sell order cancelled.`);
      }
      executionPrice = limitPrice;
    }

    const tradeGross = +(numQuantity * executionPrice).toFixed(2);
    const fees = customFees !== undefined ? Number(customFees) : +(tradeGross * 0.0005).toFixed(2); // 0.05% default

    let holding = await Holding.findOne({
      portfolio: portfolio._id,
      symbol: cleanSymbol
    }).session(session || undefined);

    let createdTrade;
    let createdTransaction;

    // BUY ORDER
    if (side === 'buy') {
      const totalRequired = +(tradeGross + fees).toFixed(2);
      if (portfolio.cashBalance < totalRequired) {
        throw new Error(`Insufficient cash balance. Required: INR ${totalRequired}, Available: INR ${portfolio.cashBalance}`);
      }

      portfolio.cashBalance = +(portfolio.cashBalance - totalRequired).toFixed(2);
      await portfolio.save({ session: session || undefined });

      if (holding) {
        const currentCost = holding.quantity * holding.avgCostPrice;
        const newCost = currentCost + tradeGross;
        const newQuantity = +(holding.quantity + numQuantity).toFixed(4);
        holding.avgCostPrice = +(newCost / newQuantity).toFixed(2);
        holding.quantity = newQuantity;
        if (companyName) holding.companyName = companyName;
        holding.lastUpdatedAt = new Date();
        await holding.save({ session: session || undefined });
      } else {
        const [newHolding] = await Holding.create(
          [
            {
              portfolio: portfolio._id,
              symbol: cleanSymbol,
              exchange: 'NSE',
              assetType: assetType || 'stock',
              companyName: companyName || cleanSymbol,
              quantity: numQuantity,
              avgCostPrice: executionPrice,
              currency: portfolio.currency,
              lastUpdatedAt: new Date()
            }
          ],
          session ? { session } : {}
        );
        holding = newHolding;
      }

      const [tx] = await Transaction.create(
        [
          {
            portfolio: portfolio._id,
            type: 'buy',
            symbol: cleanSymbol,
            companyName: companyName || cleanSymbol,
            quantity: numQuantity,
            price: executionPrice,
            totalAmount: totalRequired,
            fees,
            currency: portfolio.currency,
            executedAt: new Date(),
            notes: notes || `Executed ${orderType} BUY for ${numQuantity} ${cleanSymbol}`
          }
        ],
        session ? { session } : {}
      );
      createdTransaction = tx;

      const [tr] = await Trade.create(
        [
          {
            portfolio: portfolio._id,
            symbol: cleanSymbol,
            companyName: companyName || cleanSymbol,
            side: 'long',
            entryPrice: executionPrice,
            quantity: numQuantity,
            fees,
            openedAt: new Date(),
            status: 'open',
            strategy: 'Paper Order',
            tags: [assetType, orderType],
            notes
          }
        ],
        session ? { session } : {}
      );
      createdTrade = tr;
    }
    // SELL ORDER
    else if (side === 'sell') {
      if (!holding || holding.quantity < numQuantity) {
        throw new Error(`Insufficient holdings. You own ${holding ? holding.quantity : 0} ${cleanSymbol}, requested to sell ${numQuantity}`);
      }

      const netProceeds = +(tradeGross - fees).toFixed(2);
      portfolio.cashBalance = +(portfolio.cashBalance + netProceeds).toFixed(2);
      await portfolio.save({ session: session || undefined });

      const entryPrice = holding.avgCostPrice;
      const realizedPnL = +((executionPrice - entryPrice) * numQuantity - fees).toFixed(2);
      const realizedPnLPercent = entryPrice > 0 ? +(((executionPrice - entryPrice) / entryPrice) * 100).toFixed(2) : 0;

      if (holding.quantity === numQuantity) {
        await Holding.findByIdAndDelete(holding._id).session(session || undefined);
        holding = null;
      } else {
        holding.quantity = +(holding.quantity - numQuantity).toFixed(4);
        holding.lastUpdatedAt = new Date();
        await holding.save({ session: session || undefined });
      }

      const [tx] = await Transaction.create(
        [
          {
            portfolio: portfolio._id,
            type: 'sell',
            symbol: cleanSymbol,
            companyName: companyName || cleanSymbol,
            quantity: numQuantity,
            price: executionPrice,
            totalAmount: netProceeds,
            fees,
            currency: portfolio.currency,
            executedAt: new Date(),
            notes: notes || `Executed ${orderType} SELL for ${numQuantity} ${cleanSymbol}`
          }
        ],
        session ? { session } : {}
      );
      createdTransaction = tx;

      const [tr] = await Trade.create(
        [
          {
            portfolio: portfolio._id,
            symbol: cleanSymbol,
            companyName: companyName || cleanSymbol,
            side: 'long',
            entryPrice,
            exitPrice: executionPrice,
            quantity: numQuantity,
            fees,
            openedAt: holding?.createdAt || new Date(),
            closedAt: new Date(),
            status: 'closed',
            pnl: realizedPnL,
            pnlPercent: realizedPnLPercent,
            strategy: 'Paper Order',
            tags: [assetType, orderType],
            notes
          }
        ],
        session ? { session } : {}
      );
      createdTrade = tr;
    } else {
      throw new Error(`Unsupported order side: ${side}`);
    }

    if (session) {
      await session.commitTransaction();
      session.endSession();
    }

    return {
      portfolio: {
        id: portfolio._id,
        name: portfolio.name,
        remainingCash: portfolio.cashBalance
      },
      order: {
        symbol: cleanSymbol,
        side,
        quantity: numQuantity,
        executionPrice,
        fees,
        totalAmount: tradeGross,
        orderType
      },
      holding,
      trade: createdTrade,
      transaction: createdTransaction
    };
  } catch (error) {
    if (session) {
      await session.abortTransaction();
      session.endSession();
    }
    throw error;
  }
};

/**
 * Calculate full performance metrics for a portfolio
 * @param {string} portfolioId
 */
const calculatePerformance = async (portfolioId) => {
  const [closedTrades, openTrades, portfolio, holdings] = await Promise.all([
    Trade.find({ portfolio: portfolioId, status: 'closed' }).sort({ closedAt: 1 }),
    Trade.find({ portfolio: portfolioId, status: 'open' }),
    Portfolio.findById(portfolioId),
    Holding.find({ portfolio: portfolioId, quantity: { $gt: 0 } })
  ]);

  if (!portfolio) {
    throw new Error('Portfolio not found');
  }

  const totalTrades = closedTrades.length;
  const winningTrades = closedTrades.filter((t) => (t.pnl || 0) > 0);
  const losingTrades = closedTrades.filter((t) => (t.pnl || 0) < 0);

  const winRate = totalTrades > 0 ? +((winningTrades.length / totalTrades) * 100).toFixed(2) : 0;
  const totalPnL = +closedTrades.reduce((sum, t) => sum + (t.pnl || 0), 0).toFixed(2);

  const totalWon = winningTrades.reduce((sum, t) => sum + (t.pnl || 0), 0);
  const totalLost = Math.abs(losingTrades.reduce((sum, t) => sum + (t.pnl || 0), 0));

  const avgWin = winningTrades.length > 0 ? +(totalWon / winningTrades.length).toFixed(2) : 0;
  const avgLoss = losingTrades.length > 0 ? +(totalLost / losingTrades.length).toFixed(2) : 0;
  const profitFactor = totalLost > 0 ? +(totalWon / totalLost).toFixed(2) : totalWon > 0 ? 3.5 : 1.0;

  // Max drawdown calculation based on closed trades cumulative equity
  let peak = 100000;
  let runningEquity = 100000;
  let maxDrawdown = 0;

  closedTrades.forEach((trade) => {
    runningEquity += trade.pnl || 0;
    if (runningEquity > peak) {
      peak = runningEquity;
    }
    const dd = peak > 0 ? ((peak - runningEquity) / peak) * 100 : 0;
    if (dd > maxDrawdown) {
      maxDrawdown = dd;
    }
  });

  maxDrawdown = +maxDrawdown.toFixed(2);

  // Best & worst trades
  const sortedByPnL = [...closedTrades].sort((a, b) => (b.pnl || 0) - (a.pnl || 0));
  const bestTrade = sortedByPnL.length > 0 ? sortedByPnL[0] : null;
  const worstTrade = sortedByPnL.length > 0 ? sortedByPnL[sortedByPnL.length - 1] : null;

  // Asset allocation
  let totalHoldingsVal = 0;
  const assetAllocation = holdings.map((h) => {
    const val = +(h.quantity * h.avgCostPrice).toFixed(2);
    totalHoldingsVal += val;
    return {
      symbol: h.symbol,
      assetType: h.assetType,
      value: val
    };
  });

  const totalPortVal = portfolio.cashBalance + totalHoldingsVal;
  const allocationWithWeights = assetAllocation.map((item) => ({
    ...item,
    weightPercent: totalPortVal > 0 ? +((item.value / totalPortVal) * 100).toFixed(2) : 0
  }));

  // Initial cash baseline
  const initialCapital = 100000;
  const totalReturn = +(((totalPortVal - initialCapital) / initialCapital) * 100).toFixed(2);

  return {
    portfolioId: portfolio._id,
    portfolioName: portfolio.name,
    totalReturn,
    totalPnL,
    winRate,
    avgWin,
    avgLoss,
    profitFactor,
    totalTrades,
    openTrades: openTrades.length,
    maxDrawdown,
    bestTrade,
    worstTrade,
    sharpeRatio: 1.65, // Placeholder estimated Sharpe Ratio
    assetAllocation: allocationWithWeights
  };
};

module.exports = {
  getPortfolioWithValues,
  executePaperOrder,
  calculatePerformance
};
