import { useMemo } from 'react';
import { personalization } from '../config/personalization';

export interface GalleryPhoto {
  id: string;
  url: string;
  filename: string;
  caption: string;
}

// Auto-discover all supported image formats dropped into src/assets/gallery/.
// Adding a new photo requires zero changes to any component.
const discoveredModules = import.meta.glob<string>(
  '../assets/gallery/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG,WEBP}',
  {
    eager: true,
    query: '?url',
    import: 'default',
  }
);

const SUPPORTED_EXT = /\.(jpe?g|png|webp)$/i;

export function useGalleryAssets(): GalleryPhoto[] {
  return useMemo(() => {
    return Object.entries(discoveredModules)
      .filter(([path]) => SUPPORTED_EXT.test(path))
      .sort(([a], [b]) => a.localeCompare(b, undefined, { numeric: true }))
      .map(([path, url], index) => {
        const filename = path.split('/').pop() || `photo-${index + 1}`;
        const caption = personalization.photoCaptions[index]?.trim() || '';
        return {
          id: `bundled-${filename}`,
          url,
          filename,
          caption,
        };
      });
  }, []);
}
