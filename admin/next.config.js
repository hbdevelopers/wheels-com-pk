/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  experimental: {
    serverComponentsExternalPackages: [],
  },
  images: {
    domains: ['cdn.wheels.com.pk', 'images.unsplash.com'],
  },
};

module.exports = nextConfig;
