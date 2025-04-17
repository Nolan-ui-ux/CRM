const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');

// Stockage en mémoire pour la démonstration (à remplacer par MongoDB dans un environnement de production)
let leads = [
  // Génération de données simulées
  ...Array(20).fill().map((_, index) => ({
    _id: uuidv4(),
    name: `Client ${index + 1}`,
    email: `client${index + 1}@example.com`,
    phone: `+33 6 00 00 00 ${index.toString().padStart(2, '0')}`,
    date: new Date(Date.now() - Math.floor(Math.random() * 30) * 24 * 60 * 60 * 1000).toISOString(),
    status: ['to-process', 'crm-r1', 'crm-r2'][Math.floor(Math.random() * 3)],
    note: index % 3 === 0 ? `Note pour le client ${index + 1}` : '',
    commercial: ['paul', 'stéphane', 'marie'][Math.floor(Math.random() * 3)]
  })),
  // Quelques leads en CRM avancé
  ...Array(6).fill().map((_, index) => ({
    _id: uuidv4(),
    name: `Client Avancé ${index + 1}`,
    email: `client.avance${index + 1}@example.com`,
    phone: `+33 6 00 00 00 ${(index + 50).toString().padStart(2, '0')}`,
    date: new Date(Date.now() - Math.floor(Math.random() * 30) * 24 * 60 * 60 * 1000).toISOString(),
    status: 'advanced-crm',
    commercial: ['paul', 'stéphane', 'marie'][Math.floor(Math.random() * 3)],
    // Données supplémentaires pour les leads avancés
    companyName: index % 2 === 0 ? `Entreprise ${index + 1}` : undefined,
    contractDuration: index % 2 === 0 ? Math.floor(Math.random() * 12) + 1 : undefined,
    amount: index % 2 === 0 ? Math.floor(Math.random() * 10000) + 1000 : undefined,
    offer: index % 2 === 0 ? ['pack', 'individual', 'qualified', 'monthly'][Math.floor(Math.random() * 4)] : undefined
  }))
];

// Simuler l'API de Smartlead pour les emails
const emailsData = {};

// Remplir des données simulées d'emails pour chaque lead
leads.forEach(lead => {
  const numEmails = Math.floor(Math.random() * 5) + 1;
  emailsData[lead._id] = Array(numEmails).fill().map((_, index) => ({
    id: uuidv4(),
    subject: `Re: Offre commerciale - ${index + 1}`,
    content: `Bonjour ${lead.name},\n\nMerci pour votre intérêt. Voici les détails de notre offre...\n\nCordialement,\nL'équipe commerciale`,
    date: new Date(new Date(lead.date).getTime() + (index * 24 * 60 * 60 * 1000)).toISOString(),
    from: index % 2 === 0 ? 'commercial@example.com' : lead.email,
    to: index % 2 === 0 ? lead.email : 'commercial@example.com'
  }));
});

// Récupérer tous les leads ou filtrer par commercial
router.get('/', (req, res) => {
  try {
    const { commercial, status } = req.query;
    
    let filteredLeads = [...leads];
    
    if (commercial) {
      filteredLeads = filteredLeads.filter(lead => 
        lead.commercial.toLowerCase() === commercial.toLowerCase());
    }
    
    if (status) {
      filteredLeads = filteredLeads.filter(lead => lead.status === status);
    }
    
    res.json(filteredLeads);
  } catch (error) {
    console.error('Erreur lors de la récupération des leads:', error);
    res.status(500).json({ error: 'Erreur interne du serveur' });
  }
});

// Récupérer un lead par son ID
router.get('/:id', (req, res) => {
  try {
    const lead = leads.find(l => l._id === req.params.id);
    
    if (!lead) {
      return res.status(404).json({ error: 'Lead non trouvé' });
    }
    
    res.json(lead);
  } catch (error) {
    console.error('Erreur lors de la récupération du lead:', error);
    res.status(500).json({ error: 'Erreur interne du serveur' });
  }
});

// Créer un nouveau lead
router.post('/', (req, res) => {
  try {
    const { name, email, commercial, status = 'to-process' } = req.body;
    
    if (!name || !email || !commercial) {
      return res.status(400).json({ error: 'Les champs nom, email et commercial sont requis' });
    }
    
    const newLead = {
      _id: uuidv4(),
      ...req.body,
      date: new Date().toISOString(),
      status
    };
    
    leads.push(newLead);
    
    res.status(201).json(newLead);
  } catch (error) {
    console.error('Erreur lors de la création du lead:', error);
    res.status(500).json({ error: 'Erreur interne du serveur' });
  }
});

// Mettre à jour un lead
router.put('/:id', (req, res) => {
  try {
    const leadIndex = leads.findIndex(l => l._id === req.params.id);
    
    if (leadIndex === -1) {
      return res.status(404).json({ error: 'Lead non trouvé' });
    }
    
    // Mise à jour du lead existant
    leads[leadIndex] = {
      ...leads[leadIndex],
      ...req.body,
      _id: leads[leadIndex]._id // Garantir que l'ID reste inchangé
    };
    
    res.json(leads[leadIndex]);
  } catch (error) {
    console.error('Erreur lors de la mise à jour du lead:', error);
    res.status(500).json({ error: 'Erreur interne du serveur' });
  }
});

// Mettre à jour la note d'un lead
router.put('/:id/note', (req, res) => {
  try {
    const { note } = req.body;
    const leadIndex = leads.findIndex(l => l._id === req.params.id);
    
    if (leadIndex === -1) {
      return res.status(404).json({ error: 'Lead non trouvé' });
    }
    
    leads[leadIndex] = {
      ...leads[leadIndex],
      note
    };
    
    res.json(leads[leadIndex]);
  } catch (error) {
    console.error('Erreur lors de la mise à jour de la note:', error);
    res.status(500).json({ error: 'Erreur interne du serveur' });
  }
});

// Supprimer un lead
router.delete('/:id', (req, res) => {
  try {
    const leadIndex = leads.findIndex(l => l._id === req.params.id);
    
    if (leadIndex === -1) {
      return res.status(404).json({ error: 'Lead non trouvé' });
    }
    
    const deletedLead = leads[leadIndex];
    leads.splice(leadIndex, 1);
    
    res.json({ message: 'Lead supprimé avec succès', lead: deletedLead });
  } catch (error) {
    console.error('Erreur lors de la suppression du lead:', error);
    res.status(500).json({ error: 'Erreur interne du serveur' });
  }
});

// Récupérer les emails associés à un lead (simulation de l'API Smartlead)
router.get('/:id/emails', (req, res) => {
  try {
    const leadId = req.params.id;
    
    if (!emailsData[leadId]) {
      // Si aucun email n'existe, créer des données factices
      emailsData[leadId] = Array(Math.floor(Math.random() * 3) + 1).fill().map((_, index) => ({
        id: uuidv4(),
        subject: `Re: Demande d'information - ${index + 1}`,
        content: `Contenu de l'email ${index + 1}`,
        date: new Date(Date.now() - (index * 24 * 60 * 60 * 1000)).toISOString(),
        from: index % 2 === 0 ? 'commercial@example.com' : 'client@example.com',
        to: index % 2 === 0 ? 'client@example.com' : 'commercial@example.com'
      }));
    }
    
    res.json(emailsData[leadId]);
  } catch (error) {
    console.error('Erreur lors de la récupération des emails:', error);
    res.status(500).json({ error: 'Erreur interne du serveur' });
  }
});

module.exports = router; 