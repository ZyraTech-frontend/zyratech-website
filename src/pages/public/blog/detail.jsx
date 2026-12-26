/**
 * Public article page (C-079b). Layout after "Blog post — Untitled UI" by Jordan Hughes on Dribbble:
 * centred header (published date, title, supporting text, topics), wide cover image, one reading column
 * with "On this page" beside it, author + share row, then "Latest writings".
 * Only real published articles: 404 → "Article not found"; other errors → Try again.
 */
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, ChevronRight, Copy, Facebook, Linkedin, SearchX, Twitter } from 'lucide-react';
import blogService from '../../../services/blogService';
import ArticleCard from '../../../components/pages/blog/ArticleCard';
import NewsletterHero from '../../../components/pages/home/NewsletterHero';
import HrContactSection from '../../../components/common/HrContactSection';
import useSEO from '../../../hooks/useSEO';
import { DelayedSkeleton, ErrorState, SkeletonDetail } from '../../../components/states';
import { articleBlocks, longDate, outline, relatedTo, visibleTags } from '../../../utils/blogView';

const FALLBACK = '/images/image1.webp';
const outlineBtn = 'inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white text-sm font-semibold text-gray-700 shadow-[0_1px_2px_rgba(16,24,40,0.05)] transition-colors hover:bg-gray-50 hover:text-gray-900 outline-none focus-visible:ring-4 focus-visible:ring-[#004fa2]/20';

const Share = ({ url, title }) => {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { /* blocked */ }
  };
  const links = [
    { label: 'Share on X (Twitter)', icon: Twitter, href: `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}` },
    { label: 'Share on Facebook', icon: Facebook, href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}` },
    { label: 'Share on LinkedIn', icon: Linkedin, href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}` },
  ];
  return (
    <div className="flex flex-wrap items-center gap-3">
      <button type="button" onClick={copy} className={`${outlineBtn} h-10 px-4`}>
        {copied ? <Check size={18} className="text-emerald-600" aria-hidden="true" /> : <Copy size={18} aria-hidden="true" />}
        {copied ? 'Copied' : 'Copy link'}
      </button>
      <span className="sr-only" aria-live="polite">{copied ? 'Link copied' : ''}</span>
      {links.map(({ label, icon: Icon, href }) => (
        <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label} title={label} className={`${outlineBtn} h-10 w-10`}>
          <Icon size={18} aria-hidden="true" />
        </a>
      ))}
    </div>
  );
};

/** Renders the article body blocks with the reading-column type scale. */
const Body = ({ blocks }) => (
  <div className="text-lg leading-8 text-gray-600">
    {blocks.map((b, i) => {
      if (b.type === 'heading') {
        return b.level === 2
          ? <h2 key={i} id={b.id} className="mb-4 mt-12 scroll-mt-28 text-[30px] font-semibold leading-[38px] text-gray-900 first:mt-0">{b.text}</h2>
          : <h3 key={i} id={b.id} className="mb-3 mt-8 scroll-mt-28 text-2xl font-semibold text-gray-900">{b.text}</h3>;
      }
      if (b.type === 'list') {
        const L = b.ordered ? 'ol' : 'ul';
        return (
          <L key={i} className={`mb-6 space-y-2 pl-6 ${b.ordered ? 'list-decimal' : 'list-disc'} marker:text-gray-400`}>
            {b.items.map((it, k) => <li key={k} className="pl-1">{it}</li>)}
          </L>
        );
      }
      if (b.type === 'quote') {
        return (
          <blockquote key={i} className="my-10 border-l-2 border-[#004fa2] pl-5">
            <p className="text-2xl font-medium italic leading-8 text-gray-900">“{b.text}”</p>
          </blockquote>
        );
      }
      return <p key={i} className="mb-6 whitespace-pre-line break-words last:mb-0">{b.text}</p>;
    })}
  </div>
);

const BlogDetailPage = () => {
  const { slug } = useParams();

  const [article, setArticle] = useState(null);
  const [state, setState] = useState('loading'); // loading | ready | notfound | error
  const [error, setError] = useState(null);
  const [others, setOthers] = useState([]);
  const [active, setActive] = useState(null);

  const load = useCallback(async () => {
    setState('loading');
    setError(null);
    try {
      const a = await blogService.getPublicArticleBySlug(slug);
      setArticle(a);
      setState(a ? 'ready' : 'notfound');
    } catch (err) {
      if (err?.response?.status === 404) setState('notfound');
      else { setError(err); setState('error'); }
    }
  }, [slug]);

  useEffect(() => { load(); window.scrollTo?.(0, 0); }, [load]);

  useEffect(() => {
    let live = true;
    blogService.getPublicArticles({ limit: 50 })
      .then((res) => { if (live) setOthers(res.data || []); })
      .catch(() => { if (live) setOthers([]); });
    return () => { live = false; };
  }, [slug]);

  const blocks = useMemo(() => articleBlocks(article?.content), [article]);
  const sections = useMemo(() => outline(blocks), [blocks]);
  const related = useMemo(() => relatedTo(article, others, 3), [article, others]);

  // Highlight the section being read in "On this page".
  useEffect(() => {
    if (!sections.length || typeof IntersectionObserver === 'undefined') return undefined;
    const io = new IntersectionObserver((entries) => {
      const hit = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
      if (hit) setActive(hit.target.id);
    }, { rootMargin: '-20% 0px -70% 0px' });
    sections.forEach((s) => { const el = document.getElementById(s.id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, [sections]);

  useSEO({
    title: article?.title || 'Article',
    description: article?.excerpt || 'Read this article from Zyra Tech Hub',
    url: `/blog/${slug}`,
    image: article?.image,
    type: 'article',
    keywords: `${article?.category || 'tech'}, Ghana tech blog, ${article?.authorName || 'ZyraTech'}, student stories Ghana`
  });

  if (state === 'loading') {
    return <div className="mx-auto max-w-5xl px-4 py-12"><DelayedSkeleton><SkeletonDetail /></DelayedSkeleton></div>;
  }
  if (state === 'error') {
    return <div className="mx-auto max-w-5xl px-4 py-12"><ErrorState error={error} onRetry={load} /></div>;
  }
  if (state === 'notfound' || !article) {
    return (
      <section className="bg-white px-4 py-24">
        <div className="mx-auto max-w-lg text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#004fa2]/10 text-[#004fa2]"><SearchX size={26} aria-hidden="true" /></span>
          <p className="mt-6 text-sm font-semibold text-[#004fa2]">404</p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight text-gray-900">Article not found</h1>
          <p className="mt-4 text-lg text-gray-600">It may have been moved or taken down.</p>
          <Link to="/blog" className="mt-8 inline-flex h-12 items-center gap-2 rounded-lg bg-[#004fa2] px-5 text-base font-semibold text-white shadow-[0_1px_2px_rgba(16,24,40,0.05)] hover:bg-[#003f82] outline-none focus-visible:ring-4 focus-visible:ring-[#004fa2]/20">
            <ArrowLeft size={18} aria-hidden="true" /> Back to the blog
          </Link>
        </div>
      </section>
    );
  }

  const topics = [article.category, ...visibleTags(article).filter((t) => t !== article.category)].filter(Boolean);
  const shareUrl = typeof window !== 'undefined' ? window.location.href : `https://zyratechhub.com/blog/${slug}`;
  const hasOutline = sections.length >= 2;

  return (
    <div className="bg-white">
      {/* Header */}
      <header className="mx-auto max-w-7xl px-4 pt-10 sm:px-8 sm:pt-14 lg:pt-16">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm font-medium text-gray-500">
          <Link to="/blog" className="hover:text-gray-900 outline-none focus-visible:underline">Blog</Link>
          {article.category && (<><ChevronRight size={16} className="text-gray-300" aria-hidden="true" /><span className="text-gray-700">{article.category}</span></>)}
        </nav>

        <div className="mx-auto mt-10 max-w-3xl text-center sm:mt-12">
          <p className="text-base font-semibold text-[#004fa2]">
            Published <time dateTime={article.publishedAt || article.createdAt || undefined}>{longDate(article)}</time>
          </p>
          <h1 className="mt-3 text-4xl font-semibold leading-[1.2] tracking-tight text-gray-900 sm:text-5xl sm:leading-[1.2]">{article.title}</h1>
          {article.excerpt && <p className="mt-6 text-lg leading-8 text-gray-600 sm:text-xl">{article.excerpt}</p>}
          {topics.length > 0 && (
            <ul className="mt-8 flex flex-wrap justify-center gap-2" aria-label="Topics">
              {topics.map((t, i) => (
                <li key={t} className={`rounded-full px-2.5 py-0.5 text-sm font-medium ring-1 ring-inset ${i === 0 ? 'bg-[#004fa2]/5 text-[#004fa2] ring-[#004fa2]/20' : 'bg-gray-50 text-gray-700 ring-gray-200'}`}>{t}</li>
              ))}
            </ul>
          )}
        </div>
      </header>

      {/* Cover */}
      <div className="mx-auto mt-12 max-w-7xl px-4 sm:mt-16 sm:px-8">
        <img
          decoding="async"
          fetchPriority="high"
          src={article.image || FALLBACK}
          alt=""
          onError={(e) => { e.currentTarget.src = FALLBACK; }}
          className="h-60 w-full rounded-2xl bg-gray-100 object-cover sm:h-[420px] lg:h-[516px]"
        />
      </div>

      {/* Body */}
      <article className="mx-auto max-w-7xl px-4 py-12 sm:px-8 sm:py-16 lg:py-20">
        <div className={`mx-auto ${hasOutline ? 'grid max-w-[1064px] gap-12 lg:grid-cols-[280px_minmax(0,720px)] lg:gap-16' : 'max-w-[720px]'}`}>
          {hasOutline && (
            <aside className="hidden lg:block" aria-label="On this page">
              <div className="sticky top-28">
                <p className="text-sm font-semibold text-[#004fa2]">On this page</p>
                <ul className="mt-4 space-y-3 border-l border-gray-200">
                  {sections.map((s) => (
                    <li key={s.id}>
                      <a
                        href={`#${s.id}`}
                        aria-current={active === s.id ? 'location' : undefined}
                        className={`-ml-px block border-l-2 pl-4 text-base font-medium outline-none focus-visible:underline ${active === s.id ? 'border-[#004fa2] text-gray-900' : 'border-transparent text-gray-500 hover:text-gray-800'}`}
                      >
                        {s.text}
                      </a>
                    </li>
                  ))}
                </ul>
                <div className="mt-10 border-t border-gray-200 pt-6">
                  <p className="mb-4 text-sm font-semibold text-gray-900">Share this article</p>
                  <Share url={shareUrl} title={article.title} />
                </div>
              </div>
            </aside>
          )}

          <div className="min-w-0">
            <Body blocks={blocks} />

            <div className="mt-12 flex flex-col gap-6 border-t border-gray-200 pt-8 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-4">
                <img loading="lazy" decoding="async" src={article.authorAvatar || FALLBACK} alt="" onError={(e) => { e.currentTarget.src = FALLBACK; }} className="h-14 w-14 rounded-full object-cover" />
                <div>
                  <p className="text-lg font-semibold text-gray-900">{article.authorName}</p>
                  <p className="text-base text-gray-600">Zyra Tech Hub · {article.readingTime}</p>
                </div>
              </div>
              <Share url={shareUrl} title={article.title} />
            </div>
          </div>
        </div>
      </article>

      {/* Latest writings */}
      {related.length > 0 && (
        <section className="bg-gray-50 py-16 sm:py-24" aria-labelledby="latest-writings">
          <div className="mx-auto max-w-7xl px-4 sm:px-8">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-base font-semibold text-[#004fa2]">Zyra Tech Hub blog</p>
                <h2 id="latest-writings" className="mt-3 text-3xl font-semibold tracking-tight text-gray-900 sm:text-4xl">Latest writings</h2>
              </div>
              <Link to="/blog" className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-[#004fa2] px-5 text-base font-semibold text-white shadow-[0_1px_2px_rgba(16,24,40,0.05)] hover:bg-[#003f82] outline-none focus-visible:ring-4 focus-visible:ring-[#004fa2]/20">
                View all posts <ArrowRight size={18} aria-hidden="true" />
              </Link>
            </div>
            <div className="mt-12 grid gap-x-8 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
              {related.map((r) => <ArticleCard key={r.id} article={r} />)}
            </div>
          </div>
        </section>
      )}

      <HrContactSection />
      <NewsletterHero />
    </div>
  );
};

export default BlogDetailPage;
