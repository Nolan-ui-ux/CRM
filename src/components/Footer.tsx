import Link from 'next/link'

export default function Footer() {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="bg-gray-900 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Company Info */}
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <div className="w-10 h-10 bg-yellow-400 rounded-lg flex items-center justify-center">
                <span className="text-xl font-bold text-gray-900">CP</span>
              </div>
              <span className="text-xl font-bold">ComptaPro</span>
            </div>
            <p className="text-gray-400 text-sm">
              Votre partenaire comptable de confiance pour simplifier la gestion de votre entreprise.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-semibold text-lg mb-4">Navigation</h3>
            <ul className="space-y-2">
              <li>
                <Link href="/" className="text-gray-400 hover:text-yellow-400 transition-colors duration-200">
                  Accueil
                </Link>
              </li>
              <li>
                <Link href="/services" className="text-gray-400 hover:text-yellow-400 transition-colors duration-200">
                  Services
                </Link>
              </li>
              <li>
                <Link href="/tarifs" className="text-gray-400 hover:text-yellow-400 transition-colors duration-200">
                  Tarifs
                </Link>
              </li>
              <li>
                <Link href="/a-propos" className="text-gray-400 hover:text-yellow-400 transition-colors duration-200">
                  À propos
                </Link>
              </li>
            </ul>
          </div>

          {/* Services */}
          <div>
            <h3 className="font-semibold text-lg mb-4">Services</h3>
            <ul className="space-y-2 text-gray-400 text-sm">
              <li>Comptabilité en ligne</li>
              <li>Déclarations fiscales</li>
              <li>Conseil financier</li>
              <li>Gestion de paie</li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-semibold text-lg mb-4">Contact</h3>
            <ul className="space-y-2 text-gray-400 text-sm">
              <li>Email: contact@comptapro.fr</li>
              <li>Tél: 01 23 45 67 89</li>
              <li>Du lundi au vendredi</li>
              <li>9h - 18h</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400 text-sm">
          <p>&copy; {currentYear} ComptaPro. Tous droits réservés.</p>
        </div>
      </div>
    </footer>
  )
}
