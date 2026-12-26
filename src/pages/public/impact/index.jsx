import React from 'react';
import NewsletterHero from '../../../components/pages/home/NewsletterHero';
import ImpactHeroSection from '../../../components/pages/impact/ImpactHeroSection';
import ImpactStats from '../../../components/pages/home/ImpactStats';
import ImpactCommunitySection from '../../../components/pages/impact/ImpactCommunitySection';
import ImpactValuesSection from '../../../components/pages/impact/ImpactValuesSection';
import ImpactLivingSection from '../../../components/pages/impact/ImpactLivingSection';
import ImpactPeopleHighlightsSection from '../../../components/pages/impact/ImpactPeopleHighlightsSection';

import ParallaxDivider from '../../../components/common/ParallaxDivider.jsx';
import impactService from '../../../services/impactService';
import { usePublicPage } from '../../../hooks/usePageCache';
import useSEO from '../../../hooks/useSEO';

import { DelayedSkeleton, ErrorState, SkeletonCards } from '../../../components/states';
const ImpactPage = () => {
  useSEO({
    url: '/impact',
    keywords: 'social impact Ghana, tech education impact, community development, digital empowerment, Zyra Tech Hub impact'
  });

  // Published stories from the Impact tables (Q-001); the figures on this page share the same answer
  const { data, loading, error: loadError, reload } = usePublicPage('impact', () => impactService.getPublicImpact());
  const stories = data?.stories || [];

  // Map stories to the format expected by ImpactPeopleHighlightsSection
  const highlights = stories.map(s => ({
    name: s.personName || s.title,
    role: s.personRole || '',
    organization: '',
    location: s.title,
    image: s.imageUrl || '',
    quote: s.description
  }));

  if (loading) {
      return (
          <div className="max-w-7xl mx-auto px-4 py-10">
              <DelayedSkeleton><SkeletonCards /></DelayedSkeleton>
          </div>
      );
  }

  if (loadError) {
      return (
          <div className="max-w-7xl mx-auto px-4 py-10">
              <ErrorState error={loadError} onRetry={reload} />
          </div>
      );
  }

  return (
    <div className="min-h-screen bg-white">
      <ImpactHeroSection />

      {/* Impact figures from Admin -> Impact (DIDY 2026-12-14: Impact page only) */}
      <ImpactStats />



      <ImpactCommunitySection />

      <ParallaxDivider heightClassName="h-48 sm:h-56 md:h-64" imageUrl="/images/parallax2.webp" overlayClassName="bg-black/50" />

      <ImpactValuesSection />

      <ParallaxDivider heightClassName="h-48 sm:h-56 md:h-64" imageUrl="/images/parallax3.webp" overlayClassName="bg-black/50" />

      {/* Dynamic Highlights from Stories */}
      {highlights.length > 0 && <ImpactPeopleHighlightsSection people={highlights} />}

      <ParallaxDivider heightClassName="h-48 sm:h-56 md:h-64" imageUrl="/images/parallax4.webp" overlayClassName="bg-black/50" />

      <ImpactLivingSection />

      <ParallaxDivider heightClassName="h-48 sm:h-56 md:h-64" imageUrl="/images/parallax5.webp" overlayClassName="bg-black/50" />

      <NewsletterHero />
    </div>
  );
};

export default ImpactPage;
