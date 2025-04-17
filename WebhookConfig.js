const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');

const WebhookConfigSchema = new mongoose.Schema({
  // Nom du webhook pour l'identification
  name: {
    type: String,
    required: true,
    trim: true
  },
  
  // Type et source du webhook
  type: {
    type: String,
    enum: ['SMARTLEAD', 'CUSTOM'],
    required: true,
    default: 'SMARTLEAD'
  },
  
  // URL unique pour ce webhook
  endpoint: {
    type: String,
    unique: true,
    required: true,
    default: function() {
      return `/webhooks/${uuidv4()}`;
    }
  },
  
  // Clé secrète pour la vérification (optionnelle)
  secret: {
    type: String,
    default: function() {
      return uuidv4();
    }
  },
  
  // Statut actif/inactif
  isActive: {
    type: Boolean,
    default: true
  },
  
  // CRM associé à ce webhook
  crm: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'CRM'
  },
  
  // Commercial assigné
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  
  // Campagne Smartlead associée
  smartleadCampaignId: {
    type: String,
    default: null
  },
  
  // Règles de routage basées sur du texte
  routingRules: [{
    keyword: {
      type: String,
      required: true,
      trim: true
    },
    destination: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'CRM',
      required: true
    }
  }],
  
  // Configuration de transformation des données
  dataMapping: {
    type: Map,
    of: String,
    default: {
      'firstName': 'firstName',
      'lastName': 'lastName',
      'email': 'email',
      'phone': 'phone',
      'company': 'company'
    }
  },
  
  // Statut par défaut pour les nouveaux leads
  defaultLeadStatus: {
    type: String,
    default: 'NEW'
  },
  
  // Statistiques d'utilisation
  stats: {
    totalReceived: {
      type: Number,
      default: 0
    },
    successfullyProcessed: {
      type: Number,
      default: 0
    },
    failed: {
      type: Number,
      default: 0
    },
    lastReceivedAt: Date
  },
  
  // Métadonnées
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, { timestamps: true });

// Méthode pour obtenir l'URL complète du webhook
WebhookConfigSchema.methods.getFullUrl = function() {
  const baseUrl = process.env.APP_URL || 'http://localhost:3001';
  return `${baseUrl}${this.endpoint}?secret=${this.secret}`;
};

// Méthode pour vérifier si une demande est authentique
WebhookConfigSchema.methods.isAuthenticRequest = function(requestSecret) {
  return this.secret === requestSecret;
};

// Méthode pour mettre à jour les statistiques après réception
WebhookConfigSchema.methods.updateStats = function(success) {
  this.stats.totalReceived += 1;
  this.stats.lastReceivedAt = new Date();
  
  if (success) {
    this.stats.successfullyProcessed += 1;
  } else {
    this.stats.failed += 1;
  }
  
  return this.save();
};

// Méthode statique pour rechercher par endpoint
WebhookConfigSchema.statics.findByEndpoint = function(endpoint) {
  return this.findOne({ 
    endpoint: endpoint,
    isActive: true
  });
};

// Rechercher un CRM de destination basé sur le contenu d'un message
WebhookConfigSchema.methods.findDestinationCRM = function(message) {
  if (!message || !this.routingRules || this.routingRules.length === 0) {
    return this.crm;
  }
  
  // Parcourir les règles pour trouver une correspondance
  for (const rule of this.routingRules) {
    if (message.toLowerCase().includes(rule.keyword.toLowerCase())) {
      return rule.destination;
    }
  }
  
  // Si aucune règle ne correspond, utiliser le CRM par défaut
  return this.crm;
};

// Indexes pour la performance
WebhookConfigSchema.index({ endpoint: 1 }, { unique: true });
WebhookConfigSchema.index({ crm: 1 });
WebhookConfigSchema.index({ assignedTo: 1 });
WebhookConfigSchema.index({ smartleadCampaignId: 1 });
WebhookConfigSchema.index({ isActive: 1 });

module.exports = mongoose.model('WebhookConfig', WebhookConfigSchema); 