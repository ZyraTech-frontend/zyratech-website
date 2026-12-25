import React, { useState, useEffect } from 'react';
import NewsletterHero from '../../../components/pages/home/NewsletterHero';
import ImpactHeroSection from '../../../components/pages/impact/ImpactHeroSection';
import ImpactStats from '../../../components/pages/home/ImpactStats';
import ImpactCommunitySection from '../../../components/pages/impact/ImpactCommunitySection';
import ImpactValuesSection from '../../../components/pages/impact/ImpactValuesSection';
import ImpactLivingSection from '../../../components/pages/impact/ImpactLivingSection';
import ImpactPeopleHighlightsSection from '../../../components/pages/impact/ImpactPeopleHighlightsSection';

import ParallaxDivider from '../../../components/common/ParallaxDivider.jsx';
import impactService from '../../../services/impactService';
import useSEO from '../../../hooks/useSEO';

import { DelayedSkeleton, ErrorState, SkeletonCards } from '../../../components/states';
const ImpactPage = () => {
  useSEO({
    title: 'Our Impact',
    description: 'See how Zyra Tech Hub is transforming lives in Ghana through digital skills training, community development, and technology empowerment initiatives.',
    url: '/impact',
    keywords: 'social impact Ghana, tech education impact, community development, digital empowerment, Zyra Tech Hub impact'
  });

  const [stories, setStories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const fetchData = async () => {
      setLoadError(null);
      try {
        // Public endpoint: published stories from the Impact tables (Q-001)
        const { stories: published } = await impactService.getPublicImpact();
        setStories(published);
      } catch (error) {
        setLoadError(error);
        console.error("Failed to fetch impact data:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [reloadKey]);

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
              <ErrorState error={loadError} onRetry={() => { setLoadError(null); setLoading(true); setReloadKey((n) => n + 1); }} />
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
