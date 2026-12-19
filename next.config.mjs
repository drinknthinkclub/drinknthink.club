/** @type {import('next').NextConfig} */
const nextConfig = {
  // Keep this standalone app independent of the parent Vite project's lockfile.
  turbopack: { root: import.meta.dirname },
}

export default nextConfig
