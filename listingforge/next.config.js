const path = require('path')

/** @type {import('next').NextConfig} */
const nextConfig = {
  images: { remotePatterns: [{ protocol: 'https', hostname: '**' }] },
  // Fix Railway warning about multiple lockfiles
  experimental: {
    outputFileTracingRoot: path.join(__dirname, '../'),
  },
}
module.exports = nextConfig
