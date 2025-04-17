const axios = require('axios');
require('dotenv').config();

class SmartleadService {
  constructor() {
    this.apiKey = process.env.SMARTLEAD_API_KEY;
    this.baseUrl = process.env.SMARTLEAD_API_BASE_URL || 'https://api.smartlead.ai/v1';
    this.client = axios.create({
      baseURL: this.baseUrl,
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json'
      }
    });
  }

  /**
   * Vérifier si l'API key est valide
   * @returns {Promise<boolean>}
   */
  async verifyApiKey() {
    try {
      const response = await this.client.get('/account');
      return response.status === 200;
    } catch (error) {
      console.error('Error verifying Smartlead API key:', error.message);
      return false;
    }
  }

  /**
   * Récupérer les campagnes Smartlead
   * @returns {Promise<Array>}
   */
  async getCampaigns() {
    try {
      const response = await this.client.get('/campaigns');
      return response.data.data || [];
    } catch (error) {
      console.error('Error fetching Smartlead campaigns:', error.message);
      throw new Error(`Failed to fetch Smartlead campaigns: ${error.message}`);
    }
  }

  /**
   * Récupérer une campagne par son ID
   * @param {string} campaignId
   * @returns {Promise<Object>}
   */
  async getCampaignById(campaignId) {
    try {
      const response = await this.client.get(`/campaigns/${campaignId}`);
      return response.data.data || null;
    } catch (error) {
      console.error(`Error fetching Smartlead campaign ${campaignId}:`, error.message);
      throw new Error(`Failed to fetch Smartlead campaign: ${error.message}`);
    }
  }

  /**
   * Récupérer les leads d'une campagne
   * @param {string} campaignId
   * @param {Object} options - Options de pagination
   * @returns {Promise<Array>}
   */
  async getCampaignLeads(campaignId, options = { page: 1, limit: 100 }) {
    try {
      const response = await this.client.get(`/campaigns/${campaignId}/leads`, {
        params: {
          page: options.page,
          limit: options.limit
        }
      });
      return response.data.data || [];
    } catch (error) {
      console.error(`Error fetching leads for campaign ${campaignId}:`, error.message);
      throw new Error(`Failed to fetch campaign leads: ${error.message}`);
    }
  }

  /**
   * Ajouter un webhook à une campagne Smartlead
   * @param {string} campaignId
   * @param {string} webhookUrl
   * @returns {Promise<Object>}
   */
  async addWebhookToCampaign(campaignId, webhookUrl) {
    try {
      const response = await this.client.post(`/campaigns/${campaignId}/webhooks`, {
        url: webhookUrl,
        events: ['lead.replied', 'lead.bounced', 'lead.created']
      });
      return response.data.data || null;
    } catch (error) {
      console.error(`Error adding webhook to campaign ${campaignId}:`, error.message);
      throw new Error(`Failed to add webhook to campaign: ${error.message}`);
    }
  }

  /**
   * Supprimer un webhook d'une campagne
   * @param {string} campaignId
   * @param {string} webhookId
   * @returns {Promise<boolean>}
   */
  async removeWebhookFromCampaign(campaignId, webhookId) {
    try {
      await this.client.delete(`/campaigns/${campaignId}/webhooks/${webhookId}`);
      return true;
    } catch (error) {
      console.error(`Error removing webhook ${webhookId} from campaign ${campaignId}:`, error.message);
      throw new Error(`Failed to remove webhook from campaign: ${error.message}`);
    }
  }

  /**
   * Récupérer les webhooks d'une campagne
   * @param {string} campaignId
   * @returns {Promise<Array>}
   */
  async getCampaignWebhooks(campaignId) {
    try {
      const response = await this.client.get(`/campaigns/${campaignId}/webhooks`);
      return response.data.data || [];
    } catch (error) {
      console.error(`Error fetching webhooks for campaign ${campaignId}:`, error.message);
      throw new Error(`Failed to fetch campaign webhooks: ${error.message}`);
    }
  }

  /**
   * Ajouter un lead à une campagne
   * @param {string} campaignId
   * @param {Object} leadData
   * @returns {Promise<Object>}
   */
  async addLeadToCampaign(campaignId, leadData) {
    try {
      const response = await this.client.post(`/campaigns/${campaignId}/leads`, leadData);
      return response.data.data || null;
    } catch (error) {
      console.error(`Error adding lead to campaign ${campaignId}:`, error.message);
      throw new Error(`Failed to add lead to campaign: ${error.message}`);
    }
  }

  /**
   * Ajouter plusieurs leads à une campagne
   * @param {string} campaignId
   * @param {Array<Object>} leadsData
   * @returns {Promise<Array>}
   */
  async addMultipleLeadsToCampaign(campaignId, leadsData) {
    try {
      const response = await this.client.post(`/campaigns/${campaignId}/leads/batch`, {
        leads: leadsData
      });
      return response.data.data || [];
    } catch (error) {
      console.error(`Error adding multiple leads to campaign ${campaignId}:`, error.message);
      throw new Error(`Failed to add multiple leads to campaign: ${error.message}`);
    }
  }

  /**
   * Mettre à jour un lead
   * @param {string} leadId
   * @param {Object} leadData
   * @returns {Promise<Object>}
   */
  async updateLead(leadId, leadData) {
    try {
      const response = await this.client.put(`/leads/${leadId}`, leadData);
      return response.data.data || null;
    } catch (error) {
      console.error(`Error updating lead ${leadId}:`, error.message);
      throw new Error(`Failed to update lead: ${error.message}`);
    }
  }

  /**
   * Obtenir des statistiques de campagne
   * @param {string} campaignId
   * @returns {Promise<Object>}
   */
  async getCampaignStats(campaignId) {
    try {
      const response = await this.client.get(`/campaigns/${campaignId}/stats`);
      return response.data.data || null;
    } catch (error) {
      console.error(`Error fetching stats for campaign ${campaignId}:`, error.message);
      throw new Error(`Failed to fetch campaign stats: ${error.message}`);
    }
  }
}

module.exports = new SmartleadService(); 