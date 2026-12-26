import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Star } from 'lucide-react';

const FALLBACK = '/images/image1.webp';

/** Big story card that leads the public blog (C-079). */
const FeaturedPost = ({ article }) => {
  if (!article) return null;
  return (
    <Link
      to={`/blog/${article.slug}`}
      className="group relative block overflow-hidden rounded-[32px] bg-gray-900 outline-none focus-visible:ring-4 focus-visible:ring-[#004fa2]/40"
      aria-label={`Featured: ${article.title}`}
    >
      <img fetchPriority="high"
        decoding="async"
        src={article.image || FALLBACK}
        alt=""
        onError={(e) => { e.currentTarget.src = FALLBACK; }}
        className="h-[440px] w-full object-cover opacity-90 transition-transform duration-700 group-hover:scale-[1.03] sm:h-[500px]"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent" aria-hidden="true" />
      <div className="absolute inset-x-0 bottom-0 p-6 sm:p-10 lg:p-12">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#004fa2]">
            <Star size={13} aria-hidden="true" /> Featured
          </span>
          {article.category && <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-medium text-white backdrop-blur-sm">{article.category}</span>}
        </div>
        <h2 className="mt-4 max-w-3xl text-3xl font-bold leading-tight text-white sm:text-4xl lg:text-5xl">{article.title}</h2>
        {article.excerpt && <p className="mt-3 max-w-2xl text-base leading-relaxed text-white/80 line-clamp-2 sm:text-lg">{article.excerpt}</p>}
        <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3 text-sm text-white/80">
          <span className="flex items-center gap-2.5">
            <img loading="lazy" decoding="async" src={article.authorAvatar || FALLBACK} alt="" onError={(e) => { e.currentTarget.src = FALLBACK; }} className="h-9 w-9 rounded-full object-cover ring-2 ring-white/40" />
            <span className="font-medium text-white">{article.authorName}</span>
          </span>
          <span>{[article.date, article.readingTime].filter(Boolean).join(' · ')}</span>
          <span className="ml-auto inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 font-semibold text-gray-900 transition-colors group-hover:bg-[#004fa2] group-hover:text-white">
            Read the article <ArrowRight size={16} aria-hidden="true" />
          </span>
        </div>
      </div>
    </Link>
  );
};

export default FeaturedPost;
