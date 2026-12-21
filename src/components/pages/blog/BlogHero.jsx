import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Search } from 'lucide-react';

/** Public blog header with the search box (C-079). */
const BlogHero = ({ search, onSearch, total }) => {
  const reduce = useReducedMotion();
  return (
    <section className="relative overflow-hidden text-white">
      <div className="absolute inset-0">
        <img
          decoding="async"
          src="/images/download.jpg"
          alt=""
          className="h-full w-full object-cover"
          loading="eager"
          fetchPriority="high"
          style={{ objectPosition: 'right 25%' }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#00244a]/95 via-[#00244a]/70 to-[#00244a]/10" aria-hidden="true" />
      </div>

      <div className="relative mx-auto flex min-h-[440px] max-w-7xl items-center px-6 py-20 md:px-16 lg:px-24">
        <motion.div
          className="w-full max-w-2xl"
          initial={reduce ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduce ? 0 : 0.5 }}
        >
          <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-white/90 backdrop-blur-sm">
            Zyra Tech Hub blog
          </p>
          <h1 className="mt-5 text-4xl font-bold leading-[1.05] tracking-tight md:text-5xl lg:text-6xl">
            Insights & stories from ZyraTech
          </h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-white/80 md:text-lg">
            Explore our journey in tech education, innovation, and community impact through articles, project showcases, and success stories.
          </p>

          <form role="search" onSubmit={(e) => e.preventDefault()} className="mt-8 flex max-w-xl items-center gap-2 rounded-full bg-white p-1.5 pl-5 shadow-xl">
            <Search size={18} className="shrink-0 text-gray-400" aria-hidden="true" />
            <label htmlFor="blog-search" className="sr-only">Search articles</label>
            <input
              id="blog-search"
              type="search"
              value={search}
              onChange={(e) => onSearch(e.target.value)}
              placeholder={total ? `Search ${total} article${total === 1 ? '' : 's'}…` : 'Search articles…'}
              className="min-w-0 flex-1 bg-transparent py-2.5 text-[15px] text-gray-900 placeholder:text-gray-400 outline-none"
            />
            {search && (
              <button type="button" onClick={() => onSearch('')} className="rounded-full px-4 py-2.5 text-sm font-medium text-gray-500 hover:text-gray-900 outline-none focus-visible:ring-2 focus-visible:ring-[#004fa2]/40">
                Clear
              </button>
            )}
          </form>
        </motion.div>
      </div>
    </section>
  );
};

export default BlogHero;
