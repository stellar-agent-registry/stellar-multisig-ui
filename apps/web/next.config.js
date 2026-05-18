/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  transpilePackages: ["@stellar-multisig/sdk"],
  experimental: {
    serverComponentsExternalPackages: ["@stellar/stellar-sdk"],
  },
};

module.exports = nextConfig;
