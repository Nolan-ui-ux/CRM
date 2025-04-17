const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const UserSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true
  },
  password: {
    type: String,
    required: true
  },
  name: {
    type: String,
    required: true
  },
  role: {
    type: String,
    enum: ['admin', 'commercial', 'client'],
    default: 'commercial'
  },
  isActive: {
    type: Boolean,
    default: true
  },
  accessibleCrms: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'CRM'
  }],
  apiKey: {
    type: String,
    unique: true,
    sparse: true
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

// Pré-enregistrement: hacher le mot de passe
UserSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Méthode pour comparer les mots de passe
UserSchema.methods.comparePassword = async function(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// Générer une API Key
UserSchema.methods.generateApiKey = function() {
  // Génération d'une clé API unique de 32 caractères
  const apiKey = require('crypto').randomBytes(16).toString('hex');
  this.apiKey = apiKey;
  return apiKey;
};

module.exports = mongoose.model('User', UserSchema); 