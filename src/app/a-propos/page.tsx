'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'

export default function About() {
  const team = [
    {
      name: 'Marie Dupont',
      role: 'Expert-Comptable',
      description: '15 ans d\'expérience en comptabilité d\'entreprise',
    },
    {
      name: 'Jean Martin',
      role: 'Directeur Technique',
      description: 'Spécialiste en solutions SaaS pour la finance',
    },
    {
      name: 'Sophie Bernard',
      role: 'Responsable Client',
      description: 'Experte en accompagnement des TPE/PME',
    },
    {
      name: 'Thomas Leclerc',
      role: 'Consultant Fiscal',
      description: 'Optimisation fiscale et juridique',
    },
  ]

  const values = [
    {
      title: 'Simplicité',
      description: 'Nous rendons la comptabilité accessible à tous',
      icon: '✨',
    },
    {
      title: 'Transparence',
      description: 'Tarifs clairs, sans frais cachés',
      icon: '💎',
    },
    {
      title: 'Expertise',
      description: 'Une équipe de professionnels certifiés',
      icon: '🎓',
    },
    {
      title: 'Innovation',
      description: 'Des outils modernes et performants',
      icon: '🚀',
    },
  ]

  return (
    <div className="overflow-hidden">
      {/* Hero Section */}
      <section className="bg-gradient-to-b from-yellow-50 to-white">
        <div className="section-container">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
            >
              <h1 className="heading-xl mb-6">
                À propos de <span className="text-yellow-500">ComptaPro</span>
              </h1>
              <p className="text-lg text-gray-600 mb-6">
                Fondé en 2020, ComptaPro est né d&apos;une volonté simple : rendre la comptabilité
                accessible et compréhensible pour tous les entrepreneurs.
              </p>
              <p className="text-lg text-gray-600">
                Notre mission est d&apos;accompagner les TPE et PME dans leur gestion comptable
                grâce à une solution innovante, simple et performante.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="grid grid-cols-2 gap-4"
            >
              <div className="bg-yellow-100 rounded-lg p-6">
                <div className="text-3xl font-bold text-gray-900 mb-2">500+</div>
                <div className="text-gray-700">Clients</div>
              </div>
              <div className="bg-yellow-100 rounded-lg p-6">
                <div className="text-3xl font-bold text-gray-900 mb-2">98%</div>
                <div className="text-gray-700">Satisfaction</div>
              </div>
              <div className="bg-yellow-100 rounded-lg p-6">
                <div className="text-3xl font-bold text-gray-900 mb-2">24/7</div>
                <div className="text-gray-700">Support</div>
              </div>
              <div className="bg-yellow-100 rounded-lg p-6">
                <div className="text-3xl font-bold text-gray-900 mb-2">5 ans</div>
                <div className="text-gray-700">Expérience</div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="bg-white">
        <div className="section-container">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <h2 className="heading-lg mb-4">Nos valeurs</h2>
            <p className="text-xl text-gray-600">
              Ce qui nous guide au quotidien
            </p>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {values.map((value, index) => (
              <motion.div
                key={value.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className="text-center p-6 rounded-xl bg-gray-50 hover:bg-yellow-50 transition-colors duration-300"
              >
                <div className="text-5xl mb-4">{value.icon}</div>
                <h3 className="text-xl font-bold mb-3">{value.title}</h3>
                <p className="text-gray-600">{value.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section className="bg-gray-50">
        <div className="section-container">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <h2 className="heading-lg mb-4">Notre équipe</h2>
            <p className="text-xl text-gray-600">
              Des experts passionnés à votre service
            </p>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {team.map((member, index) => (
              <motion.div
                key={member.name}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className="bg-white rounded-xl p-6 shadow-md text-center"
              >
                <div className="w-24 h-24 bg-yellow-400 rounded-full mx-auto mb-4 flex items-center justify-center">
                  <span className="text-3xl font-bold text-gray-900">
                    {member.name.split(' ').map(n => n[0]).join('')}
                  </span>
                </div>
                <h3 className="text-xl font-bold mb-2">{member.name}</h3>
                <p className="text-yellow-600 font-medium mb-3">{member.role}</p>
                <p className="text-gray-600 text-sm">{member.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Story Section */}
      <section className="bg-white">
        <div className="section-container">
          <div className="max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <h2 className="heading-lg mb-8 text-center">Notre histoire</h2>

              <div className="space-y-6 text-lg text-gray-700">
                <p>
                  ComptaPro est né en 2020 de la frustration de nos fondateurs face aux solutions
                  comptables existantes : trop complexes, trop chères, et inadaptées aux besoins
                  des petites entreprises.
                </p>

                <p>
                  Nous avons décidé de créer une solution différente : moderne, intuitive, et
                  accessible à tous. Une solution qui ne nécessite pas de diplôme en comptabilité
                  pour être utilisée efficacement.
                </p>

                <p>
                  Aujourd&apos;hui, nous accompagnons plus de 500 entreprises dans leur gestion
                  comptable quotidienne. Notre objectif reste le même : simplifier la vie des
                  entrepreneurs pour qu&apos;ils puissent se concentrer sur ce qu&apos;ils font le mieux.
                </p>
              </div>
            </motion.div>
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
              Rejoignez-nous !
            </h2>
            <p className="text-xl text-gray-800 mb-8 max-w-2xl mx-auto">
              Découvrez comment ComptaPro peut transformer votre gestion comptable
            </p>
            <Link href="/contact" className="inline-block bg-gray-900 hover:bg-gray-800 text-white font-semibold py-4 px-8 rounded-lg transition-all duration-300 shadow-lg hover:shadow-xl">
              Essayer gratuitement
            </Link>
          </motion.div>
        </div>
      </section>
    </div>
  )
}
