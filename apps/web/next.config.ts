import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  output: 'export',
  trailingSlash: true,
  images: { unoptimized: true },
  env: {
    PREREGISTER_EMULATOR_HOST: process.env.PREREGISTER_EMULATOR_HOST ?? '',
  },
};

export default nextConfig;
