import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, X, ZoomIn, ZoomOut } from 'lucide-react';
import type { GalleryPhoto } from '../hooks/useGalleryAssets';

interface PhotoLightboxProps {
  photos: GalleryPhoto[];
  activeIndex: number | null;
  onClose: () => void;
  onChangeIndex: (nextIndex: number) => void;
}

export function PhotoLightbox({
  photos,
  activeIndex,
  onClose,
  onChangeIndex,
}: PhotoLightboxProps) {
  const [zoomed, setZoomed] = useState(false);

  useEffect(() => {
    setZoomed(false);
  }, [activeIndex]);

  useEffect(() => {
    if (activeIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowRight') {
        onChangeIndex((activeIndex + 1) % photos.length);
      } else if (e.key === 'ArrowLeft') {
        onChangeIndex((activeIndex - 1 + photos.length) % photos.length);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeIndex, photos.length, onClose, onChangeIndex]);

  const activePhoto = activeIndex !== null ? photos[activeIndex] : null;

  return (
    <AnimatePresence>
      {activePhoto && activeIndex !== null && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#04060F]/94 p-4 backdrop-blur-md sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label="Memory photo viewer"
          onClick={onClose}
        >
          {/* Top action controls */}
          <div
            className="absolute top-4 right-4 left-4 z-10 flex items-center justify-between sm:top-6 sm:right-6 sm:left-6"
            onClick={(e) => e.stopPropagation()}
          >
            <span className="text-xs font-medium tracking-[0.16em] text-[#F5D58B]/85 tabular-nums">
              {String(activeIndex + 1).padStart(2, '0')} / {String(photos.length).padStart(2, '0')}
            </span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setZoomed((z) => !z)}
                aria-label={zoomed ? 'Zoom out' : 'Zoom in'}
                className="romantic-glass inline-flex h-11 w-11 items-center justify-center rounded-full text-[#FFF5F0] transition-colors hover:border-[#F5D58B]/60 hover:text-[#F5D58B]"
              >
                {zoomed ? <ZoomOut className="h-4 w-4" /> : <ZoomIn className="h-4 w-4" />}
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close photo viewer"
                className="romantic-glass inline-flex h-11 w-11 items-center justify-center rounded-full text-[#FFF5F0] transition-colors hover:border-[#FF6B9D]/60 hover:text-[#FF6B9D]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Image container */}
          <motion.div
            key={activePhoto.id}
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="relative flex max-h-[76vh] max-w-[92vw] items-center justify-center overflow-hidden rounded-2xl border border-[#F5D58B]/20 bg-[#080B1A]"
            onClick={(e) => {
              e.stopPropagation();
              setZoomed((z) => !z);
            }}
          >
            <img
              src={activePhoto.url}
              alt={activePhoto.caption || `Memory ${activeIndex + 1}`}
              referrerPolicy="no-referrer"
              className={`max-h-[76vh] max-w-[92vw] cursor-zoom-in object-contain transition-transform duration-500 ease-out ${
                zoomed ? 'scale-150 cursor-zoom-out' : 'scale-100'
              }`}
            />
          </motion.div>

          {/* Caption */}
          {activePhoto.caption && (
            <p
              className="mt-5 max-w-lg text-center font-display text-lg italic text-[#FFF5F0]/90"
              onClick={(e) => e.stopPropagation()}
            >
              {activePhoto.caption}
            </p>
          )}

          {/* Prev / Next arrows */}
          {photos.length > 1 && (
            <>
              <button
                type="button"
                aria-label="Previous memory"
                onClick={(e) => {
                  e.stopPropagation();
                  onChangeIndex((activeIndex - 1 + photos.length) % photos.length);
                }}
                className="romantic-glass fixed left-3 top-1/2 z-10 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full text-[#FFF5F0] transition-colors hover:border-[#F5D58B]/60 hover:text-[#F5D58B] sm:left-6"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                aria-label="Next memory"
                onClick={(e) => {
                  e.stopPropagation();
                  onChangeIndex((activeIndex + 1) % photos.length);
                }}
                className="romantic-glass fixed right-3 top-1/2 z-10 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full text-[#FFF5F0] transition-colors hover:border-[#F5D58B]/60 hover:text-[#F5D58B] sm:right-6"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
