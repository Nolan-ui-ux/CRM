const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');

const CRMSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  type: {
    type: String,
    enum: ['SALESFORCE', 'HUBSPOT', 'ZOHO', 'PIPEDRIVE', 'CUSTOM', 'OTHER'],
    required: true
  },
  description: {
    type: String,
    trim: true
  },
  apiKey: {
    type: String,
    required: function() {
      return !this.oauthToken;
    }
  },
  apiSecret: {
    type: String
  },
  oauthToken: {
    type: String,
    required: function() {
      return !this.apiKey;
    }
  },
  refreshToken: {
    type: String
  },
  tokenExpiresAt: {
    type: Date
  },
  baseUrl: {
    type: String,
    required: true
  },
  endpoints: {
    contacts: String,
    deals: String,
    accounts: String,
    custom: mongoose.Schema.Types.Mixed
  },
  leadMapping: {
    firstName: String,
    lastName: String,
    email: String,
    phone: String,
    company: String,
    status: String,
    customFields: mongoose.Schema.Types.Mixed
  },
  active: {
    type: Boolean,
    default: true
  },
  isDefault: {
    type: Boolean,
    default: false
  },
  syncFrequency: {
    type: String,
    enum: ['REALTIME', 'HOURLY', 'DAILY', 'WEEKLY', 'MANUAL'],
    default: 'DAILY'
  },
  lastSyncedAt: {
    type: Date
  },
  stats: {
    totalLeadsSynced: {
      type: Number,
      default: 0
    },
    successfulSyncs: {
      type: Number,
      default: 0
    },
    failedSyncs: {
      type: Number,
      default: 0
    },
    lastSyncStatus: {
      type: String,
      enum: ['SUCCESS', 'PARTIAL', 'FAILED', 'PENDING', 'NEVER_RUN'],
      default: 'NEVER_RUN'
    }
  },
  errorLog: [{
    timestamp: {
      type: Date,
      default: Date.now
    },
    message: String,
    code: String,
    details: mongoose.Schema.Types.Mixed
  }],
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  updatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, { timestamps: true });

CRMSchema.methods.isAuthValid = function() {
  if (this.apiKey) {
    return true;
  } else if (this.oauthToken && this.tokenExpiresAt) {
    return new Date() < this.tokenExpiresAt;
  }
  return false;
};

CRMSchema.methods.refreshOAuthToken = async function() {
  if (!this.refreshToken) {
    throw new Error('No refresh token available');
  }
  
  try {
    const response = await fetch(`${this.baseUrl}/oauth/token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        grant_type: 'refresh_token',
        refresh_token: this.refreshToken,
        client_id: process.env.CRM_CLIENT_ID,
        client_secret: process.env.CRM_CLIENT_SECRET
      })
    });
    
    const data = await response.json();
    
    if (data.access_token) {
      this.oauthToken = data.access_token;
      this.refreshToken = data.refresh_token || this.refreshToken;
      this.tokenExpiresAt = new Date(Date.now() + (data.expires_in * 1000));
      await this.save();
      return true;
    }
    return false;
  } catch (error) {
    this.errorLog.push({
      message: 'Failed to refresh OAuth token',
      code: 'AUTH_REFRESH_ERROR',
      details: error.message
    });
    await this.save();
    return false;
  }
};

CRMSchema.methods.updateSyncStats = function(status, synced = 0, failed = 0) {
  this.lastSyncedAt = new Date();
  this.stats.lastSyncStatus = status;
  this.stats.totalLeadsSynced += synced;
  
  if (status === 'SUCCESS') {
    this.stats.successfulSyncs += 1;
  } else if (status === 'FAILED') {
    this.stats.failedSyncs += 1;
  } else if (status === 'PARTIAL') {
    this.stats.successfulSyncs += 1;
    this.stats.failedSyncs += 1;
  }
  
  return this.save();
};

CRMSchema.index({ name: 1 }, { unique: true });
CRMSchema.index({ type: 1 });
CRMSchema.index({ active: 1 });
CRMSchema.index({ isDefault: 1 });

module.exports = mongoose.model('CRM', CRMSchema); 