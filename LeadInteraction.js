const mongoose = require('mongoose');

const LeadInteractionSchema = new mongoose.Schema({
  // Relation avec le lead
  lead: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Lead',
    required: true
  },
  
  // Type d'interaction
  type: {
    type: String,
    enum: ['EMAIL', 'CALL', 'MEETING', 'TASK', 'NOTE', 'SMS', 'SOCIAL', 'DOCUMENT', 'CUSTOM'],
    required: true
  },
  
  // Informations générales
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  
  // Détails spécifiques selon le type
  details: {
    // Pour les emails
    email: {
      subject: String,
      body: String,
      sentTo: String,
      sentFrom: String,
      attachments: [{
        name: String,
        url: String,
        size: Number
      }],
      opened: Boolean,
      openedAt: Date,
      clicked: Boolean,
      clickedAt: Date,
      replied: Boolean,
      repliedAt: Date
    },
    
    // Pour les appels
    call: {
      duration: Number, // en secondes
      phoneNumber: String,
      recordingUrl: String,
      direction: {
        type: String,
        enum: ['INBOUND', 'OUTBOUND']
      },
      outcome: {
        type: String,
        enum: ['CONNECTED', 'VOICEMAIL', 'NO_ANSWER', 'BUSY', 'FAILED', 'SCHEDULED']
      }
    },
    
    // Pour les réunions
    meeting: {
      startTime: Date,
      endTime: Date,
      duration: Number, // en minutes
      location: String,
      virtual: Boolean,
      meetingUrl: String,
      attendees: [{
        name: String,
        email: String,
        role: String
      }],
      confirmed: Boolean
    },
    
    // Pour les tâches
    task: {
      dueDate: Date,
      priority: {
        type: String,
        enum: ['LOW', 'MEDIUM', 'HIGH']
      },
      status: {
        type: String,
        enum: ['PENDING', 'IN_PROGRESS', 'COMPLETED', 'DEFERRED']
      },
      completedAt: Date,
      completedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      }
    },
    
    // Pour les SMS
    sms: {
      body: String,
      phoneNumber: String,
      delivered: Boolean,
      deliveredAt: Date,
      replied: Boolean,
      repliedAt: Date
    },
    
    // Pour les réseaux sociaux
    social: {
      platform: {
        type: String,
        enum: ['LINKEDIN', 'TWITTER', 'FACEBOOK', 'INSTAGRAM', 'OTHER']
      },
      profileUrl: String,
      messageContent: String,
      responseReceived: Boolean
    },
    
    // Pour les documents
    document: {
      name: String,
      type: String,
      url: String,
      size: Number,
      viewed: Boolean,
      viewedAt: Date,
      signed: Boolean,
      signedAt: Date
    },
    
    // Pour les interactions personnalisées
    custom: {
      type: Map,
      of: mongoose.Schema.Types.Mixed
    }
  },
  
  // Résultat de l'interaction
  outcome: {
    type: String,
    enum: ['POSITIVE', 'NEUTRAL', 'NEGATIVE', 'UNKNOWN'],
    default: 'UNKNOWN'
  },
  outcomeDetails: {
    type: String,
    trim: true
  },
  
  // Action suivante
  nextAction: {
    required: Boolean,
    description: String,
    dueDate: Date,
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  },
  
  // Métadonnées
  isImportant: {
    type: Boolean,
    default: false
  },
  tags: [{
    type: String,
    trim: true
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

// Méthode pour marquer une tâche comme complétée
LeadInteractionSchema.methods.completeTask = function(userId) {
  if (this.type === 'TASK' && this.details.task) {
    this.details.task.status = 'COMPLETED';
    this.details.task.completedAt = new Date();
    this.details.task.completedBy = userId;
    this.updatedBy = userId;
    return this.save();
  } else {
    throw new Error('Cette interaction n\'est pas une tâche');
  }
};

// Méthode pour mettre à jour les statistiques du lead après une interaction
LeadInteractionSchema.methods.updateLeadStats = async function() {
  const Lead = mongoose.model('Lead');
  const lead = await Lead.findById(this.lead);
  
  if (!lead) throw new Error('Lead non trouvé');
  
  // Mettre à jour les compteurs selon le type d'interaction
  switch (this.type) {
    case 'EMAIL':
      lead.emailsSent += 1;
      if (this.details.email.opened) lead.emailsOpened += 1;
      if (this.details.email.clicked) lead.emailsClicked += 1;
      break;
    case 'CALL':
      lead.callsMade += 1;
      break;
    case 'MEETING':
      lead.meetingsScheduled += 1;
      break;
    default:
      break;
  }
  
  // Mettre à jour la date de dernier contact
  lead.lastContactDate = new Date();
  
  // Recalculer le score du lead
  lead.calculateScore();
  
  return lead.save();
};

// Index pour la performance
LeadInteractionSchema.index({ lead: 1, createdAt: -1 });
LeadInteractionSchema.index({ type: 1 });
LeadInteractionSchema.index({ createdBy: 1 });
LeadInteractionSchema.index({ 'details.task.dueDate': 1 });
LeadInteractionSchema.index({ 'details.task.status': 1 });
LeadInteractionSchema.index({ 'nextAction.dueDate': 1 });
LeadInteractionSchema.index({ 'nextAction.assignedTo': 1 });
LeadInteractionSchema.index({ createdAt: -1 });
LeadInteractionSchema.index({ isImportant: 1 });

// Middleware: après sauvegarde, mettre à jour les statistiques du lead
LeadInteractionSchema.post('save', async function(doc) {
  try {
    // Seulement pour les nouvelles interactions (pas les mises à jour)
    if (doc.isNew) {
      await doc.updateLeadStats();
    }
  } catch (error) {
    console.error('Erreur lors de la mise à jour des statistiques du lead:', error);
  }
});

module.exports = mongoose.model('LeadInteraction', LeadInteractionSchema); 