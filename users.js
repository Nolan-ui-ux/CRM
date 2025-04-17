const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { isAuthenticated, isAdmin } = require('../middleware/auth');

/**
 * @route   GET /api/users
 * @desc    Obtenir tous les utilisateurs (admin seulement)
 * @access  Private/Admin
 */
router.get('/', isAuthenticated, isAdmin, async (req, res) => {
  try {
    const users = await User.find().select('-password');
    
    res.status(200).json({
      status: 'success',
      results: users.length,
      data: { users }
    });
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({
      status: 'error',
      message: 'Erreur lors de la récupération des utilisateurs'
    });
  }
});

/**
 * @route   GET /api/users/:id
 * @desc    Obtenir un utilisateur par son ID
 * @access  Private/Admin
 */
router.get('/:id', isAuthenticated, isAdmin, async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    
    if (!user) {
      return res.status(404).json({
        status: 'error',
        message: 'Utilisateur non trouvé'
      });
    }
    
    res.status(200).json({
      status: 'success',
      data: { user }
    });
  } catch (error) {
    console.error('Error fetching user:', error);
    res.status(500).json({
      status: 'error',
      message: 'Erreur lors de la récupération de l\'utilisateur'
    });
  }
});

/**
 * @route   PUT /api/users/:id
 * @desc    Mettre à jour un utilisateur
 * @access  Private/Admin
 */
router.put('/:id', isAuthenticated, isAdmin, async (req, res) => {
  try {
    const { name, email, role, isActive, accessibleCrms } = req.body;
    
    // Vérifier si l'utilisateur existe
    const user = await User.findById(req.params.id);
    
    if (!user) {
      return res.status(404).json({
        status: 'error',
        message: 'Utilisateur non trouvé'
      });
    }
    
    // Mettre à jour les champs
    if (name) user.name = name;
    if (email) user.email = email;
    if (role) user.role = role;
    if (isActive !== undefined) user.isActive = isActive;
    if (accessibleCrms) user.accessibleCrms = accessibleCrms;
    
    // Sauvegarder les modifications
    await user.save();
    
    res.status(200).json({
      status: 'success',
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          isActive: user.isActive,
          accessibleCrms: user.accessibleCrms
        }
      }
    });
  } catch (error) {
    console.error('Error updating user:', error);
    res.status(500).json({
      status: 'error',
      message: 'Erreur lors de la mise à jour de l\'utilisateur'
    });
  }
});

/**
 * @route   DELETE /api/users/:id
 * @desc    Supprimer un utilisateur
 * @access  Private/Admin
 */
router.delete('/:id', isAuthenticated, isAdmin, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    
    if (!user) {
      return res.status(404).json({
        status: 'error',
        message: 'Utilisateur non trouvé'
      });
    }
    
    // Empêcher la suppression de son propre compte
    if (user._id.toString() === req.user.id.toString()) {
      return res.status(400).json({
        status: 'error',
        message: 'Vous ne pouvez pas supprimer votre propre compte'
      });
    }
    
    await User.findByIdAndDelete(req.params.id);
    
    res.status(200).json({
      status: 'success',
      message: 'Utilisateur supprimé avec succès'
    });
  } catch (error) {
    console.error('Error deleting user:', error);
    res.status(500).json({
      status: 'error',
      message: 'Erreur lors de la suppression de l\'utilisateur'
    });
  }
});

/**
 * @route   POST /api/users/:id/reset-password
 * @desc    Réinitialiser le mot de passe d'un utilisateur (admin seulement)
 * @access  Private/Admin
 */
router.post('/:id/reset-password', isAuthenticated, isAdmin, async (req, res) => {
  try {
    const { newPassword } = req.body;
    
    if (!newPassword) {
      return res.status(400).json({
        status: 'error',
        message: 'Veuillez fournir un nouveau mot de passe'
      });
    }
    
    const user = await User.findById(req.params.id);
    
    if (!user) {
      return res.status(404).json({
        status: 'error',
        message: 'Utilisateur non trouvé'
      });
    }
    
    // Mettre à jour le mot de passe
    user.password = newPassword;
    await user.save();
    
    res.status(200).json({
      status: 'success',
      message: 'Mot de passe réinitialisé avec succès'
    });
  } catch (error) {
    console.error('Error resetting password:', error);
    res.status(500).json({
      status: 'error',
      message: 'Erreur lors de la réinitialisation du mot de passe'
    });
  }
});

/**
 * @route   POST /api/users/:id/generate-api-key
 * @desc    Générer une nouvelle clé API pour un utilisateur (admin seulement)
 * @access  Private/Admin
 */
router.post('/:id/generate-api-key', isAuthenticated, isAdmin, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    
    if (!user) {
      return res.status(404).json({
        status: 'error',
        message: 'Utilisateur non trouvé'
      });
    }
    
    const apiKey = user.generateApiKey();
    await user.save();
    
    res.status(200).json({
      status: 'success',
      data: {
        userId: user._id,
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

/**
 * @route   PUT /api/users/:id/crm-access
 * @desc    Mettre à jour les CRM accessibles pour un utilisateur
 * @access  Private/Admin
 */
router.put('/:id/crm-access', isAuthenticated, isAdmin, async (req, res) => {
  try {
    const { crmIds } = req.body;
    
    if (!crmIds || !Array.isArray(crmIds)) {
      return res.status(400).json({
        status: 'error',
        message: 'Veuillez fournir une liste valide d\'IDs de CRM'
      });
    }
    
    const user = await User.findById(req.params.id);
    
    if (!user) {
      return res.status(404).json({
        status: 'error',
        message: 'Utilisateur non trouvé'
      });
    }
    
    // Mettre à jour les CRM accessibles
    user.accessibleCrms = crmIds;
    await user.save();
    
    res.status(200).json({
      status: 'success',
      data: {
        userId: user._id,
        accessibleCrms: user.accessibleCrms
      }
    });
  } catch (error) {
    console.error('Error updating CRM access:', error);
    res.status(500).json({
      status: 'error',
      message: 'Erreur lors de la mise à jour des accès CRM'
    });
  }
});

/**
 * @route   GET /api/users/commercials
 * @desc    Obtenir tous les utilisateurs de type commercial
 * @access  Private
 */
router.get('/roles/commercials', isAuthenticated, async (req, res) => {
  try {
    const commercials = await User.find({ 
      role: 'commercial',
      isActive: true 
    }).select('name email');
    
    res.status(200).json({
      status: 'success',
      results: commercials.length,
      data: { commercials }
    });
  } catch (error) {
    console.error('Error fetching commercials:', error);
    res.status(500).json({
      status: 'error',
      message: 'Erreur lors de la récupération des commerciaux'
    });
  }
});

/**
 * @route   GET /api/users/clients
 * @desc    Obtenir tous les utilisateurs de type client
 * @access  Private
 */
router.get('/roles/clients', isAuthenticated, async (req, res) => {
  try {
    const clients = await User.find({ 
      role: 'client',
      isActive: true 
    }).select('name email');
    
    res.status(200).json({
      status: 'success',
      results: clients.length,
      data: { clients }
    });
  } catch (error) {
    console.error('Error fetching clients:', error);
    res.status(500).json({
      status: 'error',
      message: 'Erreur lors de la récupération des clients'
    });
  }
});

module.exports = router; 