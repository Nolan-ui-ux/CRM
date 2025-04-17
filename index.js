const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
const leadRoutes = require('./routes/leads');
const webhookRoutes = require('./routes/webhooks');
const statsRoutes = require('./routes/stats');

// Chargement des variables d'environnement
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, '../dist')));

// Connexion à MongoDB (si disponible, sinon utilise une simulation en mémoire)
let dbConnected = false;
if (process.env.MONGODB_URI) {
  mongoose.connect(process.env.MONGODB_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => {
    console.log('Connecté à MongoDB');
    dbConnected = true;
  })
  .catch(err => {
    console.error('Erreur de connexion à MongoDB:', err);
    console.log('Fonctionnement en mode simulation (sans base de données)');
  });
} else {
  console.log('Variable MONGODB_URI non définie. Fonctionnement en mode simulation (sans base de données)');
}

// Routes API
app.use('/api/leads', leadRoutes);
app.use('/api/webhooks', webhookRoutes);
app.use('/api/stats', statsRoutes);

// Route de statut
app.get('/api/status', (req, res) => {
  res.json({ 
    status: 'ok', 
    message: 'API is running',
    dbConnected
  });
});

// Gestion des routes React (SPA)
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../dist', 'index.html'));
});

// Démarrage du serveur
app.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
}); 