import React from 'react';
import PageLink from '../../../../components/common/PageLink';
import useSection from '../../../../content/pageText/useSection';
import WORDS from '../../../../content/pageText/services';

const WhyPartnersChooseUsSection = ({ preview }) => {
  const t = useSection(WORDS, 'why', preview);
  if (t.hidden) return null;

  return (
    <section className="bg-[#004fa2] py-16 sm:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        <div className="lg:col-span-2 self-start">
          <h3 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-6 text-white">
            {t.title} <span className="whitespace-nowrap">{t.title2}</span>
          </h3>
          <p className="text-lg text-blue-100/90 mb-8 leading-relaxed">
            {t.text}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {t.items.map((item, i) => (
              <div key={i} className="p-5 bg-white border border-gray-200/70 rounded-2xl shadow-sm hover:shadow-md transition-shadow">
                <h4 className="text-lg font-semibold mb-2 text-gray-900">{item.title}</h4>
                <p className="text-sm sm:text-base text-gray-600 leading-relaxed">{item.text}</p>
              </div>
            ))}
          </div>
        </div>

        <aside className="bg-white border border-gray-200/70 rounded-2xl p-6 shadow-sm mt-20">
          <h4 className="text-lg font-semibold mb-3 text-gray-900">{t.offerTitle}</h4>
          <ul className="space-y-3 text-sm sm:text-base text-gray-700 leading-relaxed">
            {t.offers.map((item, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="mt-2 h-1.5 w-1.5 rounded-full bg-[#004fa2] flex-shrink-0" />
                <span>
                  <span className="font-semibold text-gray-900">{item.title}</span> — {item.text}
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-6">
            <PageLink
              to={t.buttonPath}
              className="block text-center cta-ghost px-4 py-3 font-semibold text-base sm:text-lg"
            >
              {t.buttonText}
            </PageLink>
          </div>
        </aside>
      </div>
    </section>
  );
};

export default WhyPartnersChooseUsSection;
