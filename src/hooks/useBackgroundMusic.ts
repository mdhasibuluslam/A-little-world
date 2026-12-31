import { useCallback, useEffect, useRef, useState } from 'react';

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
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fadeIntervalRef = useRef<number | null>(null);
  const playGenerationRef = useRef(0);
  const wantedPlayRef = useRef(false);
  const isMutedRef = useRef(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [hasUserInteracted, setHasUserInteracted] = useState(false);

  const stopFade = useCallback(() => {
    if (fadeIntervalRef.current !== null) {
      window.clearInterval(fadeIntervalRef.current);
      fadeIntervalRef.current = null;
    }
  }, []);

  const fadeVolume = useCallback((audio: HTMLAudioElement, targetVolume: number, duration: number) => {
    stopFade();
    const startVolume = audio.volume;
    const startTime = performance.now();

    fadeIntervalRef.current = window.setInterval(() => {
      if (audioRef.current !== audio) {
        stopFade();
        return;
      }

      const progress = Math.min((performance.now() - startTime) / duration, 1);
      audio.volume = startVolume + (targetVolume - startVolume) * progress;

      if (progress === 1) {
        stopFade();
      }
    }, 50);
  }, [stopFade]);

  useEffect(() => {
    stopFade();
    setIsLoaded(false);
    setHasError(false);
    setIsPlaying(false);

    if (!audioSrc) {
      audioRef.current = null;
      setHasError(true);
      return;
    }

    const audio = new Audio();
    audio.preload = 'auto';
    audio.loop = true;
    audio.volume = 0;
    audio.muted = isMutedRef.current;
    audio.src = audioSrc;
    audioRef.current = audio;

    const handleCanPlay = () => {
      setIsLoaded(true);
      setHasError(false);
    };
    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);
    const handleError = () => {
      setIsLoaded(false);
      setIsPlaying(false);
      setHasError(true);
      console.error('Unable to load background music.', audio.error);
    };

    audio.addEventListener('canplay', handleCanPlay);
    audio.addEventListener('play', handlePlay);
    audio.addEventListener('pause', handlePause);
    audio.addEventListener('error', handleError);
    audio.load();

    return () => {
      stopFade();
      audio.pause();
      audio.removeEventListener('canplay', handleCanPlay);
      audio.removeEventListener('play', handlePlay);
      audio.removeEventListener('pause', handlePause);
      audio.removeEventListener('error', handleError);
      audio.removeAttribute('src');
      audio.load();
      if (audioRef.current === audio) {
        audioRef.current = null;
      }
    };
  }, [audioSrc, stopFade]);

  const play = useCallback(() => {
    setHasUserInteracted(true);
    wantedPlayRef.current = true;
    const audio = audioRef.current;
    if (!audio || !audio.paused) return;

    const playGeneration = ++playGenerationRef.current;
    audio.volume = 0;
    void audio.play().then(() => {
      if (
        playGenerationRef.current === playGeneration
        && wantedPlayRef.current
        && audioRef.current === audio
      ) {
        fadeVolume(audio, isMutedRef.current ? 0 : TARGET_VOLUME, 1800);
      }
    }).catch((error: unknown) => {
      if (
        playGenerationRef.current === playGeneration
        && wantedPlayRef.current
        && audioRef.current === audio
      ) {
        setIsPlaying(false);
        console.error('Unable to start background music.', error);
      }
    });
  }, [fadeVolume]);

  const pause = useCallback(() => {
    wantedPlayRef.current = false;
    playGenerationRef.current += 1;
    const audio = audioRef.current;
    if (!audio || audio.paused) return;

    fadeVolume(audio, 0, 500);
    window.setTimeout(() => {
      if (!wantedPlayRef.current && audioRef.current === audio) {
        audio.pause();
      }
    }, 520);
  }, [fadeVolume]);

  const fadeOut = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || audio.paused) return;
    fadeVolume(audio, 0, 1200);
  }, [fadeVolume]);

  const togglePlay = useCallback(() => {
    if (isPlaying) {
      pause();
    } else {
      play();
    }
  }, [isPlaying, pause, play]);

  const toggleMute = useCallback(() => {
    const nextMuted = !isMuted;
    isMutedRef.current = nextMuted;
    setIsMuted(nextMuted);
    const audio = audioRef.current;
    if (audio) {
      audio.muted = nextMuted;
      if (!nextMuted && !audio.paused && audio.volume === 0) {
        fadeVolume(audio, TARGET_VOLUME, 450);
      }
    }
  }, [fadeVolume, isMuted]);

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
