const mongoose = require('mongoose');
const argon2 = require('argon2');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'User name is required'],
      trim: true
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address']
    },
    passwordHash: {
      type: String,
      required: [true, 'Password hash is required'],
      select: false
    },
    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user'
    },
    avatar: {
      type: String,
      default: ''
    },
    preferences: {
      theme: {
        type: String,
        default: 'dark'
      },
      defaultCurrency: {
        type: String,
        default: 'INR'
      },
      language: {
        type: String,
        default: 'en'
      }
    },
    isActive: {
      type: Boolean,
      default: true
    },
    lastLogin: {
      type: Date,
      default: null
    },
    tokenVersion: {
      type: Number,
      default: 0
    },
    refreshToken: {
      type: String,
      default: null
    }
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: function (doc, ret) {
        delete ret.passwordHash;
        delete ret.refreshToken;
        delete ret.__v;
        return ret;
      }
    }
  }
);

// Virtual profile object for compatibility
userSchema.virtual('profile').get(function () {
  return {
    name: this.name,
    avatar: this.avatar,
    bio: ''
  };
});

// Pre-save hook: Hash password with Argon2 if modified and not already hashed
userSchema.pre('save', async function () {
  if (!this.isModified('passwordHash')) {
    return;
  }
  if (this.passwordHash && !this.passwordHash.startsWith('$argon2')) {
    this.passwordHash = await argon2.hash(this.passwordHash);
  }
});

// Instance method to compare plain password against stored hash
userSchema.methods.comparePassword = async function (candidatePassword) {
  if (!this.passwordHash) {
    return false;
  }
  try {
    return await argon2.verify(this.passwordHash, candidatePassword);
  } catch (error) {
    console.error('[User Model] Password verification error:', error.message);
    return false;
  }
};

const User = mongoose.model('User', userSchema);

module.exports = User;
