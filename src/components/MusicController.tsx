import { Pause, Play, Volume2, VolumeX } from 'lucide-react';
import type { MusicControllerState } from '../hooks/useBackgroundMusic';

interface MusicControllerProps {
  music: MusicControllerState;
  visible: boolean;
}

export function MusicController({ music, visible }: MusicControllerProps) {
  if (!visible) return null;

  if (music.hasError && !music.isLoaded) {
    return null;
  }

  return (
    <div
      className="safe-bottom fixed right-4 bottom-4 z-40 flex items-center sm:right-6 sm:bottom-6"
      aria-label="Background music controls"
    >
      <div className="romantic-glass flex h-11 items-center gap-1 rounded-full px-1.5 shadow-[0_8px_28px_rgba(8,11,26,0.55)]">
        <button
          type="button"
          onClick={music.togglePlay}
          aria-label={music.isPlaying ? 'Pause background music' : 'Play background music'}
          className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#FFF5F0] transition-colors hover:bg-[#FF6B9D]/20 hover:text-[#F5D58B]"
        >
          {music.isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5 translate-x-[1px]" />}
        </button>

        <button
          type="button"
          onClick={music.toggleMute}
          aria-label={music.isMuted ? 'Unmute background music' : 'Mute background music'}
          className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#FFF5F0]/85 transition-colors hover:bg-[#FF6B9D]/20 hover:text-[#F5D58B]"
        >
          {music.isMuted ? <VolumeX className="h-3.5 w-3.5 text-[#FF6B9D]" /> : <Volume2 className="h-3.5 w-3.5 text-[#F5D58B]" />}
        </button>
      </div>
    </div>
  );
}
