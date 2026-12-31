import { useCallback, useEffect, useState } from 'react';
import { ASSET_PATHS } from './config/personalization';
import { useBackgroundMusic } from './hooks/useBackgroundMusic';
import { WelcomeScreen } from './components/WelcomeScreen';
import { MusicController } from './components/MusicController';
import { HeroSection } from './sections/HeroSection';
import { EyeAnimationSection } from './sections/EyeAnimationSection';
import { MemoriesGallery } from './sections/MemoriesGallery';
import { NewYearSurpriseSection } from './sections/NewYearSurpriseSection';
import { ConstellationSection } from './sections/ConstellationSection';
import { TimelineSection } from './sections/TimelineSection';
import { LoveLetterSection } from './sections/LoveLetterSection';
import { HeartbeatSection } from './sections/HeartbeatSection';
import { GiftSection } from './sections/GiftSection';
import { CelebrationSection } from './sections/CelebrationSection';
import { GalaxyAnimationSection } from './sections/GalaxyAnimationSection';

function RomanticExperience() {
  const music = useBackgroundMusic(ASSET_PATHS.backgroundMusic);

  const [hasEntered, setHasEntered] = useState(false);
  const [showWelcome, setShowWelcome] = useState(true);

  // Lock body scroll while welcome screen covers the viewport
  useEffect(() => {
    if (showWelcome) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [showWelcome]);

  const handleEnterStart = useCallback(() => {
    setHasEntered(true);
    music.play();
  }, [music]);

  const handleEnterComplete = useCallback(() => {
    setShowWelcome(false);
  }, []);

  return (
    <div className="relative min-h-screen bg-[#080B1A] text-[#FFF5F0]">
      {/* Screen 01: Cinematic Welcome (separate from Hero, never auto-skips) */}
      {showWelcome && (
        <WelcomeScreen
          onEnterStart={handleEnterStart}
          onEnterComplete={handleEnterComplete}
        />
      )}

      {/* Main 9-stage scrollable cinematic journey */}
      <main
        className={`relative transition-opacity duration-700 ${
          hasEntered ? 'opacity-100' : 'opacity-0'
        }`}
        aria-hidden={showWelcome}
      >
        {/* Screen 02: Full-Screen Video Hero */}
        <HeroSection hasEntered={hasEntered} />

        {/* Section 03: The Eyes */}
        <EyeAnimationSection />

        {/* Section 04: Our Little Memories */}
        <MemoriesGallery />

        {/* Section 05: Interactive New Year Surprise */}
        <NewYearSurpriseSection />

        {/* Section 06: Our Constellation */}
        <ConstellationSection />

        {/* Section 06: Our Timeline */}
        <TimelineSection />

        {/* Section 07: A Letter For You */}
        <LoveLetterSection />

        {/* Section 08: Heartbeat Surprise */}
        <HeartbeatSection />

        {/* Section 09: 3D Galaxy Animation */}
        <GalaxyAnimationSection />

        {/* Section 10: A Special Gift */}
        <GiftSection />

        {/* Screen 11: Forever — New Year 2027 Celebration */}
        <CelebrationSection />
      </main>

      {/* Persistent floating Howler.js background music controller */}
      <MusicController music={music} visible={!showWelcome} />

    </div>
  );
}

export default function App() {
  return <RomanticExperience />;
}
