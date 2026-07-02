import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Volttam',
    short_name: 'Volttam',
    description: 'Premium real estate and paint in Lagos, Nigeria.',
    start_url: '/',
    display: 'standalone',
    background_color: '#0e3a24',
    theme_color: '#0e3a24',
    icons: [
      {
        src: '/icon',
        sizes: '32x32',
        type: 'image/png',
      },
      {
        src: '/apple-icon',
        sizes: '180x180',
        type: 'image/png',
      },
    ],
  };
}
