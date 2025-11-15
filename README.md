# ComptaPro - Site Web Cabinet Comptable SaaS

Site web moderne et responsive pour un cabinet comptable en ligne, développé avec Next.js 14, React, TypeScript et Tailwind CSS.

## 🚀 Fonctionnalités

- ✅ **Mobile First** - Design optimisé pour tous les appareils
- ✅ **5 Pages** - Accueil, Services, Tarifs, À propos, Contact
- ✅ **Formulaire de contact** - Validation avec React Hook Form
- ✅ **Motion Design** - Animations fluides avec Framer Motion
- ✅ **SEO Optimisé** - Métadonnées, sitemap, robots.txt
- ✅ **Optimisation de conversion** - CTA stratégiques, témoignages, stats
- ✅ **Design Jaune & Blanc** - Palette de couleurs moderne et professionnelle
- ✅ **Performance** - Next.js 14 App Router pour des performances optimales

## 🛠️ Technologies

- **Framework:** Next.js 14 (App Router)
- **UI Library:** React 18
- **Langage:** TypeScript
- **Styling:** Tailwind CSS
- **Animations:** Framer Motion
- **Formulaires:** React Hook Form
- **Optimisation:** Built-in Next.js optimizations

## 📦 Installation

```bash
# Installer les dépendances
npm install

# Lancer en mode développement
npm run dev

# Build pour production
npm run build

# Lancer en production
npm start
```

Le site sera accessible sur [http://localhost:3000](http://localhost:3000)

## 📁 Structure du projet

```
/src
  /app
    /services        # Page Services
    /tarifs          # Page Tarifs
    /a-propos        # Page À propos
    /contact         # Page Contact avec formulaire
    layout.tsx       # Layout principal
    page.tsx         # Page d'accueil
    globals.css      # Styles globaux
  /components
    Header.tsx       # Navigation responsive
    Footer.tsx       # Footer
/public
  robots.txt         # Configuration SEO
```

## 🎨 Palette de couleurs

- **Jaune Principal:** #fbbf24 (yellow-400)
- **Jaune Clair:** #fef3c7 (yellow-100)
- **Jaune Foncé:** #d97706 (yellow-600)
- **Blanc:** #ffffff
- **Gris:** Échelle Tailwind CSS

## 📱 Pages

### 1. Accueil (/)
- Hero section avec CTA
- Fonctionnalités principales
- Statistiques
- Témoignages clients
- CTA de conversion

### 2. Services (/services)
- Grille de services détaillés
- Processus en 4 étapes
- CTA vers contact

### 3. Tarifs (/tarifs)
- 3 forfaits (Starter, Professional, Enterprise)
- Toggle mensuel/annuel
- FAQ
- CTA devis personnalisé

### 4. À propos (/a-propos)
- Histoire de l'entreprise
- Valeurs
- Équipe
- Statistiques clés

### 5. Contact (/contact)
- Formulaire de contact validé
- Coordonnées complètes
- Carte (placeholder)
- Informations pratiques

## 🔧 Optimisations

### SEO
- Métadonnées complètes pour chaque page
- Sitemap.xml généré automatiquement
- Robots.txt configuré
- Structure sémantique HTML
- Open Graph pour réseaux sociaux

### Performance
- Images optimisées (AVIF, WebP)
- Code splitting automatique
- Lazy loading
- Compression activée
- Cache optimisé

### Conversion
- CTA multiples et stratégiques
- Témoignages clients
- Statistiques de confiance
- Essai gratuit mis en avant
- Formulaire optimisé UX

## 📝 Personnalisation

Pour personnaliser le site, modifiez :

1. **Couleurs** : `tailwind.config.js`
2. **Métadonnées** : `src/app/layout.tsx` et fichiers `metadata.ts`
3. **Contenu** : Fichiers `.tsx` dans `/src/app`
4. **Navigation** : `src/components/Header.tsx`
5. **Footer** : `src/components/Footer.tsx`

## 🚀 Déploiement

Le site est optimisé pour être déployé sur :
- Vercel (recommandé)
- Netlify
- AWS Amplify
- Tout hébergeur supportant Next.js

```bash
# Build
npm run build

# Le dossier .next/ contient le build
```

## 📄 Licence

Tous droits réservés - ComptaPro © 2024

---

Développé avec ❤️ pour simplifier la comptabilité des TPE et PME
