import React from 'react';
import PageLink from '../../common/PageLink';
import { motion } from 'framer-motion';
import useSection from '../../../content/pageText/useSection';
import WORDS from '../../../content/pageText/training';

const TrainingHero = ({ preview }) => {
  const t = useSection(WORDS, 'hero', preview);
  return (
    <section className="relative text-white overflow-hidden">
      {/* Background Image with Overlays */}
      <div className="absolute inset-0">
        <img 
          decoding="async"
          src={t.imageUrl}
          alt="Training banner"
          className="h-full w-full object-cover brightness-110"
          loading="eager"
          fetchPriority="high"
          style={{ objectPosition: 'center 55%' }}
        />
        {/* Consistent Gradient from left to dark */}
        <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-transparent"></div>
        <div className="absolute inset-0 bg-black/20"></div>
      </div>

      <div className="relative max-w-7xl mx-auto px-6 md:px-16 lg:px-24 py-24 md:py-32 h-[75vh] min-h-[500px] max-h-[700px] flex items-center justify-start">
        <motion.div 
          className="max-w-5xl w-full"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
        >
          {/* Main Headline */}
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0 }}
            style={{ textShadow: '2px 2px 8px rgba(0,0,0,0.5)' }}
            className="text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-bold leading-tight mb-4 tracking-tight text-white"
          >
            {t.title}<br />{t.title2}
          </motion.h1>

          {/* Pillar (Sub-heading) */}
          <motion.h3
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            style={{ textShadow: '1px 1px 4px rgba(0,0,0,0.5)' }}
            className="text-lg md:text-xl font-bold text-white mb-3"
          >
            {t.subtitle}
          </motion.h3>

          {/* Description */}
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            style={{ textShadow: '1px 1px 4px rgba(0,0,0,0.5)' }}
            className="text-base md:text-lg lg:text-xl font-normal text-gray-200 mb-8 leading-relaxed max-w-2xl"
          >
            {t.text}
          </motion.p>

          {/* CTA Buttons */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex flex-col sm:flex-row gap-4 md:gap-6"
          >
            <PageLink
              to={t.buttonPath}
              className="bg-[#004fa2] hover:bg-[#003b7a] text-white px-8 py-3.5 rounded text-base md:text-lg font-medium transition-all duration-300 transform hover:-translate-y-1 inline-flex items-center justify-center shadow-lg"
            >
              {t.buttonText}
            </PageLink>

            <PageLink
              to={t.button2Path}
              className="bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/30 text-white px-8 py-3.5 rounded text-base md:text-lg font-medium transition-all duration-300 transform hover:-translate-y-1 inline-flex items-center justify-center"
            >
              {t.button2Text}
            </PageLink>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};

export default TrainingHero;
