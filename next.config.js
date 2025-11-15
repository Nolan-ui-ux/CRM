/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    formats: ['image/avif', 'image/webp'],
  },
  // Optimizations
  compress: true,
  poweredByHeader: false,
}

module.exports = nextConfig
