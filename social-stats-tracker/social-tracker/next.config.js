/** @type {import('next').NextConfig} */
const nextConfig = {
  images: { domains: ['graph.facebook.com', 'p16-sign-va.tiktokcdn.com', 'yt3.ggpht.com', 'media.licdn.com', 'i.pinimg.com'] },
  env: {
    NEXTAUTH_URL: process.env.NEXTAUTH_URL,
  }
}
module.exports = nextConfig
