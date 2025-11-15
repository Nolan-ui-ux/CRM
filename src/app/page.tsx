'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'

export default function Home() {
  const features = [
    {
      title: 'Comptabilité Simplifiée',
      description: 'Interface intuitive pour gérer votre comptabilité au quotidien',
      icon: '📊',
    },
    {
      title: 'Conformité Garantie',
      description: 'Respect automatique de toutes les obligations légales et fiscales',
      icon: '✓',
    },
    {
      title: 'Disponible 24/7',
      description: 'Accédez à vos données comptables à tout moment, partout',
      icon: '🌐',
    },
    {
      title: 'Support Expert',
      description: 'Une équipe d\'experts-comptables à votre écoute',
      icon: '👥',
    },
  ]

  const testimonials = [
    {
      name: 'Sophie Martin',
      company: 'Boutique en ligne',
      text: 'ComptaPro a transformé la gestion de ma comptabilité. Simple, rapide et efficace !',
    },
    {
      name: 'Thomas Dubois',
      company: 'Agence de consulting',
      text: 'Un gain de temps considérable et des conseils toujours pertinents.',
    },
    {
      name: 'Marie Leclerc',
      company: 'Restaurant',
      text: 'Enfin une solution qui comprend les besoins des TPE. Je recommande vivement !',
    },
  ]

  return (
    <div className="overflow-hidden">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-b from-yellow-50 to-white">
        <div className="section-container">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
            >
              <h1 className="heading-xl mb-6">
                Simplifiez votre comptabilité avec{' '}
                <span className="text-yellow-500">ComptaPro</span>
              </h1>
              <p className="text-lg md:text-xl text-gray-600 mb-8">
                La solution comptable en ligne pensée pour les TPE et PME.
                Gagnez du temps et concentrez-vous sur votre activité.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link href="/contact" className="btn-primary text-center">
                  Essai gratuit 30 jours
                </Link>
                <Link href="/tarifs" className="btn-secondary text-center">
                  Voir les tarifs
                </Link>
              </div>
              <p className="text-sm text-gray-500 mt-4">
                ✓ Sans engagement • ✓ Sans carte bancaire
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="hidden md:block"
            >
              <div className="bg-white rounded-2xl shadow-2xl p-8 border-4 border-yellow-400">
                <div className="space-y-4">
                  <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                  <div className="h-4 bg-gray-200 rounded w-full"></div>
                  <div className="h-4 bg-yellow-400 rounded w-2/3"></div>
                  <div className="mt-8 grid grid-cols-2 gap-4">
                    <div className="h-24 bg-yellow-50 rounded-lg"></div>
                    <div className="h-24 bg-yellow-50 rounded-lg"></div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="bg-white">
        <div className="section-container">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <h2 className="heading-lg mb-4">Pourquoi choisir ComptaPro ?</h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Une solution complète pour gérer votre comptabilité en toute sérénité
            </p>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className="text-center p-6 rounded-xl hover:shadow-lg transition-shadow duration-300"
              >
                <div className="text-5xl mb-4">{feature.icon}</div>
                <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="bg-yellow-400">
        <div className="section-container">
          <div className="grid sm:grid-cols-3 gap-8 text-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
            >
              <div className="text-4xl md:text-5xl font-bold text-gray-900 mb-2">500+</div>
              <div className="text-lg text-gray-800">Clients satisfaits</div>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.1 }}
            >
              <div className="text-4xl md:text-5xl font-bold text-gray-900 mb-2">98%</div>
              <div className="text-lg text-gray-800">Taux de satisfaction</div>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <div className="text-4xl md:text-5xl font-bold text-gray-900 mb-2">15h</div>
              <div className="text-lg text-gray-800">Économisées par mois</div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="bg-gray-50">
        <div className="section-container">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <h2 className="heading-lg mb-4">Ils nous font confiance</h2>
            <p className="text-xl text-gray-600">
              Découvrez ce que nos clients disent de ComptaPro
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <motion.div
                key={testimonial.name}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className="bg-white p-6 rounded-xl shadow-md"
              >
                <div className="text-yellow-400 text-2xl mb-4">★★★★★</div>
                <p className="text-gray-700 mb-4 italic">&quot;{testimonial.text}&quot;</p>
                <div className="border-t pt-4">
                  <p className="font-semibold text-gray-900">{testimonial.name}</p>
                  <p className="text-sm text-gray-600">{testimonial.company}</p>
                </div>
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
              Prêt à simplifier votre comptabilité ?
            </h2>
            <p className="text-xl text-gray-800 mb-8 max-w-2xl mx-auto">
              Rejoignez des centaines d&apos;entreprises qui ont fait confiance à ComptaPro
            </p>
            <Link href="/contact" className="inline-block bg-gray-900 hover:bg-gray-800 text-white font-semibold py-4 px-8 rounded-lg transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5">
              Démarrer maintenant
            </Link>
          </motion.div>
        </div>
      </section>
    </div>
  )
}
