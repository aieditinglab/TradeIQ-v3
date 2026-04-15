/** @type {import('next').NextConfig} */
const nextConfig = {
  // Performance: enable React strict mode
  reactStrictMode: false, // disable for fewer double-renders in dev

  // Image optimization
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'assets.coingecko.com' },
      { protocol: 'https', hostname: 'coin-images.coingecko.com' },
      { protocol: 'https', hostname: 'storage.googleapis.com' },
      { protocol: 'https', hostname: 'static.finnhub.io' },
    ],
    minimumCacheTTL: 60,
  },

  // Turbopack for faster dev builds
  experimental: {
    turbo: {},
  },

  // HTTP headers for better caching and security
  async headers() {
    return [
      {
        source: '/api/:path*',
        headers: [
          { key: 'Cache-Control', value: 'public, s-maxage=15, stale-while-revalidate=30' },
        ],
      },
    ]
  },

  // Compress responses
  compress: true,

  // Output standalone for Docker/Vercel optimization
  output: 'standalone',

  // Webpack optimization
  webpack: (config, { isServer }) => {
    if (!isServer) {
      // Reduce client bundle size
      config.optimization = {
        ...config.optimization,
        splitChunks: {
          chunks: 'all',
          minSize: 20000,
        },
      }
    }
    return config
  },
}

module.exports = nextConfig
