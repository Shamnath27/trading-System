import React, { useEffect, useRef } from 'react';
import { createChart, ColorType } from 'lightweight-charts';

export const CandlestickChart = ({
  data = [],
  height = 420,
  showVolume = true,
  indicators = {},
}) => {
  const chartContainerRef = useRef(null);
  const chartRef = useRef(null);

  useEffect(() => {
    if (!chartContainerRef.current) return;

    // Default mock data if none provided to render full realistic chart
    const candleData =
      data && data.length > 0
        ? data
        : [
            { time: '2026-10-01', open: 24350, high: 24480, low: 24310, close: 24450, volume: 154000 },
            { time: '2026-10-02', open: 24460, high: 24520, low: 24400, close: 24420, volume: 142000 },
            { time: '2026-10-03', open: 24410, high: 24590, low: 24380, close: 24580, volume: 189000 },
            { time: '2026-10-06', open: 24600, high: 24690, low: 24550, close: 24620, volume: 165000 },
            { time: '2026-10-07', open: 24610, high: 24750, low: 24590, close: 24710, volume: 210000 },
            { time: '2026-10-08', open: 24720, high: 24760, low: 24640, close: 24670, volume: 178000 },
            { time: '2026-10-09', open: 24680, high: 24820, low: 24650, close: 24800, volume: 195000 },
            { time: '2026-10-10', open: 24810, high: 24890, low: 24760, close: 24850, volume: 220000 },
            { time: '2026-10-13', open: 24860, high: 24940, low: 24810, close: 24910, volume: 205000 },
            { time: '2026-10-14', open: 24900, high: 24960, low: 24840, close: 24870, volume: 180000 },
            { time: '2026-10-15', open: 24880, high: 24950, low: 24820, close: 24930, volume: 192000 },
            { time: '2026-10-16', open: 24920, high: 25010, low: 24890, close: 24980, volume: 235000 },
          ];

    const chart = createChart(chartContainerRef.current, {
      layout: {
        background: { type: ColorType.Solid, color: '#020617' },
        textColor: '#94a3b8',
        fontFamily: 'Inter, sans-serif',
      },
      grid: {
        vertLines: { color: 'rgba(30, 41, 59, 0.45)' },
        horzLines: { color: 'rgba(30, 41, 59, 0.45)' },
      },
      crosshair: {
        vertLine: {
          color: '#52bcff',
          width: 1,
          style: 3,
          labelBackgroundColor: '#0f172a',
        },
        horzLine: {
          color: '#52bcff',
          width: 1,
          style: 3,
          labelBackgroundColor: '#0f172a',
        },
      },
      rightPriceScale: {
        borderColor: '#1e293b',
        scaleMargins: {
          top: 0.1,
          bottom: showVolume ? 0.25 : 0.1,
        },
      },
      timeScale: {
        borderColor: '#1e293b',
        timeVisible: true,
        secondsVisible: false,
      },
      height: height,
      width: chartContainerRef.current.clientWidth,
    });

    chartRef.current = chart;

    // Candlestick Series
    const candlestickSeries = chart.addCandlestickSeries({
      upColor: '#00d4aa',
      downColor: '#ff4d6a',
      borderVisible: false,
      wickUpColor: '#00d4aa',
      wickDownColor: '#ff4d6a',
    });

    candlestickSeries.setData(candleData);

    // Volume Series
    if (showVolume) {
      const volumeSeries = chart.addHistogramSeries({
        priceFormat: { type: 'volume' },
        priceScaleId: '',
      });

      volumeSeries.priceScale().applyOptions({
        scaleMargins: {
          top: 0.8,
          bottom: 0,
        },
      });

      const volumeData = candleData.map((d) => ({
        time: d.time,
        value: d.volume || Math.abs(d.close - d.open) * 1000,
        color: d.close >= d.open ? 'rgba(0, 212, 170, 0.35)' : 'rgba(255, 77, 106, 0.35)',
      }));

      volumeSeries.setData(volumeData);
    }

    // Optional Overlays (SMA20, SMA50)
    if (indicators?.sma20 && candleData.length >= 5) {
      const smaLine = chart.addLineSeries({
        color: '#52bcff',
        lineWidth: 1.5,
        title: 'SMA 20',
      });
      const smaData = candleData.map((d, idx) => {
        const slice = candleData.slice(Math.max(0, idx - 4), idx + 1);
        const avg = slice.reduce((acc, c) => acc + c.close, 0) / slice.length;
        return { time: d.time, value: avg };
      });
      smaLine.setData(smaData);
    }

    if (indicators?.sma50 && candleData.length >= 8) {
      const sma50Line = chart.addLineSeries({
        color: '#f59e0b',
        lineWidth: 1.5,
        title: 'SMA 50',
      });
      const sma50Data = candleData.map((d, idx) => {
        const slice = candleData.slice(Math.max(0, idx - 8), idx + 1);
        const avg = slice.reduce((acc, c) => acc + c.close, 0) / slice.length;
        return { time: d.time, value: avg };
      });
      sma50Line.setData(sma50Data);
    }

    chart.timeScale().fitContent();

    // Resize Observer for dynamic responsiveness
    const handleResize = () => {
      if (chartContainerRef.current && chartRef.current) {
        chartRef.current.applyOptions({
          width: chartContainerRef.current.clientWidth,
        });
      }
    };

    window.addEventListener('resize', handleResize);
    const resizeObserver = new ResizeObserver(() => handleResize());
    resizeObserver.observe(chartContainerRef.current);

    return () => {
      window.removeEventListener('resize', handleResize);
      resizeObserver.disconnect();
      chart.remove();
    };
  }, [data, height, showVolume, indicators]);

  return (
    <div className="relative w-full rounded-xl overflow-hidden border border-surface-800 bg-surface-950/90 shadow-xl">
      <div ref={chartContainerRef} className="w-full" style={{ height: `${height}px` }} />
    </div>
  );
};

export default CandlestickChart;
