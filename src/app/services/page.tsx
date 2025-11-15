'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'
import type { Metadata } from 'next'

export default function Services() {
  const services = [
    {
      title: 'Comptabilité Générale',
      description: 'Tenue complète de votre comptabilité avec saisie automatisée des écritures',
      features: [
        'Saisie automatique des factures',
        'Rapprochement bancaire intelligent',
        'Bilan et compte de résultat',
        'Grand livre et balance',
      ],
      icon: '📊',
    },
    {
      title: 'Déclarations Fiscales',
      description: 'Gestion de toutes vos obligations fiscales en toute conformité',
      features: [
        'TVA mensuelle ou trimestrielle',
        'Liasse fiscale annuelle',
        'DAS2 et autres déclarations',
        'Optimisation fiscale',
      ],
      icon: '📋',
    },
    {
      title: 'Gestion de Paie',
      description: 'Solution complète pour la gestion de vos salariés',
      features: [
        'Bulletins de paie conformes',
        'Déclarations sociales (DSN)',
        'Contrats de travail',
        'Suivi des congés et absences',
      ],
      icon: '👥',
    },
    {
      title: 'Conseil & Accompagnement',
      description: 'Un expert-comptable dédié pour vous conseiller',
      features: [
        'Rendez-vous illimités',
        'Conseil en gestion',
        'Prévisionnel et business plan',
        'Aide aux choix stratégiques',
      ],
      icon: '💡',
    },
    {
      title: 'Facturation',
      description: 'Créez et envoyez vos factures en quelques clics',
      features: [
        'Modèles personnalisables',
        'Envoi automatique par email',
        'Suivi des paiements',
        'Relances automatiques',
      ],
      icon: '📄',
    },
    {
      title: 'Tableaux de Bord',
      description: 'Visualisez vos indicateurs clés en temps réel',
      features: [
        'KPIs personnalisés',
        'Évolution du chiffre d\'affaires',
        'Analyse de la trésorerie',
        'Rapports automatisés',
      ],
      icon: '📈',
    },
  ]

  return (
    <div className="overflow-hidden">
      {/* Hero Section */}
      <section className="bg-gradient-to-b from-yellow-50 to-white">
        <div className="section-container text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <h1 className="heading-xl mb-6">
              Nos <span className="text-yellow-500">Services</span>
            </h1>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Une gamme complète de services comptables pour répondre à tous vos besoins
            </p>
          </motion.div>
        </div>
      </section>

      {/* Services Grid */}
      <section className="bg-white">
        <div className="section-container">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {services.map((service, index) => (
              <motion.div
                key={service.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className="bg-white border-2 border-gray-100 rounded-xl p-8 hover:border-yellow-400 hover:shadow-xl transition-all duration-300"
              >
                <div className="text-5xl mb-4">{service.icon}</div>
                <h3 className="text-2xl font-bold mb-3">{service.title}</h3>
                <p className="text-gray-600 mb-6">{service.description}</p>
                <ul className="space-y-2">
                  {service.features.map((feature) => (
                    <li key={feature} className="flex items-start">
                      <span className="text-yellow-500 mr-2">✓</span>
                      <span className="text-gray-700">{feature}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Process Section */}
      <section className="bg-gray-50">
        <div className="section-container">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <h2 className="heading-lg mb-4">Comment ça marche ?</h2>
            <p className="text-xl text-gray-600">Un processus simple en 4 étapes</p>
          </motion.div>

          <div className="grid md:grid-cols-4 gap-8">
            {[
              { step: '1', title: 'Inscription', desc: 'Créez votre compte en 2 minutes' },
              { step: '2', title: 'Configuration', desc: 'Paramétrez votre espace personnalisé' },
              { step: '3', title: 'Import', desc: 'Synchronisez vos comptes bancaires' },
              { step: '4', title: 'Démarrage', desc: 'Commencez à utiliser tous nos services' },
            ].map((item, index) => (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className="text-center"
              >
                <div className="w-16 h-16 bg-yellow-400 rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4">
                  {item.step}
                </div>
                <h3 className="text-xl font-bold mb-2">{item.title}</h3>
                <p className="text-gray-600">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-gradient-to-r from-yellow-400 to-yellow-500">
        <div className="section-container text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="heading-lg text-gray-900 mb-6">
              Prêt à découvrir nos services ?
            </h2>
            <p className="text-xl text-gray-800 mb-8 max-w-2xl mx-auto">
              Essayez ComptaPro gratuitement pendant 30 jours
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/contact" className="inline-block bg-gray-900 hover:bg-gray-800 text-white font-semibold py-4 px-8 rounded-lg transition-all duration-300 shadow-lg hover:shadow-xl">
                Essai gratuit
              </Link>
              <Link href="/tarifs" className="inline-block bg-white hover:bg-gray-50 text-gray-900 font-semibold py-4 px-8 rounded-lg transition-all duration-300 shadow-lg">
                Voir les tarifs
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  )
}
