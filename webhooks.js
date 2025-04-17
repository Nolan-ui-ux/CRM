const express = require('express');
const router = express.Router();
const webhookController = require('../controllers/webhookController');
const { isAuthenticated, isAdmin } = require('../middleware/auth');

// Routes publiques pour recevoir les webhooks
router.post('/webhooks/*', webhookController.processWebhook);

// Routes protégées pour gérer les configurations de webhook
router.route('/webhook-configs')
  .get(isAuthenticated, webhookController.getAllWebhookConfigs)
  .post(isAuthenticated, webhookController.createWebhookConfig);

router.route('/webhook-configs/:id')
  .get(isAuthenticated, webhookController.getWebhookConfig)
  .put(isAuthenticated, webhookController.updateWebhookConfig)
  .delete(isAuthenticated, webhookController.deleteWebhookConfig);

router.post('/webhook-configs/:id/regenerate-secret', 
  isAuthenticated, 
  webhookController.regenerateWebhookSecret
);

module.exports = router; 