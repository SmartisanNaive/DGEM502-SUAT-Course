import { createMDX } from 'fumadocs-mdx/next';

const withMDX = createMDX();

/** @type {import('next').NextConfig} */
const config = {
  output: 'export',
  reactStrictMode: true,
  experimental: {
    turbopackPluginRuntimeStrategy: 'workerThreads',
  },
};

export default withMDX(config);
