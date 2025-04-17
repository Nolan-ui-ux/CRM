const mongoose = require('mongoose');

const LeadSchema = new mongoose.Schema({
  // Informations de contact
  firstName: {
    type: String,
    required: true,
    trim: true
  },
  lastName: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    trim: true,
    lowercase: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Veuillez fournir une adresse email valide']
  },
  phone: {
    type: String,
    trim: true
  },
  secondaryPhone: {
    type: String,
    trim: true
  },
  
  // Informations d'entreprise
  company: {
    type: String,
    trim: true
  },
  position: {
    type: String,
    trim: true
  },
  industry: {
    type: String,
    trim: true
  },
  website: {
    type: String,
    trim: true
  },
  
  // Informations de localisation
  address: {
    street: String,
    city: String,
    state: String,
    postalCode: String,
    country: String
  },
  
  // Informations de qualification
  source: {
    type: String,
    enum: ['WEBSITE', 'REFERRAL', 'SOCIAL_MEDIA', 'EMAIL_CAMPAIGN', 'EVENT', 'COLD_CALL', 'PARTNER', 'OTHER'],
    default: 'OTHER'
  },
  sourceDetails: {
    type: String,
    trim: true
  },
  status: {
    type: String,
    enum: ['NEW', 'CONTACTED', 'QUALIFIED', 'PROPOSAL', 'NEGOTIATION', 'CLOSED_WON', 'CLOSED_LOST', 'ARCHIVED'],
    default: 'NEW'
  },
  score: {
    type: Number,
    min: 0,
    max: 100,
    default: 0
  },
  
  // Intérêts et besoins
  interests: [{
    type: String,
    trim: true
  }],
  needs: {
    type: String,
    trim: true
  },
  budget: {
    amount: Number,
    currency: {
      type: String,
      default: 'EUR'
    }
  },
  timeline: {
    type: String,
    enum: ['IMMEDIATE', 'THIS_MONTH', 'THIS_QUARTER', 'THIS_YEAR', 'UNKNOWN'],
    default: 'UNKNOWN'
  },
  
  // Relations
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  crm: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'CRM'
  },
  crmId: {
    type: String,
    trim: true
  },
  
  // Suivi d'activité
  lastContactDate: {
    type: Date
  },
  notes: [{
    content: {
      type: String,
      required: true
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  tasks: [{
    title: {
      type: String,
      required: true
    },
    description: String,
    dueDate: Date,
    priority: {
      type: String,
      enum: ['LOW', 'MEDIUM', 'HIGH'],
      default: 'MEDIUM'
    },
    status: {
      type: String,
      enum: ['PENDING', 'IN_PROGRESS', 'COMPLETED', 'DEFERRED'],
      default: 'PENDING'
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    completedAt: Date,
    completedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  }],
  
  // Interactions
  emailsSent: {
    type: Number,
    default: 0
  },
  emailsOpened: {
    type: Number,
    default: 0
  },
  emailsClicked: {
    type: Number,
    default: 0
  },
  callsMade: {
    type: Number,
    default: 0
  },
  meetingsScheduled: {
    type: Number,
    default: 0
  },
  
  // Opportunités et conversions
  opportunity: {
    isOpportunity: {
      type: Boolean,
      default: false
    },
    value: {
      type: Number,
      default: 0
    },
    currency: {
      type: String,
      default: 'EUR'
    },
    probability: {
      type: Number,
      min: 0,
      max: 100,
      default: 0
    },
    expectedCloseDate: Date
  },
  
  // Champs personnalisés
  customFields: {
    type: Map,
    of: mongoose.Schema.Types.Mixed,
    default: {}
  },
  
  // Métadonnées
  tags: [{
    type: String,
    trim: true
  }],
  isActive: {
    type: Boolean,
    default: true
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  updatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, { timestamps: true });

// Méthode pour mettre à jour le statut du lead
LeadSchema.methods.updateStatus = function(newStatus, userId) {
  const oldStatus = this.status;
  this.status = newStatus;
  this.updatedBy = userId;
  
  // Ajouter une note sur le changement de statut
  this.notes.push({
    content: `Statut mis à jour de ${oldStatus} à ${newStatus}`,
    createdBy: userId
  });
  
  // Si le statut est CLOSED_WON ou CLOSED_LOST, mettre à jour les informations d'opportunité
  if (newStatus === 'CLOSED_WON' || newStatus === 'CLOSED_LOST') {
    this.opportunity.probability = newStatus === 'CLOSED_WON' ? 100 : 0;
  }
  
  return this.save();
};

// Méthode pour ajouter un score de qualification
LeadSchema.methods.calculateScore = function() {
  let score = 0;
  
  // Critères de scoring (exemple)
  if (this.email) score += 10;
  if (this.phone) score += 10;
  if (this.company) score += 10;
  if (this.budget && this.budget.amount > 0) score += 15;
  if (this.timeline && this.timeline !== 'UNKNOWN') score += 15;
  if (this.needs) score += 10;
  if (this.lastContactDate) score += 10;
  if (this.notes && this.notes.length > 0) score += 10;
  if (this.emailsOpened > 0) score += 5;
  if (this.emailsClicked > 0) score += 5;
  
  // Interactions positives
  const interactionScore = Math.min(
    (this.emailsOpened * 1) + 
    (this.emailsClicked * 2) + 
    (this.callsMade * 2) + 
    (this.meetingsScheduled * 5),
    20
  );
  
  score += interactionScore;
  
  // Assurer que le score ne dépasse pas 100
  this.score = Math.min(score, 100);
  return this.score;
};

// Méthode pour créer une tâche associée au lead
LeadSchema.methods.addTask = function(taskData) {
  this.tasks.push(taskData);
  return this.save();
};

// Méthode pour obtenir le nom complet du lead
LeadSchema.virtual('fullName').get(function() {
  return `${this.firstName} ${this.lastName}`;
});

// Méthode pour vérifier si le lead est inactif depuis longtemps
LeadSchema.methods.isStale = function(days = 30) {
  const lastUpdated = this.updatedAt || this.createdAt;
  const daysSinceUpdate = Math.floor((Date.now() - lastUpdated) / (1000 * 60 * 60 * 24));
  return daysSinceUpdate > days;
};

// Méthode pour convertir le lead en opportunité
LeadSchema.methods.convertToOpportunity = function(opportunityData, userId) {
  this.opportunity.isOpportunity = true;
  this.opportunity.value = opportunityData.value || 0;
  this.opportunity.currency = opportunityData.currency || 'EUR';
  this.opportunity.probability = opportunityData.probability || 50;
  this.opportunity.expectedCloseDate = opportunityData.expectedCloseDate;
  
  this.status = 'QUALIFIED';
  this.updatedBy = userId;
  
  this.notes.push({
    content: 'Converti en opportunité',
    createdBy: userId
  });
  
  return this.save();
};

// Indexes pour la performance
LeadSchema.index({ email: 1 }, { unique: true });
LeadSchema.index({ status: 1 });
LeadSchema.index({ assignedTo: 1 });
LeadSchema.index({ crm: 1, crmId: 1 });
LeadSchema.index({ 'opportunity.isOpportunity': 1 });
LeadSchema.index({ createdAt: -1 });
LeadSchema.index({ lastContactDate: -1 });
LeadSchema.index({ score: -1 });
LeadSchema.index({ tags: 1 });

module.exports = mongoose.model('Lead', LeadSchema); 