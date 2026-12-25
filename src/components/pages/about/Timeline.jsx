import React from 'react';
import { Users, Building, MapPin, Globe, Handshake, TrendingUp } from 'lucide-react';

// One picture per year, repeated if there are more
const ICONS = [Users, Building, TrendingUp, MapPin, Handshake, Globe];
const COLUMNS = { 1: '', 2: 'md:grid-cols-2', 4: 'md:grid-cols-2 lg:grid-cols-4' };

const Timeline = ({ data }) => {
  const count = data.items.length;
  const dot = (i) => (count === 1 ? 600 : 50 + (1100 / (count - 1)) * i);

  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#004fa2] mb-10">{data.title}</h2>

        <div className={`grid grid-cols-1 ${COLUMNS[count] ?? 'md:grid-cols-3'} gap-6`}>
          {data.items.map((item, idx) => {
            const Icon = ICONS[idx % ICONS.length];
            return (
              <div key={idx} className="relative p-6 bg-white rounded-xl border border-gray-100 hover:shadow-lg transition">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-full bg-[#eaf6ff] flex items-center justify-center">
                    <Icon className="w-5 h-5 text-[#60a5fa]" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <div className="text-lg font-bold text-[#004fa2]">{item.year}</div>
                    </div>
                    <div className="mt-2">
                      <div className="text-sm font-semibold text-gray-700">{item.title}</div>
                      <div className="mt-2 text-sm text-gray-600">{item.text}</div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-8">
          <svg className="w-full h-12" viewBox="0 0 1200 60" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M50 30 L1150 30" stroke="#dbeafe" strokeWidth="6" strokeLinecap="round" />
            {data.items.map((_, i) => {
              const x = dot(i);
              return <circle key={i} cx={x} cy={30} r={6} fill="#ff6a00" />;
            })}
            {/* small connecting traces to look 'circuit-like' */}
            {data.items.map((_, i) => {
              const x = dot(i);
              return <rect key={`r-${i}`} x={x - 2} y={20} width={4} height={6} fill="#ff6a00" opacity="0.6" />;
            })}
          </svg>
        </div>
      </div>
    </section>
  );
};

export default Timeline;
