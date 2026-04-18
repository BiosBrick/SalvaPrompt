/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "standalone",
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "avatars.githubusercontent.com" },
      { protocol: "https", hostname: "secure.gravatar.com" },
      { protocol: "https", hostname: "bitbucket.org" },
      { protocol: "https", hostname: "avatar-management--avatars.us-west-2.prod.public.atl-paas.net" },
    ],
  },
}
module.exports = nextConfig
