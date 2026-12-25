import React from 'react';
import PageLink from '../../common/PageLink';
import { motion } from 'framer-motion';
import { BookOpen, Award, Rocket, Briefcase, Users, ChevronRight, Check } from 'lucide-react';
import { useScrollAnimation } from '../../../hooks/useScrollAnimation.js';
import HrContactSection from '../../common/HrContactSection.jsx'
import NewsletterHero from '../home/NewsletterHero.jsx';
import useSEO from '../../../hooks/useSEO';
import useSection from '../../../content/pageText/useSection';
import WORDS from '../../../content/pageText/programs';

const ProgramsPage = ({ preview }) => {
  const t = useSection(WORDS, 'all', preview);
  useSEO({
    title: 'All Training Programs',
    description: 'Browse all training categories at Zyra Tech Hub - Basic, Intermediate, Advanced, Internship, and Matured programs for every skill level.',
    url: '/training/programs'
  });

  const titleAnimation = useScrollAnimation({ type: 'slideUp', delay: 0 });
  const _motion = motion;

  const programCategories = [
    {
      id: 'basic',
      icon: BookOpen,
      link: '/training/programs/basic',
      color: 'bg-blue-500'
    },
    {
      id: 'intermediate',
      icon: Award,
      link: '/training/programs/intermediate',
      color: 'bg-green-500'
    },
    {
      id: 'advanced',
      icon: Rocket,
      link: '/training/programs/advanced',
      color: 'bg-purple-500'
    },
    {
      id: 'internship',
      icon: Briefcase,
      link: '/training/programs/internship',
      color: 'bg-[#5c3a21]'
    },
    {
      id: 'matured',
      icon: Users,
      link: '/training/programs/matured',
      color: 'bg-indigo-500'
    }
  ].map((group, i) => ({ ...group, title: t.groups[i].title, description: t.groups[i].text }));

  return (
    <div className="min-h-screen bg-white">

      {/* Hero Section */}
      <section className="relative text-white overflow-hidden">
        <div className="absolute inset-0">
          <img 
            decoding="async"
            src={t.imageUrl}
            alt="Training programs banner"
            className="h-full w-full object-cover object-center brightness-110"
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
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0 }}
              style={{ textShadow: '2px 2px 8px rgba(0,0,0,0.5)' }}
              className="text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-bold leading-tight mb-4 tracking-tight text-white"
            >
              {t.title}
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              style={{ textShadow: '1px 1px 4px rgba(0,0,0,0.5)' }}
              className="text-base md:text-lg lg:text-xl font-normal text-gray-200 mb-8 leading-relaxed max-w-2xl"
            >
              {t.text}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="flex flex-col sm:flex-row gap-4 md:gap-6"
            >
              <a
                href="#program-categories"
                className="bg-[#004fa2] hover:bg-[#003b7a] text-white px-8 py-3.5 rounded text-base md:text-lg font-medium transition-all duration-300 transform hover:-translate-y-1 inline-flex items-center justify-center shadow-lg gap-2"
              >
                <span>{t.buttonText}</span>
                <ChevronRight className="w-5 h-5" />
              </a>

              <PageLink
                to={t.button2Path}
                className="bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/30 text-white px-8 py-3.5 rounded text-base md:text-lg font-medium transition-all duration-300 transform hover:-translate-y-1 inline-flex items-center justify-center gap-2"
              >
                <span>{t.button2Text}</span>
                <ChevronRight className="w-5 h-5" />
              </PageLink>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Section Header - White Background */}
      <section className="py-12 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            ref={titleAnimation.ref}
            initial={titleAnimation.initial}
            animate={titleAnimation.animate}
            variants={titleAnimation.variants}
            transition={titleAnimation.transition}
            className="text-center mb-10 sm:mb-16"
          >
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-gray-900 mb-3 sm:mb-4">
              {t.exploreTitle}
            </h2>
            <p className="text-base sm:text-lg text-gray-600 max-w-3xl mx-auto">
              {t.exploreText}
            </p>
          </motion.div>

          <div className="pt-4 sm:pt-6 grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16 items-start">
            <div className="flex flex-col justify-center">
              <h3 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 mb-6 sm:mb-8">{t.chooseTitle}</h3>

              <div className="space-y-4 sm:space-y-6">
                {t.choose.map((item, i) => (
                  <div key={i} className="flex items-start gap-4">
                    <div className="mt-1 flex-shrink-0">
                      <Check className="w-5 h-5 text-[#5c3a21]" />
                    </div>
                    <div>
                      <div className="font-bold text-slate-900">{item.title}</div>
                      <p className="text-slate-600 leading-relaxed">{item.text}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-gray-900 mb-6 sm:mb-8">{t.nextTitle}</h3>
              <ol className="relative border-l-4 border-[#004fa2] pl-6 sm:pl-8 space-y-6 sm:space-y-8">
                {t.steps.map((step, i) => (
                  <li key={i} className="relative ml-2">
                    <div className="absolute -left-5 top-1.5 w-6 h-6 rounded-full bg-[#004fa2] flex items-center justify-center text-white font-bold text-base shadow-md">
                      {i + 1}
                    </div>
                    <div className="ml-4">
                      <div className="font-bold text-lg text-[#004fa2] mb-1">{step.title}</div>
                      <div className="text-gray-700 text-base">{step.text}</div>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </section>

      {/* Program Categories - Brand Background */}
      <section id="program-categories" className="py-10 sm:py-16 bg-gradient-to-br from-[#004fa2] to-[#2A2D7C]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">

          {/* Mobile Layout - Compact horizontal cards */}
          <div className="sm:hidden space-y-3">
            {programCategories.map((category, index) => {
              const IconComponent = category.icon;

              return (
                <motion.div
                  key={category.id}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: index * 0.05 }}
                >
                  <PageLink
                    to={category.link}
                    className="flex items-center gap-3 bg-white rounded-lg p-3 hover:shadow-lg transition-all duration-300 group"
                  >
                    {/* Icon */}
                    <div className={`w-10 h-10 ${category.color} rounded-lg flex items-center justify-center flex-shrink-0`}>
                      <IconComponent size={20} className="text-white" />
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <h3 className="text-sm font-bold text-gray-900 truncate">{category.title}</h3>
                      <p className="text-xs text-gray-500">View programmes</p>
                    </div>

                    {/* Arrow */}
                    <ChevronRight size={18} className="text-[#004fa2] flex-shrink-0 group-hover:translate-x-1 transition-transform" />
                  </PageLink>
                </motion.div>
              );
            })}
          </div>

          {/* Tablet/Desktop Layout - Original 3-2 grid */}
          <div className="hidden sm:block">
            {/* Program Categories Grid - 3-2 Balanced Stack Layout */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
              {programCategories.slice(0, 3).map((category, index) => {
                const IconComponent = category.icon;

                return (
                  <motion.div
                    key={category.id}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: index * 0.1 }}
                    className="bg-white rounded-xl p-6 hover:shadow-xl transition-all duration-300 text-center border border-white/20 relative"
                  >
                    {/* Icon - Right Corner */}
                    <div className="absolute top-4 right-4">
                      <div className={`w-12 h-12 ${category.color} rounded-full flex items-center justify-center`}>
                        <IconComponent size={24} className="text-white" />
                      </div>
                    </div>

                    {/* Title */}
                    <h3 className="text-xl font-bold text-gray-900 mb-6 pr-16">{category.title}</h3>

                    <p className="text-sm text-gray-600 mb-10 leading-relaxed">
                      {category.description}
                    </p>

                    {/* Button */}
                    <PageLink
                      to={category.link}
                      className="inline-flex items-center gap-2 bg-[#004fa2] hover:bg-[#2A2D7C] text-white px-6 py-2 rounded-lg font-medium transition-all duration-300 hover:shadow-lg text-sm"
                    >
                      Explore Programme
                      <ChevronRight size={16} />
                    </PageLink>
                  </motion.div>
                );
              })}
            </div>

            {/* Bottom Row - 2 Programs (Centered) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-2xl mx-auto">
              {programCategories.slice(3, 5).map((category, index) => {
                const IconComponent = category.icon;

                return (
                  <motion.div
                    key={category.id}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: (index + 3) * 0.1 }}
                    className="bg-white rounded-xl p-6 hover:shadow-xl transition-all duration-300 text-center border border-white/20 relative"
                  >
                    {/* Icon - Right Corner */}
                    <div className="absolute top-4 right-4">
                      <div className={`w-12 h-12 ${category.color} rounded-full flex items-center justify-center`}>
                        <IconComponent size={24} className="text-white" />
                      </div>
                    </div>

                    {/* Title */}
                    <h3 className="text-xl font-bold text-gray-900 mb-6 pr-16">{category.title}</h3>

                    <p className="text-sm text-gray-600 mb-10 leading-relaxed">
                      {category.description}
                    </p>

                    {/* Button */}
                    <PageLink
                      to={category.link}
                      className="inline-flex items-center gap-2 bg-[#004fa2] hover:bg-[#2A2D7C] text-white px-6 py-2 rounded-lg font-medium transition-all duration-300 hover:shadow-lg text-sm"
                    >
                      Explore Programme
                      <ChevronRight size={16} />
                    </PageLink>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <HrContactSection />

      <NewsletterHero />
    </div>
  );
};

export default ProgramsPage;

