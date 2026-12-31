import { useGalleryAssets } from '../hooks/useGalleryAssets';

export function GalaxyAnimationSection() {
  const photos = useGalleryAssets();
  const gallery = encodeURIComponent(
    JSON.stringify(photos.map(({ url, caption }) => ({ url, caption })))
  );

  return (
    <section
      id="galaxy-animation-section"
      aria-label="3D Galaxy Animation"
      className="relative h-[100svh] min-h-[620px] w-full overflow-hidden bg-[#030208]"
    >
      <iframe
        src={`/galaxy_animation_extracted.html?gallery=${gallery}`}
        title="3D Cosmic Galaxy Animation"
        className="absolute inset-0 h-full w-full border-0"
        loading="lazy"
      />
    </section>
  );
}
