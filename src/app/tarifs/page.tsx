'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'
import { useState } from 'react'

export default function Tarifs() {
  const [billing, setBilling] = useState<'monthly' | 'yearly'>('monthly')

  const plans = [
    {
      name: 'Starter',
      description: 'Parfait pour les auto-entrepreneurs',
      monthlyPrice: 49,
      yearlyPrice: 490,
      features: [
        'Comptabilité générale',
        'Déclarations TVA',
        'Facturation illimitée',
        'Support par email',
        'Tableaux de bord basiques',
      ],
      cta: 'Commencer',
      popular: false,
    },
    {
      name: 'Professional',
      description: 'Idéal pour les PME en croissance',
      monthlyPrice: 99,
      yearlyPrice: 990,
      features: [
        'Tout le plan Starter',
        'Gestion de paie (jusqu\'à 5 employés)',
        'Expert-comptable dédié',
        'Support prioritaire',
        'Tableaux de bord avancés',
        'Conseil stratégique mensuel',
      ],
      cta: 'Commencer',
      popular: true,
    },
    {
      name: 'Enterprise',
      description: 'Pour les grandes entreprises',
      monthlyPrice: 199,
      yearlyPrice: 1990,
      features: [
        'Tout le plan Professional',
        'Paie illimitée',
        'Accompagnement personnalisé',
        'Formation équipe',
        'API et intégrations sur mesure',
        'Support 24/7',
      ],
      cta: 'Nous contacter',
      popular: false,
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
              Des <span className="text-yellow-500">tarifs simples</span> et transparents
            </h1>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto mb-8">
              Choisissez le plan qui correspond à vos besoins. Sans frais cachés.
            </p>

            {/* Billing Toggle */}
            <div className="inline-flex items-center bg-white rounded-lg p-1 shadow-md">
              <button
                onClick={() => setBilling('monthly')}
                className={`px-6 py-2 rounded-md font-medium transition-all duration-300 ${
                  billing === 'monthly'
                    ? 'bg-yellow-400 text-gray-900'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Mensuel
              </button>
              <button
                onClick={() => setBilling('yearly')}
                className={`px-6 py-2 rounded-md font-medium transition-all duration-300 ${
                  billing === 'yearly'
                    ? 'bg-yellow-400 text-gray-900'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Annuel
                <span className="ml-2 text-sm text-green-600">-17%</span>
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Pricing Cards */}
      <section className="bg-white">
        <div className="section-container">
          <div className="grid md:grid-cols-3 gap-8">
            {plans.map((plan, index) => (
              <motion.div
                key={plan.name}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className={`relative rounded-2xl p-8 ${
                  plan.popular
                    ? 'bg-gradient-to-b from-yellow-50 to-white border-4 border-yellow-400 shadow-2xl'
                    : 'bg-white border-2 border-gray-200 shadow-lg'
                }`}
              >
                {plan.popular && (
                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                    <span className="bg-yellow-400 text-gray-900 px-4 py-1 rounded-full text-sm font-bold">
                      POPULAIRE
                    </span>
                  </div>
                )}

                <div className="text-center mb-6">
                  <h3 className="text-2xl font-bold mb-2">{plan.name}</h3>
                  <p className="text-gray-600">{plan.description}</p>
                </div>

                <div className="text-center mb-8">
                  <div className="flex items-end justify-center">
                    <span className="text-5xl font-bold">
                      {billing === 'monthly' ? plan.monthlyPrice : Math.floor(plan.yearlyPrice / 12)}
                    </span>
                    <span className="text-gray-600 ml-2 mb-2">€/mois</span>
                  </div>
                  {billing === 'yearly' && (
                    <p className="text-sm text-gray-500 mt-2">
                      Soit {plan.yearlyPrice}€ facturés annuellement
                    </p>
                  )}
                </div>

                <ul className="space-y-4 mb-8">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start">
                      <span className="text-yellow-500 mr-2 mt-1">✓</span>
                      <span className="text-gray-700">{feature}</span>
                    </li>
                  ))}
                </ul>

                <Link
                  href="/contact"
                  className={`block text-center py-3 px-6 rounded-lg font-semibold transition-all duration-300 ${
                    plan.popular
                      ? 'bg-yellow-400 hover:bg-yellow-500 text-gray-900 shadow-lg hover:shadow-xl'
                      : 'bg-gray-900 hover:bg-gray-800 text-white'
                  }`}
                >
                  {plan.cta}
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="bg-gray-50">
        <div className="section-container">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <h2 className="heading-lg mb-4">Questions fréquentes</h2>
          </motion.div>

          <div className="max-w-3xl mx-auto space-y-6">
            {[
              {
                q: 'Puis-je changer de forfait à tout moment ?',
                a: 'Oui, vous pouvez upgrader ou downgrader votre forfait à tout moment. Les changements sont effectifs immédiatement.',
              },
              {
                q: 'Y a-t-il un engagement minimum ?',
                a: 'Non, tous nos forfaits sont sans engagement. Vous pouvez annuler à tout moment.',
              },
              {
                q: 'Que se passe-t-il après la période d\'essai ?',
                a: 'Après 30 jours d\'essai gratuit, votre carte sera débitée automatiquement sauf si vous annulez avant.',
              },
              {
                q: 'Proposez-vous des réductions pour les associations ?',
                a: 'Oui, nous proposons des tarifs préférentiels pour les associations et ONG. Contactez-nous pour plus d\'informations.',
              },
            ].map((faq, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="bg-white rounded-lg p-6 shadow-md"
              >
                <h3 className="text-lg font-bold mb-2">{faq.q}</h3>
                <p className="text-gray-600">{faq.a}</p>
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
              Besoin d&apos;un devis personnalisé ?
            </h2>
            <p className="text-xl text-gray-800 mb-8 max-w-2xl mx-auto">
              Contactez-nous pour discuter de vos besoins spécifiques
            </p>
            <Link href="/contact" className="inline-block bg-gray-900 hover:bg-gray-800 text-white font-semibold py-4 px-8 rounded-lg transition-all duration-300 shadow-lg hover:shadow-xl">
              Demander un devis
            </Link>
          </motion.div>
        </div>
      </section>
    </div>
  )
}
