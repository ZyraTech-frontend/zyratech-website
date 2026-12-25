import React from 'react';
import useSiteDetails from '../../../hooks/useSiteDetails';
import useSection from '../../../content/pageText/useSection';
import WORDS from '../../../content/pageText/contact';

// The contact form is above, on the same page
const goToForm = () => {
  document.getElementById('contact-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  document.getElementById('fullName')?.focus({ preventScroll: true });
};

const MapSection = ({ preview }) => {
  const t = useSection(WORDS, 'map', preview);
  const site = useSiteDetails();
  if (t.hidden) return null;

  return (
    <section className="pt-4 pb-12 bg-white from-gray-50 to-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-8">
        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-black mb-4">
          {t.title}
        </h2>
        <p className="text-base text-gray-600 max-w-2xl">
          {t.text}
        </p>
      </div>

      <div className="bg-white border-y border-gray-200 shadow-lg overflow-hidden">
        
        {/* Map Container */}
        <div className="relative h-80 md:h-96 bg-gray-100">
          <iframe
            src="https://www.google.com/maps?q=Zyra%20Tech%20Hub%2C%20Koforidua%2C%20Ghana&output=embed"
            width="100%"
            height="100%"
            style={{ border: 0 }}
            allowFullScreen=""
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="w-full h-full"
            title="Zyra Tech Hub Location in Ghana"
          ></iframe>
        </div>

        {/* Location Details Bar */}
        <div className="bg-white p-6">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <h3 className="text-xl font-bold mb-2 text-gray-900">{site.siteName}</h3>
                <p className="text-base text-gray-600">{site.address}</p>
              </div>
              <div className="flex flex-col sm:flex-row gap-3">
                <a 
                  href={t.directionsPath} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="bg-gray-100 hover:bg-gray-200 text-gray-900 px-4 py-2 rounded-lg text-sm font-medium transition-colors text-center"
                >
                  Get Directions
                </a>
                <button type="button" onClick={goToForm} className="bg-[#004fa2] text-white hover:bg-[#003a7a] px-4 py-2 rounded-lg text-sm font-medium transition-colors">
                  {t.visitText}
                </button>
              </div>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
};

export default MapSection;


