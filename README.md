# CRM Application avec MCP Server

Application CRM complète en React, optimisée pour MCP Server, avec une gestion des leads par commercial et des fonctionnalités avancées.

## Fonctionnalités

- **Interface moderne et intuitive** avec Tailwind CSS
- **Gestion des leads par commercial** (Paul, Stéphane, Marie, etc.)
- **Vue Kanban et tableau** pour la gestion des leads
- **Statuts de lead** : À traiter, CRM R1, CRM R2, CRM Avancé
- **Webhooks personnalisés** par commercial
- **Affichage des emails** échangés via l'API Smartlead
- **Notes personnalisées** pour chaque lead
- **Formulaires avancés** pour les leads en CRM Avancé
- **Génération de contrats** à partir de modèles
- **Statistiques détaillées** par commercial et global

## Structure du projet

- `/src` - Code source React
  - `/components` - Composants réutilisables
  - `/pages` - Pages principales
- `/server` - Backend Express
  - `/routes` - Routes API
  - `/models` - Modèles de données (si MongoDB)

## Configuration MCP Server

Le projet contient un fichier `mcp.config.json` configuré pour :
- Lancer l'application React sur le port 3000
- Afficher l'URL http://localhost:3000 dans la preview de Cursor
- Activer le live reload pour une expérience de développement fluide
- Surveiller les dossiers pertinents pour déclencher les rechargements

## Scripts disponibles

- `npm run dev` : Lance l'application React en mode développement
- `npm run dev:server` : Lance le backend Node.js
- `npm run dev:all` : Lance simultanément le frontend et le backend
- `npm run build` : Construit l'application pour la production
- `npm run start` : Sert l'application construite

## Webhooks

L'application expose les endpoints suivants pour recevoir des leads :

- `/api/webhooks/paul` - Leads pour Paul
- `/api/webhooks/stephane` - Leads pour Stéphane
- `/api/webhooks/marie` - Leads pour Marie
- `/api/webhooks` - Endpoint générique qui détecte automatiquement le commercial à partir du message

Exemple de payload pour les webhooks :
```json
{
  "name": "Jean Dupont",
  "email": "jean.dupont@example.com",
  "message": "Je suis intéressé par vos services. Go to CRM Paul."
}
```

## Comment utiliser avec Cursor

1. Ouvrez le projet dans Cursor
2. Pour lancer l'application avec MCP Server, utilisez la commande suivante dans le terminal Cursor :
   ```
   cursor mcp start
   ```
3. La preview de Cursor affichera automatiquement votre application sur http://localhost:3000
4. Toute modification du code sera automatiquement rechargée dans la preview

## Démarrage rapide

1. Clonez le dépôt
2. Installez les dépendances : `npm install`
3. Lancez le mode développement : `npm run dev:all`
4. Accédez à l'application sur : `http://localhost:3000`

## Interaction avec l'IA pendant l'exécution

Avec MCP Server en cours d'exécution, vous pouvez :
- Demander à l'IA d'analyser des bugs visibles dans l'interface
- Modifier des composants React et voir les changements en temps réel
- Tester la logique de l'application
- Interagir avec le backend (si présent) pour déboguer ou optimiser les requêtes API 

## Dépannage

Si l'application ne s'ouvre toujours pas, essayons ces étapes de dépannage:

1. **Vérifiez si des processus bloquent déjà les ports**:
   ```
   lsof -i :3000
   lsof -i :3001
   ```
   Si vous voyez des processus, tuez-les avec:
   ```
   kill -9 [PID]
   ```

2. **Essayez de lancer les services séparément**:
   ```
   # Terminal 1 - Frontend
   npm run dev
   
   # Terminal 2 - Backend
   npm run dev:server
   ```

3. **Vérifiez les logs d'erreurs** dans le terminal quand vous lancez les commandes

4. **Utilisez une URL alternative**:
   - Essayez `http://127.0.0.1:3000` au lieu de `http://localhost:3000`

5. **Essayez un autre navigateur** que Safari (Chrome ou Firefox)

6. **Vérifiez votre fichier mcp.config.json** pour confirmer que les ports sont corrects

Si ces solutions ne fonctionnent pas, vous pourriez avoir un problème avec:
- Le proxy de Vite
- Les connexions réseau
- Un pare-feu bloquant les connexions locales

## Dépannage avancé

Si les étapes précédentes ne résolvent toujours pas le problème, essayons ces étapes supplémentaires:

1. **Vérifiez la configuration du proxy** dans le fichier `mcp.config.json`
2. **Vérifiez la configuration du pare-feu** pour autoriser les connexions locales
3. **Vérifiez la configuration du réseau** pour éviter les problèmes de connexion

Si ces étapes ne résolvent toujours pas le problème, vous pourriez avoir un problème avec:
- Le matériel ou le logiciel sous-jacent
- Un problème de configuration réseau

Si vous rencontrez toujours des problèmes après ces étapes, veuillez contacter le support technique pour obtenir de l'aide.

## Déploiement rapide

[![Deploy to Heroku](https://www.herokucdn.com/deploy/button.svg)](https://heroku.com/deploy?template=https://github.com/nolannahmias/crm-mcp-app)

Cliquez sur le bouton ci-dessus pour déployer cette application sur Heroku en un seul clic.

Pour configurer vos webhooks Smartlead après le déploiement, utilisez cette URL:
```
https://[votre-app].herokuapp.com/api/webhooks/[ID-UNIQUE]?secret=[SECRET]
```

Vous pouvez créer et gérer ces webhooks depuis l'interface de l'application.