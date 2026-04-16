const path = require('path')

/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: { instrumentationHook: true },
  images: { remotePatterns: [{ protocol: 'https', hostname: '**' }] },
  outputFileTracingRoot: path.join(__dirname, '../'),
}
module.exports = nextConfig
