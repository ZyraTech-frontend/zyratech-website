import React, { useEffect, useState } from 'react';
import AboutHero from '../../../components/pages/about/AboutHero';
import OurMission from '../../../components/pages/about/OurMission';
import WhyGhana from '../../../components/pages/about/WhyGhana';
import Milestones from '../../../components/pages/about/Milestones';
import SplitTestimonial from '../../../components/pages/about/SplitTestimonial';
import ImpactCTA from '../../../components/pages/about/ImpactCTA';
import Timeline from '../../../components/pages/about/Timeline';
import NewsletterHero from '../../../components/pages/home/NewsletterHero';
import ParallaxDivider from '../../../components/common/ParallaxDivider.jsx';
import HrContactSection from '../../../components/common/HrContactSection.jsx';
import useSEO from '../../../hooks/useSEO';
import contentService from '../../../services/contentService';
import { mergeAbout, readSavedAbout, rememberAbout } from '../../../utils/aboutPage';

// In page order; the divider picture under a section goes away with it
const SECTIONS = [
  ['mission', OurMission, '/images/parallax1.webp'],
  ['why', WhyGhana, '/images/parallax9.webp'],
  ['milestones', Milestones, '/images/parallax3.webp'],
  ['story', SplitTestimonial, '/images/parallax8.webp', 'bg-top'],
  ['banner', ImpactCTA, '/images/parallax7.webp', 'bg-top'],
  ['timeline', Timeline, '/images/parallax10.webp', 'bg-top'],
];

const AboutPage = () => {
  // Text from the last visit or the built-in page shows at once; the saved page (C-113) replaces it when it arrives
  const [about, setAbout] = useState(() => mergeAbout(readSavedAbout()));
  useEffect(() => {
    let here = true;
    contentService.getAbout()
      .then((saved) => { rememberAbout(saved); if (here) setAbout(mergeAbout(saved)); })
      .catch(() => { /* the page already shows its text */ });
    return () => { here = false; };
  }, []);

  useSEO({
    title: 'About Us',
    description: 'Learn about Zyra Tech Hub\'s mission to empower Ghana through technology education, digital skills training, and community development in Koforidua.',
    url: '/about',
    keywords: 'about Zyra Tech, Ghana tech education, digital empowerment Ghana, Koforidua technology center'
  });

  return (
    <div>
      <AboutHero data={about.hero} />
      {SECTIONS.filter(([name]) => !about[name].hidden).map(([name, Section, divider, position]) => (
        <React.Fragment key={name}>
          <Section data={about[name]} />
          <ParallaxDivider heightClassName="h-24 sm:h-32 md:h-40" imageUrl={divider} bgPosition={position} />
        </React.Fragment>
      ))}
      <HrContactSection />

      <NewsletterHero />
    </div>
  );
};

export default AboutPage;

