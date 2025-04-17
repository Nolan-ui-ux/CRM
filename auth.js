const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { isAuthenticated, isAdmin } = require('../middleware/auth');
const dotenv = require('dotenv');

dotenv.config();

// Générer un token JWT
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '30d'
  });
};

/**
 * @route   POST /api/auth/register
 * @desc    Enregistrer un nouvel utilisateur (admins uniquement)
 * @access  Private/Admin
 */
router.post('/register', isAuthenticated, isAdmin, async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    // Validation de base
    if (!name || !email || !password) {
      return res.status(400).json({
        status: 'error',
        message: 'Veuillez fournir un nom, un email et un mot de passe'
      });
    }

    // Vérifier si l'utilisateur existe déjà
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({
        status: 'error',
        message: 'Cet email est déjà utilisé'
      });
    }

    // Créer l'utilisateur
    const user = await User.create({
      name,
      email,
      password,
      role: role || 'commercial'
    });

    // Générer une clé API si demandé
    if (req.body.generateApiKey) {
      user.generateApiKey();
      await user.save();
    }

    res.status(201).json({
      status: 'success',
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          apiKey: user.apiKey
        }
      }
    });
  } catch (error) {
    console.error('Error registering user:', error);
    res.status(500).json({
      status: 'error',
      message: 'Erreur lors de la création de l\'utilisateur'
    });
  }
});

/**
 * @route   POST /api/auth/login
 * @desc    Authentifier un utilisateur et obtenir un token
 * @access  Public
 */
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validation
    if (!email || !password) {
      return res.status(400).json({
        status: 'error',
        message: 'Veuillez fournir un email et un mot de passe'
      });
    }

    // Rechercher l'utilisateur
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({
        status: 'error',
        message: 'Email ou mot de passe incorrect'
      });
    }

    // Vérifier si l'utilisateur est actif
    if (!user.isActive) {
      return res.status(401).json({
        status: 'error',
        message: 'Votre compte a été désactivé. Veuillez contacter l\'administrateur'
      });
    }

    // Vérifier le mot de passe
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        status: 'error',
        message: 'Email ou mot de passe incorrect'
      });
    }

    // Générer un token
    const token = generateToken(user._id);

    // Envoyer une réponse avec le token
    res.status(200).json({
      status: 'success',
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role
        },
        token
      }
    });
  } catch (error) {
    console.error('Error logging in:', error);
    res.status(500).json({
      status: 'error',
      message: 'Erreur lors de la connexion'
    });
  }
});

/**
 * @route   GET /api/auth/me
 * @desc    Obtenir les informations de l'utilisateur courant
 * @access  Private
 */
router.get('/me', isAuthenticated, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    
    res.status(200).json({
      status: 'success',
      data: {
        user
      }
    });
  } catch (error) {
    console.error('Error fetching user profile:', error);
    res.status(500).json({
      status: 'error',
      message: 'Erreur lors de la récupération du profil'
    });
  }
});

/**
 * @route   PUT /api/auth/update-password
 * @desc    Mettre à jour le mot de passe
 * @access  Private
 */
router.put('/update-password', isAuthenticated, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        status: 'error',
        message: 'Veuillez fournir le mot de passe actuel et le nouveau mot de passe'
      });
    }

    // Vérifier le mot de passe actuel
    const user = await User.findById(req.user.id);
    const isMatch = await user.comparePassword(currentPassword);
    
    if (!isMatch) {
      return res.status(401).json({
        status: 'error',
        message: 'Mot de passe actuel incorrect'
      });
    }

    // Mise à jour du mot de passe
    user.password = newPassword;
    await user.save();

    res.status(200).json({
      status: 'success',
      message: 'Mot de passe mis à jour avec succès'
    });
  } catch (error) {
    console.error('Error updating password:', error);
    res.status(500).json({
      status: 'error',
      message: 'Erreur lors de la mise à jour du mot de passe'
    });
  }
});

/**
 * @route   POST /api/auth/logout
 * @desc    Déconnexion (côté client)
 * @access  Public
 */
router.post('/logout', (req, res) => {
  res.status(200).json({
    status: 'success',
    message: 'Déconnexion réussie'
  });
});

/**
 * @route   POST /api/auth/generate-api-key
 * @desc    Générer une nouvelle clé API pour l'utilisateur courant
 * @access  Private
 */
router.post('/generate-api-key', isAuthenticated, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    const apiKey = user.generateApiKey();
    await user.save();

    res.status(200).json({
      status: 'success',
      data: {
        apiKey
      }
    });
  } catch (error) {
    console.error('Error generating API key:', error);
    res.status(500).json({
      status: 'error',
      message: 'Erreur lors de la génération de la clé API'
    });
  }
});

module.exports = router; 