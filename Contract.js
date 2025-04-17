const mongoose = require('mongoose');

const ContractSchema = new mongoose.Schema({
  // Relation avec le lead et le CRM
  lead: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Lead',
    required: true
  },
  crm: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'CRM',
    required: true
  },
  
  // Informations du contrat
  title: {
    type: String,
    required: true,
    trim: true
  },
  documentId: {
    type: String,
    required: true
  },
  documentUrl: {
    type: String,
    required: true
  },
  sharedLink: {
    type: String
  },
  
  // Statut et dates importantes
  status: {
    type: String,
    enum: ['DRAFT', 'SENT', 'VIEWED', 'SIGNED', 'REJECTED', 'EXPIRED', 'CANCELLED'],
    default: 'DRAFT'
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  sentAt: Date,
  viewedAt: Date,
  signedAt: Date,
  expiresAt: Date,
  
  // Détails financiers
  amount: {
    type: Number,
    required: true
  },
  currency: {
    type: String,
    default: 'EUR'
  },
  paymentTerms: {
    type: String
  },
  
  // Structure du contrat
  template: {
    type: String,
    required: true
  },
  sections: [{
    title: String,
    content: String,
    order: Number
  }],
  
  // Signataires
  signatories: [{
    name: {
      type: String,
      required: true
    },
    email: {
      type: String,
      required: true
    },
    role: String,
    hasSigned: {
      type: Boolean,
      default: false
    },
    signedAt: Date,
    signatureId: String
  }],
  
  // Métadonnées et sécurité
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  isActive: {
    type: Boolean,
    default: true
  },
  auditLog: [{
    action: String,
    performedBy: String,
    timestamp: {
      type: Date,
      default: Date.now
    },
    details: mongoose.Schema.Types.Mixed
  }]
}, { timestamps: true });

// Méthode pour générer un lien de partage
ContractSchema.methods.generateShareLink = function() {
  // Logique pour générer un lien de partage sécurisé
  const baseUrl = process.env.APP_URL || 'https://app.domain.com';
  this.sharedLink = `${baseUrl}/contracts/view/${this._id}`;
  return this.sharedLink;
};

// Méthode pour vérifier si le contrat est expiré
ContractSchema.methods.isExpired = function() {
  if (!this.expiresAt) return false;
  return new Date() > this.expiresAt;
};

// Méthode pour mettre à jour le statut du contrat
ContractSchema.methods.updateStatus = function(newStatus, performedBy = 'SYSTEM') {
  this.status = newStatus;
  
  // Ajouter à l'historique d'audit
  this.auditLog.push({
    action: `STATUS_CHANGED_TO_${newStatus}`,
    performedBy,
    timestamp: new Date(),
    details: { previousStatus: this.status }
  });
  
  // Mettre à jour les timestamps en fonction du statut
  if (newStatus === 'SENT' && !this.sentAt) {
    this.sentAt = new Date();
  } else if (newStatus === 'VIEWED' && !this.viewedAt) {
    this.viewedAt = new Date();
  } else if (newStatus === 'SIGNED' && !this.signedAt) {
    this.signedAt = new Date();
  }
  
  return this.save();
};

// Index pour améliorer les performances de recherche
ContractSchema.index({ lead: 1, crm: 1 });
ContractSchema.index({ status: 1 });
ContractSchema.index({ createdBy: 1 });

module.exports = mongoose.model('Contract', ContractSchema); 