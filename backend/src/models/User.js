// FREE ALTERNATIVE: Simple User Model (works with JSON database)
const bcrypt = require('bcryptjs');
const simpleDB = require('../services/simpleDB');

class User {
  constructor(userData) {
    this._id = userData._id;
    this.name = userData.name;
    this.email = userData.email;
    this.password = userData.password;
    this.isEmailVerified = userData.isEmailVerified || false;
    this.emailVerificationToken = userData.emailVerificationToken || null;
    this.emailVerificationExpires = userData.emailVerificationExpires || null;
    this.resetPasswordToken = userData.resetPasswordToken || null;
    this.resetPasswordExpires = userData.resetPasswordExpires || null;
    this.subscription = userData.subscription || {
      plan: null,
      status: 'inactive',
      stripeCustomerId: null,
      stripeSubscriptionId: null,
      currentPeriodStart: null,
      currentPeriodEnd: null
    };
    this.usage = userData.usage || {
      videosProcessedThisMonth: 0,
      storageUsedBytes: 0,
      lastResetDate: new Date()
    };
    this.profile = userData.profile || {
      avatar: null,
      company: null,
      website: null
    };
    this.createdAt = userData.createdAt;
    this.updatedAt = userData.updatedAt;
  }

  // Static methods
  static async create(userData) {
    // Hash password before saving
    if (userData.password) {
      const salt = await bcrypt.genSalt(10);
      userData.password = await bcrypt.hash(userData.password, salt);
    }

    const user = await simpleDB.createUser(userData);
    return new User(user);
  }

  static async findOne(query) {
    let user = null;
    
    if (query.email) {
      user = await simpleDB.findUserByEmail(query.email);
    } else if (query._id) {
      user = await simpleDB.findUserById(query._id);
    }
    
    return user ? new User(user) : null;
  }

  static async findById(id) {
    const user = await simpleDB.findUserById(id);
    return user ? new User(user) : null;
  }

  // Instance methods
  async save() {
    const updated = await simpleDB.updateUser(this._id, {
      name: this.name,
      email: this.email,
      password: this.password,
      isEmailVerified: this.isEmailVerified,
      emailVerificationToken: this.emailVerificationToken,
      emailVerificationExpires: this.emailVerificationExpires,
      resetPasswordToken: this.resetPasswordToken,
      resetPasswordExpires: this.resetPasswordExpires,
      subscription: this.subscription,
      usage: this.usage,
      profile: this.profile
    });
    
    if (updated) {
      Object.assign(this, updated);
    }
    return this;
  }

  async comparePassword(candidatePassword) {
    return bcrypt.compare(candidatePassword, this.password);
  }

  getPlanLimits() {
    const limits = {
      starter: {
        videosPerMonth: 5,
        maxVideoSize: 100 * 1024 * 1024, // 100MB
        maxVideoDuration: 300, // 5 minutes
        storageLimit: 1024 * 1024 * 1024, // 1GB
        features: ['basic_effects', 'standard_quality']
      },
      professional: {
        videosPerMonth: -1, // unlimited
        maxVideoSize: 500 * 1024 * 1024, // 500MB
        maxVideoDuration: 1800, // 30 minutes
        storageLimit: 10 * 1024 * 1024 * 1024, // 10GB
        features: ['advanced_effects', '4k_quality', 'custom_branding']
      },
      enterprise: {
        videosPerMonth: -1, // unlimited
        maxVideoSize: 2 * 1024 * 1024 * 1024, // 2GB
        maxVideoDuration: 7200, // 2 hours
        storageLimit: 100 * 1024 * 1024 * 1024, // 100GB
        features: ['all_effects', '8k_quality', 'api_access', 'priority_support']
      }
    };

    const plan = this.subscription?.plan || 'starter';
    return limits[plan] || limits.starter;
  }

  canProcessVideo() {
    const limits = this.getPlanLimits();
    
    if (limits.videosPerMonth === -1) return true; // unlimited
    
    return this.usage.videosProcessedThisMonth < limits.videosPerMonth;
  }

  async incrementVideoUsage() {
    this.usage.videosProcessedThisMonth += 1;
    await this.save();
  }

  async resetMonthlyUsage() {
    this.usage.videosProcessedThisMonth = 0;
    this.usage.lastResetDate = new Date();
    await this.save();
  }

  toJSON() {
    const user = { ...this };
    delete user.password;
    delete user.emailVerificationToken;
    delete user.resetPasswordToken;
    return user;
  }
}

module.exports = User;
