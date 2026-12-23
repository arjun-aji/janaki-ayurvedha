/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    unoptimized: true
  },
  experimental: {
    staleTimes: {
      dynamic: 30,
      static: 180
    }
  }
};

export default nextConfig;

if (process.env.ENABLE_CF_DEV === '1') {
  import("@opennextjs/cloudflare").then((m) => m.initOpenNextCloudflareForDev());
}
