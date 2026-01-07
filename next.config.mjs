
/** @type {import('next').NextConfig} */
const nextConfig = {
  webpack: (config, { isServer }) => {
    // This is the crucial part:
    // We're telling webpack to not try and bundle 'fs' and 'path' for the browser.
    // The xeokit library uses them for server-side operations, which we are not using.
    if (!isServer) {
      config.resolve.fallback = {
        fs: false,
        path: false,
      };
    }

    return config;
  },
};

export default nextConfig;
