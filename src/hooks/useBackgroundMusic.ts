import { useCallback, useEffect, useRef, useState } from 'react';
import { Howl } from 'howler';

export interface MusicControllerState {
  isPlaying: boolean;
  isMuted: boolean;
  isLoaded: boolean;
  hasError: boolean;
  hasUserInteracted: boolean;
  play: () => void;
  pause: () => void;
  togglePlay: () => void;
  toggleMute: () => void;
  fadeOut: () => void;
}

const TARGET_VOLUME = 0.55;

export function useBackgroundMusic(audioSrc: string | null): MusicControllerState {
  const howlRef = useRef<Howl | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [hasUserInteracted, setHasUserInteracted] = useState(false);
  const wantedPlayRef = useRef(false);

  useEffect(() => {
    // Tear down any previous track cleanly
    if (howlRef.current) {
      howlRef.current.unload();
      howlRef.current = null;
    }

    setIsLoaded(false);
    setHasError(false);

    if (!audioSrc) {
      setIsPlaying(false);
      setHasError(true);
      return;
    }

    const isBlob = audioSrc.startsWith('blob:');
    const extension = audioSrc.split(/[?#]/, 1)[0].split('.').pop()?.toLowerCase();
    const format = extension === 'm4a' ? 'mp4' : extension || 'mp3';
    const sound = new Howl({
      src: [audioSrc],
      format: isBlob ? ['mp3', 'wav', 'ogg', 'm4a', 'mp4', 'aac', 'webm'] : [format, 'mp4', 'm4a', 'aac'],
      loop: true,
      volume: 0,
      html5: false,
      preload: true,
      onload: () => {
        setIsLoaded(true);
        setHasError(false);
        if (wantedPlayRef.current && !sound.playing()) {
          sound.play();
          sound.fade(0, TARGET_VOLUME, 1800);
        }
      },
      onplay: () => {
        setIsPlaying(true);
      },
      onpause: () => {
        setIsPlaying(false);
      },
      onstop: () => {
        setIsPlaying(false);
      },
      onloaderror: () => {
        setIsLoaded(false);
        setIsPlaying(false);
        setHasError(true);
      },
      onplayerror: () => {
        setIsPlaying(false);
        if (wantedPlayRef.current) {
          sound.once('unlock', () => {
            if (wantedPlayRef.current && !sound.playing()) {
              sound.play();
            }
          });
        }
      },
    });

    howlRef.current = sound;

    return () => {
      sound.unload();
      howlRef.current = null;
    };
  }, [audioSrc]);

  const play = useCallback(() => {
    setHasUserInteracted(true);
    wantedPlayRef.current = true;
    const sound = howlRef.current;
    if (!sound) return;

    if (!sound.playing()) {
      sound.volume(0);
      sound.play();
      sound.fade(0, isMuted ? 0 : TARGET_VOLUME, 1800);
    }
  }, [isMuted]);

  const pause = useCallback(() => {
    wantedPlayRef.current = false;
    const sound = howlRef.current;
    if (!sound || !sound.playing()) return;

    const currentVol = sound.volume();
    sound.fade(currentVol, 0, 500);
    window.setTimeout(() => {
      if (!wantedPlayRef.current && howlRef.current === sound) {
        sound.pause();
      }
    }, 520);
  }, []);

  const fadeOut = useCallback(() => {
    const sound = howlRef.current;
    if (!sound || !sound.playing()) return;
    sound.fade(sound.volume(), 0, 1200);
  }, []);

  const togglePlay = useCallback(() => {
    if (isPlaying) {
      pause();
    } else {
      play();
    }
  }, [isPlaying, pause, play]);

  const toggleMute = useCallback(() => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    const sound = howlRef.current;
    if (sound) {
      sound.mute(nextMuted);
      if (!nextMuted && sound.playing() && sound.volume() === 0) {
        sound.fade(0, TARGET_VOLUME, 450);
      }
    }
  }, [isMuted]);

  return {
    isPlaying,
    isMuted,
    isLoaded,
    hasError,
    hasUserInteracted,
    play,
    pause,
    togglePlay,
    toggleMute,
    fadeOut,
  };
}
