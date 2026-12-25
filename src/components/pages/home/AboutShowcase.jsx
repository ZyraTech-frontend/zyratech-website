import React from 'react';
import PageLink from '../../common/PageLink';
import OptimizedImage from '../../common/OptimizedImage';
import useSection from '../../../content/pageText/useSection';
import WORDS from '../../../content/pageText/home';

const AboutShowcase = ({ preview }) => {
  const t = useSection(WORDS, 'different', preview);
  if (t.hidden) return null;

  return (
    <section className="py-12 sm:py-16 bg-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-12 items-center">
          <div className="order-2 lg:order-1">
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-gray-900 mb-4 sm:mb-6 leading-tight">
              {t.title}
            </h2>

            <div className="space-y-3 sm:space-y-4 text-base sm:text-lg text-gray-700 leading-relaxed mb-6 sm:mb-8">
              <p>
                {t.text}
              </p>

              <p>
                {t.text2}
              </p>
            </div>

            <PageLink
              to={t.buttonPath}
              className="inline-block bg-[#004fa2] hover:bg-[#003d7a] text-white font-semibold px-6 sm:px-8 py-2 sm:py-3 rounded-lg transition-colors duration-300 text-sm sm:text-base"
            >
              {t.buttonText}
            </PageLink>
          </div>

          <div className="relative order-1 lg:order-2">
            <div className="absolute -right-2 sm:-right-4 -top-2 sm:-top-4 w-full h-full bg-[#004fa2] rounded-lg"></div>
            <OptimizedImage
              src={t.imageUrl}
              alt="ZyraTech team member working"
              width={600}
              height={480}
              className="relative w-full h-64 sm:h-80 lg:h-96 object-cover rounded-lg shadow-lg"
              containerClassName="relative w-full rounded-lg"
              onError={(e) => {
                if (e.target) {
                  e.target.src = 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=600&h=400&fit=crop';
                }
              }}
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutShowcase;
