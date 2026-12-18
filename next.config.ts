import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Token art is shown with plain <img> tags (see components/shared/item-image),
  // so the image optimiser only ever handles files from /public.
  async redirects() {
    return [{ source: '/dashboard', destination: '/market', permanent: true }];
  },
};

export default nextConfig;
