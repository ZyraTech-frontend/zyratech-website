import React from 'react';
import PageLink from '../../common/PageLink';
import { ArrowRight } from 'lucide-react';
import useSection from '../../../content/pageText/useSection';
import WORDS from '../../../content/pageText/partnership';

const PartnershipCTA = ({ preview }) => {
  const t = useSection(WORDS, 'call', preview);
  if (t.hidden) return null;

  return (
    <section className="py-16 bg-[#004fa2]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white mb-6">{t.title}</h2>
        <p className="text-white/90 mb-8">{t.text}</p>
        
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <PageLink
            to={t.buttonPath}
            className="px-8 py-3 bg-white text-[#004fa2] rounded-lg hover:bg-gray-100 transition-colors font-semibold flex items-center justify-center gap-2"
          >
            {t.buttonText} <ArrowRight className="w-5 h-5" />
          </PageLink>
          
        </div>
      </div>
    </section>
  );
};

export default PartnershipCTA;
