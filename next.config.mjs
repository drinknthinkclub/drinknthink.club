/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: { serverActions: { bodySizeLimit: '6mb' } },
  // Keep this standalone app independent of the parent Vite project's lockfile.
  turbopack: { root: import.meta.dirname, rules: { '*.css': { loaders: ['@tailwindcss/turbopack'] } } },
}

export default nextConfig
