const WebhookConfig = require('../models/WebhookConfig');
const Lead = require('../models/Lead');
const CRM = require('../models/CRM');
const User = require('../models/User');
const smartleadService = require('../services/SmartleadService');

/**
 * Traiter un webhook entrant
 * @param {Object} req - Requête Express
 * @param {Object} res - Réponse Express
 */
exports.processWebhook = async (req, res) => {
  try {
    // Extraire l'endpoint à partir de l'URL
    const endpoint = req.path;
    const secret = req.query.secret;

    // Trouver la configuration du webhook
    const webhookConfig = await WebhookConfig.findByEndpoint(endpoint);

    if (!webhookConfig) {
      console.error(`Webhook not found for endpoint: ${endpoint}`);
      return res.status(404).json({ error: 'Webhook configuration not found' });
    }

    // Vérifier l'authentification (si appliquable)
    if (secret && !webhookConfig.isAuthenticRequest(secret)) {
      console.error(`Invalid webhook secret for endpoint: ${endpoint}`);
      await webhookConfig.updateStats(false);
      return res.status(401).json({ error: 'Invalid webhook secret' });
    }

    // Traiter les données selon le type de webhook
    switch (webhookConfig.type) {
      case 'SMARTLEAD':
        await processSmartleadWebhook(webhookConfig, req.body);
        break;
      case 'CUSTOM':
        await processCustomWebhook(webhookConfig, req.body);
        break;
      default:
        console.error(`Unknown webhook type: ${webhookConfig.type}`);
        await webhookConfig.updateStats(false);
        return res.status(400).json({ error: 'Unknown webhook type' });
    }

    // Mettre à jour les statistiques
    await webhookConfig.updateStats(true);

    // Répondre avec succès
    return res.status(200).json({ 
      status: 'success',
      message: 'Webhook processed successfully'
    });
  } catch (error) {
    console.error('Error processing webhook:', error.message);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

/**
 * Traiter un webhook de Smartlead
 * @param {Object} webhookConfig - Configuration du webhook
 * @param {Object} data - Données du webhook
 */
async function processSmartleadWebhook(webhookConfig, data) {
  try {
    // Vérifier les données essentielles
    if (!data.email) {
      throw new Error('Email is required in webhook data');
    }

    // Déterminer le CRM de destination en fonction du contenu du message
    let destinationCRM = webhookConfig.crm;
    
    // Si des règles de routage sont définies et qu'un message est présent, appliquer les règles
    if (data.message && webhookConfig.routingRules && webhookConfig.routingRules.length > 0) {
      const foundCRMId = webhookConfig.findDestinationCRM(data.message);
      if (foundCRMId && foundCRMId.toString() !== destinationCRM.toString()) {
        destinationCRM = foundCRMId;
      }
    }

    // Trouver ou créer le CRM si nécessaire
    let crm = await CRM.findById(destinationCRM);
    if (!crm) {
      // Utiliser un CRM par défaut ou en créer un nouveau
      crm = await CRM.findOne({ isDefault: true }) || 
            await CRM.create({
              name: 'Default CRM',
              type: 'CUSTOM',
              description: 'Default CRM created by webhook',
              baseUrl: process.env.APP_URL || 'http://localhost:3001',
              createdBy: webhookConfig.createdBy
            });
    }

    // Transformer les données selon le mapping
    const transformedData = transformWebhookData(data, webhookConfig.dataMapping);

    // Préparer les données du lead
    const leadData = {
      firstName: transformedData.firstName || 'Unknown',
      lastName: transformedData.lastName || 'User',
      email: transformedData.email,
      phone: transformedData.phone,
      company: transformedData.company,
      source: 'SMARTLEAD',
      sourceDetails: `Webhooks ${webhookConfig.name}`,
      status: webhookConfig.defaultLeadStatus || 'NEW',
      crm: crm._id,
      assignedTo: webhookConfig.assignedTo || crm.createdBy,
      customFields: {
        smartleadCampaignId: webhookConfig.smartleadCampaignId,
        originalMessage: data.message || '',
        replyContent: data.reply || '',
        webhookSource: webhookConfig.name
      }
    };

    // Vérifier si le lead existe déjà
    let lead = await Lead.findOne({ email: transformedData.email, crm: crm._id });

    if (lead) {
      // Mettre à jour le lead existant
      lead.lastContactDate = new Date();
      
      // Ajouter une note sur la nouvelle interaction
      lead.notes.push({
        content: `Nouvelle réponse reçue via Smartlead: ${data.message || '[Pas de message]'}`,
        createdBy: webhookConfig.createdBy
      });
      
      // Mettre à jour les champs si nécessaire
      if (data.company && !lead.company) lead.company = data.company;
      if (data.phone && !lead.phone) lead.phone = data.phone;
      
      // Mettre à jour les champs personnalisés
      for (const [key, value] of Object.entries(leadData.customFields)) {
        if (value) {
          lead.customFields.set(key, value);
        }
      }
      
      await lead.save();
    } else {
      // Créer un nouveau lead
      lead = await Lead.create(leadData);
    }

    return lead;
  } catch (error) {
    console.error('Error processing Smartlead webhook:', error);
    throw error;
  }
}

/**
 * Traiter un webhook personnalisé
 * @param {Object} webhookConfig - Configuration du webhook
 * @param {Object} data - Données du webhook
 */
async function processCustomWebhook(webhookConfig, data) {
  // Logique similaire à Smartlead mais adaptée aux webhooks personnalisés
  try {
    // Déterminer le champ d'email à utiliser
    const emailField = webhookConfig.dataMapping.get('email') || 'email';
    const email = data[emailField];

    if (!email) {
      throw new Error(`Email field (${emailField}) is required in webhook data`);
    }

    // Transformer les données selon le mapping
    const transformedData = transformWebhookData(data, webhookConfig.dataMapping);

    // Déterminer le CRM de destination
    const crm = await CRM.findById(webhookConfig.crm);
    if (!crm) {
      throw new Error('Associated CRM not found');
    }

    // Préparer les données du lead
    const leadData = {
      firstName: transformedData.firstName || 'Unknown',
      lastName: transformedData.lastName || 'User',
      email: transformedData.email,
      phone: transformedData.phone,
      company: transformedData.company,
      source: 'CUSTOM_WEBHOOK',
      sourceDetails: `Webhook: ${webhookConfig.name}`,
      status: webhookConfig.defaultLeadStatus || 'NEW',
      crm: crm._id,
      assignedTo: webhookConfig.assignedTo || crm.createdBy,
      customFields: {
        webhookSource: webhookConfig.name,
        rawData: JSON.stringify(data)
      }
    };

    // Vérifier si le lead existe déjà
    let lead = await Lead.findOne({ email: transformedData.email, crm: crm._id });

    if (lead) {
      // Mettre à jour le lead existant
      lead.lastContactDate = new Date();
      
      // Ajouter une note
      lead.notes.push({
        content: `Nouvelles données reçues via webhook personnalisé: ${webhookConfig.name}`,
        createdBy: webhookConfig.createdBy
      });
      
      // Mettre à jour les champs si nécessaire
      if (transformedData.company && !lead.company) lead.company = transformedData.company;
      if (transformedData.phone && !lead.phone) lead.phone = transformedData.phone;
      
      // Mettre à jour les champs personnalisés
      for (const [key, value] of Object.entries(leadData.customFields)) {
        if (value) {
          lead.customFields.set(key, value);
        }
      }
      
      await lead.save();
    } else {
      // Créer un nouveau lead
      lead = await Lead.create(leadData);
    }

    return lead;
  } catch (error) {
    console.error('Error processing custom webhook:', error);
    throw error;
  }
}

/**
 * Transformer les données selon la configuration de mapping
 * @param {Object} data - Données brutes du webhook
 * @param {Map} mapping - Configuration de mapping
 * @returns {Object} - Données transformées
 */
function transformWebhookData(data, mapping) {
  const result = {};
  
  // Utiliser le mapping pour déterminer comment extraire les champs
  for (const [targetField, sourceField] of mapping.entries()) {
    if (data[sourceField] !== undefined) {
      result[targetField] = data[sourceField];
    } else {
      // Essayer une extraction en profondeur pour les champs imbriqués (notation par points)
      try {
        const fieldParts = sourceField.split('.');
        let value = data;
        for (const part of fieldParts) {
          value = value[part];
          if (value === undefined) break;
        }
        if (value !== undefined) {
          result[targetField] = value;
        }
      } catch (error) {
        // Ignorer silencieusement les erreurs d'extraction
      }
    }
  }
  
  return result;
}

/**
 * Créer une nouvelle configuration de webhook
 * @param {Object} req - Requête Express
 * @param {Object} res - Réponse Express
 */
exports.createWebhookConfig = async (req, res) => {
  try {
    const {
      name,
      type,
      crm,
      assignedTo,
      smartleadCampaignId,
      defaultLeadStatus,
      routingRules,
      dataMapping
    } = req.body;

    // Valider les données
    if (!name || !type) {
      return res.status(400).json({ error: 'Name and type are required' });
    }

    // Créer la configuration
    const webhookConfig = await WebhookConfig.create({
      name,
      type,
      crm,
      assignedTo,
      smartleadCampaignId,
      defaultLeadStatus: defaultLeadStatus || 'NEW',
      routingRules: routingRules || [],
      createdBy: req.user.id
    });

    // Si dataMapping est fourni, l'ajouter
    if (dataMapping && typeof dataMapping === 'object') {
      Object.entries(dataMapping).forEach(([key, value]) => {
        webhookConfig.dataMapping.set(key, value);
      });
      await webhookConfig.save();
    }

    // Si c'est un webhook Smartlead et qu'une campagne est spécifiée, l'enregistrer dans Smartlead
    if (type === 'SMARTLEAD' && smartleadCampaignId) {
      try {
        // Obtenir l'URL complète du webhook
        const webhookUrl = webhookConfig.getFullUrl();
        
        // Enregistrer le webhook avec Smartlead
        await smartleadService.addWebhookToCampaign(smartleadCampaignId, webhookUrl);
      } catch (smartleadError) {
        console.error('Error registering webhook with Smartlead:', smartleadError);
        // Continuer malgré l'erreur, le webhook peut être enregistré manuellement
      }
    }

    return res.status(201).json({
      status: 'success',
      data: {
        webhookConfig,
        webhookUrl: webhookConfig.getFullUrl()
      }
    });
  } catch (error) {
    console.error('Error creating webhook configuration:', error);
    return res.status(500).json({ error: 'Internal server error', details: error.message });
  }
};

/**
 * Obtenir toutes les configurations de webhook
 * @param {Object} req - Requête Express
 * @param {Object} res - Réponse Express
 */
exports.getAllWebhookConfigs = async (req, res) => {
  try {
    const webhookConfigs = await WebhookConfig.find()
      .populate('crm', 'name type')
      .populate('assignedTo', 'name email')
      .populate('createdBy', 'name email');

    return res.status(200).json({
      status: 'success',
      results: webhookConfigs.length,
      data: webhookConfigs
    });
  } catch (error) {
    console.error('Error fetching webhook configurations:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

/**
 * Obtenir une configuration de webhook par ID
 * @param {Object} req - Requête Express
 * @param {Object} res - Réponse Express
 */
exports.getWebhookConfig = async (req, res) => {
  try {
    const webhookConfig = await WebhookConfig.findById(req.params.id)
      .populate('crm', 'name type')
      .populate('assignedTo', 'name email')
      .populate('createdBy', 'name email')
      .populate('routingRules.destination', 'name');

    if (!webhookConfig) {
      return res.status(404).json({ error: 'Webhook configuration not found' });
    }

    return res.status(200).json({
      status: 'success',
      data: {
        webhookConfig,
        webhookUrl: webhookConfig.getFullUrl()
      }
    });
  } catch (error) {
    console.error('Error fetching webhook configuration:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

/**
 * Mettre à jour une configuration de webhook
 * @param {Object} req - Requête Express
 * @param {Object} res - Réponse Express
 */
exports.updateWebhookConfig = async (req, res) => {
  try {
    const {
      name,
      crm,
      assignedTo,
      smartleadCampaignId,
      defaultLeadStatus,
      routingRules,
      dataMapping,
      isActive
    } = req.body;

    const webhookConfig = await WebhookConfig.findById(req.params.id);

    if (!webhookConfig) {
      return res.status(404).json({ error: 'Webhook configuration not found' });
    }

    // Mettre à jour les champs
    if (name) webhookConfig.name = name;
    if (crm) webhookConfig.crm = crm;
    if (assignedTo) webhookConfig.assignedTo = assignedTo;
    if (smartleadCampaignId) webhookConfig.smartleadCampaignId = smartleadCampaignId;
    if (defaultLeadStatus) webhookConfig.defaultLeadStatus = defaultLeadStatus;
    if (routingRules) webhookConfig.routingRules = routingRules;
    if (isActive !== undefined) webhookConfig.isActive = isActive;

    // Mettre à jour le mapping de données si fourni
    if (dataMapping && typeof dataMapping === 'object') {
      // Effacer le mapping existant
      webhookConfig.dataMapping.clear();
      
      // Ajouter les nouvelles entrées
      Object.entries(dataMapping).forEach(([key, value]) => {
        webhookConfig.dataMapping.set(key, value);
      });
    }

    await webhookConfig.save();

    return res.status(200).json({
      status: 'success',
      data: {
        webhookConfig,
        webhookUrl: webhookConfig.getFullUrl()
      }
    });
  } catch (error) {
    console.error('Error updating webhook configuration:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

/**
 * Supprimer une configuration de webhook
 * @param {Object} req - Requête Express
 * @param {Object} res - Réponse Express
 */
exports.deleteWebhookConfig = async (req, res) => {
  try {
    const webhookConfig = await WebhookConfig.findById(req.params.id);

    if (!webhookConfig) {
      return res.status(404).json({ error: 'Webhook configuration not found' });
    }

    // Si c'est un webhook Smartlead, essayer de le supprimer de Smartlead
    if (webhookConfig.type === 'SMARTLEAD' && webhookConfig.smartleadCampaignId) {
      try {
        // Récupérer les webhooks existants pour trouver l'ID
        const webhooks = await smartleadService.getCampaignWebhooks(webhookConfig.smartleadCampaignId);
        const webhookUrl = webhookConfig.getFullUrl();
        
        const matchingWebhook = webhooks.find(hook => hook.url === webhookUrl);
        
        // Supprimer le webhook s'il existe
        if (matchingWebhook) {
          await smartleadService.removeWebhookFromCampaign(
            webhookConfig.smartleadCampaignId,
            matchingWebhook.id
          );
        }
      } catch (smartleadError) {
        console.error('Error removing webhook from Smartlead:', smartleadError);
        // Continuer malgré l'erreur
      }
    }

    await WebhookConfig.findByIdAndDelete(req.params.id);

    return res.status(204).json({
      status: 'success',
      data: null
    });
  } catch (error) {
    console.error('Error deleting webhook configuration:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

/**
 * Générer un nouveau secret pour un webhook
 * @param {Object} req - Requête Express
 * @param {Object} res - Réponse Express
 */
exports.regenerateWebhookSecret = async (req, res) => {
  try {
    const webhookConfig = await WebhookConfig.findById(req.params.id);

    if (!webhookConfig) {
      return res.status(404).json({ error: 'Webhook configuration not found' });
    }

    // Générer un nouveau secret
    webhookConfig.secret = require('uuid').v4();
    await webhookConfig.save();

    return res.status(200).json({
      status: 'success',
      data: {
        secret: webhookConfig.secret,
        webhookUrl: webhookConfig.getFullUrl()
      }
    });
  } catch (error) {
    console.error('Error regenerating webhook secret:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}; 