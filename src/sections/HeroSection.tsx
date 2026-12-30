import { VideoHero } from '../components/VideoHero';

interface HeroSectionProps {
  hasEntered: boolean;
}

export function HeroSection({ hasEntered }: HeroSectionProps) {
  return <VideoHero hasEntered={hasEntered} />;
}
