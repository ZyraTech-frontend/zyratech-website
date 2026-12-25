import React, { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import useSection from '../../../content/pageText/useSection';
import WORDS from '../../../content/pageText/contact';

const FAQ = ({ preview }) => {
  const t = useSection(WORDS, 'faq', preview);
  const [openFAQ, setOpenFAQ] = useState(null);

  const faqs = t.items;

  const toggleFAQ = (index) => {
    setOpenFAQ(openFAQ === index ? null : index);
  };

  if (t.hidden) return null;

  return (
    <section className="pt-4 pb-16 bg-white from-gray-50 to-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="mb-8">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-black mb-4">
            {t.title}
          </h2>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, index) => (
            <div
              key={index}
              className="bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden"
            >
              <button
                onClick={() => toggleFAQ(index)}
                className="w-full px-6 py-5 text-left flex items-center justify-between hover:bg-gray-50 transition-colors duration-200 group"
              >
                <h3 className="text-base font-semibold text-gray-900 pr-4 group-hover:text-[#004fa2] transition-colors">
                  {faq.question}
                </h3>
                <div className="flex-shrink-0">
                  {openFAQ === index ? (
                    <ChevronUp className="text-[#004fa2]" size={20} />
                  ) : (
                    <ChevronDown className="text-gray-500 group-hover:text-[#004fa2]" size={20} />
                  )}
                </div>
              </button>
              
              {openFAQ === index && (
                <div className="px-6 pb-5 bg-gray-50">
                  <div className="pt-3">
                    <p className="text-sm text-gray-600 leading-relaxed">
                      {faq.answer}
                    </p>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* See Full FAQ Link */}
        <div className="mt-6">
          <a
            href="/faq"
            className="inline-flex items-center gap-2 text-sm text-gray-900 hover:text-[#004fa2] font-medium transition-colors"
          >
            See Full FAQ Page
          </a>
        </div>

      </div>
    </section>
  );
};

export default FAQ;


