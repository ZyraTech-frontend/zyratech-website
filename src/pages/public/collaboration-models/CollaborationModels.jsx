import React from 'react';
import NewsletterHero from '../../../components/pages/home/NewsletterHero';
import CollaborationHeroSection from '../../../components/pages/collaboration-models/CollaborationHeroSection';
import CollaborationModelsNavSection from '../../../components/pages/collaboration-models/CollaborationModelsNavSection';
import CollaborationModelSection from '../../../components/pages/collaboration-models/CollaborationModelSection';
import CollaborationTestimonialSection from '../../../components/pages/collaboration-models/CollaborationTestimonialSection';
import CollaborationProcessSection from '../../../components/pages/collaboration-models/CollaborationProcessSection';
import BackToTopButton from '../../../components/common/BackToTopButton';
import ParallaxDivider from '../../../components/common/ParallaxDivider.jsx';
import useSection from '../../../content/pageText/useSection';
import WORDS from '../../../content/pageText/collaboration';
import useSEO from '../../../hooks/useSEO';

const CollaborationModels = () => {
  const models = useSection(WORDS, 'models');
  useSEO({
    title: 'Collaboration Models',
    description: 'Discover Zyra Tech Hub\'s flexible collaboration models — from project-based partnerships to long-term strategic alliances for technology development.',
    url: '/collaboration-models',
    keywords: 'collaboration models, partnership models, tech collaboration Ghana, strategic partnerships, Zyra Tech Hub collaboration'
  });

  return (
    <div className="bg-white">
      {/* Hero */}
      <CollaborationHeroSection />

      <ParallaxDivider heightClassName="h-24 sm:h-32 md:h-40" imageUrl="/images/parallax8.webp" />

      {/* Models */}
      <CollaborationModelsNavSection />
      {models.items.map((model, idx) => (
        <CollaborationModelSection key={idx} id={`model-${idx + 1}`} model={model} button={{ text: models.buttonText, path: models.buttonPath }} reverse={idx % 2 !== 0} />
      ))}

      <ParallaxDivider heightClassName="h-24 sm:h-32 md:h-40" imageUrl="/images/parallax9.webp" />

      {/* Value Proposition + Markets */}
      <CollaborationTestimonialSection />

      <ParallaxDivider heightClassName="h-24 sm:h-32 md:h-40" imageUrl="/images/parallax10.webp" />

      {/* Process / Steps */}
      <CollaborationProcessSection />

      <ParallaxDivider heightClassName="h-24 sm:h-32 md:h-40" imageUrl="/images/parallax1.webp" />

      {/* CTA */}
      <NewsletterHero />

      <BackToTopButton />
    </div>
  );
};

export default CollaborationModels;

