/** @type {import('next').NextConfig} */
const nextConfig = {
  // Static HTML export -> produces the `out/` folder for A2 Hosting.
  output: 'export',
  // Emit folder-style URLs (e.g. /about/index.html) so cPanel serves them cleanly.
  trailingSlash: true,
  // next/image optimization is unavailable on static hosting.
  images: {
    unoptimized: true
  },
  reactStrictMode: true,
  // Keep builds green even if lint/tooling opinions differ on plain <img> usage.
  eslint: {
    ignoreDuringBuilds: true
  }
}

export default nextConfig
