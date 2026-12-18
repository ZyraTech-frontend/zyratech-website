import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';

const FALLBACK = '/images/image1.webp';

/** "Latest writings" card on the article page (C-079b, after Untitled UI's blog post on Dribbble). */
const ArticleCard = ({ article }) => (
  <article className="group flex flex-col">
    <Link to={`/blog/${article.slug}`} tabIndex={-1} aria-hidden="true" className="block overflow-hidden rounded-2xl bg-gray-100">
      <img
        decoding="async"
        loading="lazy"
        src={article.image || FALLBACK}
        alt=""
        onError={(e) => { e.currentTarget.src = FALLBACK; }}
        className="aspect-[16/10] w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
      />
    </Link>
    <p className="mt-5 text-sm font-semibold text-[#004fa2]">{article.category}</p>
    <h3 className="mt-2 text-xl font-semibold text-gray-900">
      <Link to={`/blog/${article.slug}`} className="flex items-start justify-between gap-4 outline-none hover:text-[#004fa2] focus-visible:text-[#004fa2] focus-visible:underline">
        <span className="line-clamp-2">{article.title}</span>
        <ArrowUpRight size={22} className="mt-0.5 shrink-0 text-gray-400 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#004fa2]" aria-hidden="true" />
      </Link>
    </h3>
    {article.excerpt && <p className="mt-2 text-base leading-6 text-gray-600 line-clamp-2">{article.excerpt}</p>}
    <div className="mt-6 flex items-center gap-3">
      <img decoding="async" loading="lazy" src={article.authorAvatar || FALLBACK} alt="" onError={(e) => { e.currentTarget.src = FALLBACK; }} className="h-10 w-10 rounded-full object-cover" />
      <div className="text-sm">
        <p className="font-semibold text-gray-900">{article.authorName}</p>
        <p className="text-gray-600">{article.date}</p>
      </div>
    </div>
  </article>
);

export default ArticleCard;
