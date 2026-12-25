import React from 'react';
import { motion } from 'framer-motion';
import { useScrollAnimation } from '../../../hooks/useScrollAnimation';
import useSection from '../../../content/pageText/useSection';
import WORDS from '../../../content/pageText/impact';

const ImpactCommunitySection = ({ preview }) => {
  const t = useSection(WORDS, 'community', preview);
  const titleAnimation = useScrollAnimation({ type: 'slideUp', delay: 0 });
  const contentAnimation = useScrollAnimation({ type: 'slideUp', delay: 0.1 });

  if (t.hidden) return null;

  return (
    <section className="py-12 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl">
          <motion.h2
            ref={titleAnimation.ref}
            initial={titleAnimation.initial}
            animate={titleAnimation.animate}
            variants={titleAnimation.variants}
            transition={titleAnimation.transition}
            className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-black mb-6"
          >
            {t.title}
          </motion.h2>
          <motion.p
            ref={contentAnimation.ref}
            initial={contentAnimation.initial}
            animate={contentAnimation.animate}
            variants={contentAnimation.variants}
            transition={contentAnimation.transition}
            className="text-lg text-gray-700 leading-relaxed"
          >
            {t.text}
          </motion.p>
        </div>
      </div>
    </section>
  );
};

export default ImpactCommunitySection;
