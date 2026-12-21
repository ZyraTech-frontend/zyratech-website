import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';

const FALLBACK = '/images/image1.webp';

/** Article card for the public blog grid and "Keep reading" (C-079). */
const BlogCard = ({ article, headingLevel = 3 }) => {
  const H = `h${headingLevel}`;
  return (
    <Link
      to={`/blog/${article.slug}`}
      className="group flex h-full flex-col rounded-3xl bg-white p-3 shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-gray-100 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_16px_40px_rgba(0,79,162,0.10)] outline-none focus-visible:ring-2 focus-visible:ring-[#004fa2]"
    >
      <div className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-gray-100">
        <img
          decoding="async"
          loading="lazy"
          src={article.image || FALLBACK}
          alt=""
          onError={(e) => { e.currentTarget.src = FALLBACK; }}
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
        />
        {article.category && (
          <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-[#004fa2] shadow-sm">
            {article.category}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col px-3 pb-3 pt-5">
        <p className="text-xs font-medium text-gray-500">
          {[article.date, article.readingTime].filter(Boolean).join(' · ')}
        </p>
        <H className="mt-2 text-lg font-bold leading-snug text-gray-900 line-clamp-2 transition-colors group-hover:text-[#004fa2]">
          {article.title}
        </H>
        {article.excerpt && <p className="mt-2 text-[15px] leading-relaxed text-gray-600 line-clamp-2">{article.excerpt}</p>}

        <div className="mt-auto flex items-center gap-3 pt-5">
          <img
            decoding="async"
            loading="lazy"
            src={article.authorAvatar || FALLBACK}
            alt=""
            onError={(e) => { e.currentTarget.src = FALLBACK; }}
            className="h-8 w-8 rounded-full object-cover ring-2 ring-white"
          />
          <span className="flex-1 truncate text-sm font-medium text-gray-700">{article.authorName}</span>
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-100 text-gray-700 transition-colors group-hover:bg-[#004fa2] group-hover:text-white" aria-hidden="true">
            <ArrowUpRight size={17} />
          </span>
        </div>
      </div>
    </Link>
  );
};

export default BlogCard;
