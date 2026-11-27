import { useEffect } from 'react';
import { LandingNavbar } from '../components/landing/LandingNavbar';
import { LandingHero } from '../components/landing/LandingHero';
import { LandingStatsAndFeatures } from '../components/landing/LandingStatsAndFeatures';
import { LandingProcessAndBenefits } from '../components/landing/LandingProcessAndBenefits';
import { LandingSocialProofAndFaq } from '../components/landing/LandingSocialProofAndFaq';
import { LandingFooter } from '../components/landing/LandingFooter';

/**
 * Public Landing Page (Figma 404:2733) upgraded with Highland Emerald design tokens
 * and tactile micro-interactions, linking directly to /login and /register.
 */
export function LandingPage() {
  useEffect(() => {
    document.title = 'CoffeeFed Care — Quản lý hợp tác xã cà phê thông minh';
  }, []);

  return (
    <div id="top" className="min-h-screen bg-surface text-ink-primary">
      <LandingNavbar />
      <main>
        <LandingHero />
        <LandingStatsAndFeatures />
        <LandingProcessAndBenefits />
        <LandingSocialProofAndFaq />
      </main>
      <LandingFooter />
    </div>
  );
}
