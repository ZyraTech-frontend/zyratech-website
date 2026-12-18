/**
 * Public article page (C-079). Only real published articles: no sample article or filler text.
 * 404 → "not found" page with a way back; other errors → Try again.
 */
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, Check, Facebook, Link2, Linkedin, SearchX, Twitter } from 'lucide-react';
import blogService from '../../../services/blogService';
import BlogCard from '../../../components/pages/blog/BlogCard';
import NewsletterHero from '../../../components/pages/home/NewsletterHero';
import HrContactSection from '../../../components/common/HrContactSection';
import useSEO from '../../../hooks/useSEO';
import { DelayedSkeleton, ErrorState, SkeletonDetail } from '../../../components/states';
import { longDate, paragraphs, relatedTo, visibleTags } from '../../../utils/blogView';

const FALLBACK = '/images/image1.webp';

/** Thin bar at the top that fills as the reader scrolls through the article. */
const ReadingProgress = ({ targetId }) => {
  const [pct, setPct] = useState(0);
  useEffect(() => {
    const onScroll = () => {
      const el = document.getElementById(targetId);
      if (!el) return;
      const r = el.getBoundingClientRect();
      const total = r.height - window.innerHeight;
      setPct(total > 0 ? Math.min(100, Math.max(0, (-r.top / total) * 100)) : 100);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); };
  }, [targetId]);
  return (
    <div className="fixed inset-x-0 top-0 z-[60] h-1 bg-transparent" aria-hidden="true">
      <div className="h-full bg-[#004fa2] transition-[width] duration-150" style={{ width: `${pct}%` }} />
    </div>
  );
};

const ShareButtons = ({ url, title, vertical = false }) => {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { /* blocked */ }
  };
  const btn = 'flex h-11 w-11 items-center justify-center rounded-full bg-white text-gray-600 ring-1 ring-gray-200 transition-colors hover:bg-[#004fa2] hover:text-white hover:ring-[#004fa2] outline-none focus-visible:ring-2 focus-visible:ring-[#004fa2]/50';
  const links = [
    { label: 'Share on Facebook', icon: Facebook, href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}` },
    { label: 'Share on X (Twitter)', icon: Twitter, href: `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}` },
    { label: 'Share on LinkedIn', icon: Linkedin, href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}` },
  ];
  return (
    <div className={`flex ${vertical ? 'flex-col' : 'flex-wrap'} items-center gap-2`}>
      {links.map(({ label, icon: Icon, href }) => (
        <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label} title={label} className={btn}>
          <Icon size={18} aria-hidden="true" />
        </a>
      ))}
      <button type="button" onClick={copy} aria-label={copied ? 'Link copied' : 'Copy link'} title={copied ? 'Link copied' : 'Copy link'} className={`${btn} ${copied ? 'bg-emerald-600 text-white ring-emerald-600' : ''}`}>
        {copied ? <Check size={18} aria-hidden="true" /> : <Link2 size={18} aria-hidden="true" />}
      </button>
      <span className="sr-only" aria-live="polite">{copied ? 'Link copied' : ''}</span>
    </div>
  );
};

const BlogDetailPage = () => {
  const { slug } = useParams();
  const reduce = useReducedMotion();

  const [article, setArticle] = useState(null);
  const [state, setState] = useState('loading'); // loading | ready | notfound | error
  const [error, setError] = useState(null);
  const [others, setOthers] = useState([]);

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

  const related = useMemo(() => relatedTo(article, others, 3), [article, others]);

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
      <div className="bg-[#f6f8fb] px-4 py-24">
        <div className="mx-auto max-w-lg rounded-[32px] bg-white px-8 py-14 text-center ring-1 ring-gray-100">
          <SearchX className="mx-auto text-gray-300" size={40} aria-hidden="true" />
          <h1 className="mt-4 text-2xl font-bold text-gray-900">Article not found</h1>
          <p className="mt-2 text-gray-500">It may have been moved or taken down.</p>
          <Link to="/blog" className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#004fa2] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#003f82] outline-none focus-visible:ring-2 focus-visible:ring-[#004fa2]/40 focus-visible:ring-offset-2">
            <ArrowLeft size={16} aria-hidden="true" /> All articles
          </Link>
        </div>
      </div>
    );
  }

  const body = paragraphs(article.content);
  const tags = visibleTags(article).filter((t) => t !== article.category);
  const shareUrl = typeof window !== 'undefined' ? window.location.href : `https://zyratechhub.com/blog/${slug}`;
  const fade = (delay = 0) => (reduce ? {} : { initial: { opacity: 0, y: 14 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.5, delay } });

  return (
    <div className="min-h-screen bg-[#f6f8fb]">
      <ReadingProgress targetId="article-body" />

      <header className="mx-auto max-w-4xl px-4 pt-10 text-center sm:px-6 sm:pt-14">
        <motion.div {...fade()}>
          <Link to="/blog" className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-medium text-gray-600 ring-1 ring-gray-200 hover:text-[#004fa2] outline-none focus-visible:ring-2 focus-visible:ring-[#004fa2]/40">
            <ArrowLeft size={16} aria-hidden="true" /> All articles
          </Link>
          {article.category && (
            <p className="mt-8 text-sm font-semibold uppercase tracking-[0.14em] text-[#004fa2]">{article.category}</p>
          )}
          <h1 className="mt-3 text-3xl font-bold leading-[1.12] tracking-tight text-gray-900 sm:text-4xl lg:text-[52px]">{article.title}</h1>
          {article.excerpt && <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-gray-600">{article.excerpt}</p>}
          <div className="mt-7 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-sm text-gray-500">
            <span className="flex items-center gap-2.5">
              <img decoding="async" src={article.authorAvatar || FALLBACK} alt="" onError={(e) => { e.currentTarget.src = FALLBACK; }} className="h-10 w-10 rounded-full object-cover ring-2 ring-white" />
              <span className="font-semibold text-gray-900">{article.authorName}</span>
            </span>
            <span aria-hidden="true">·</span>
            <time dateTime={article.publishedAt || article.createdAt || undefined}>{longDate(article)}</time>
            <span aria-hidden="true">·</span>
            <span>{article.readingTime}</span>
          </div>
        </motion.div>
      </header>

      <motion.div {...fade(0.1)} className="mx-auto mt-10 max-w-6xl px-4 sm:px-6">
        <img
          decoding="async"
          fetchPriority="high"
          src={article.image || FALLBACK}
          alt=""
          onError={(e) => { e.currentTarget.src = FALLBACK; }}
          className="aspect-[16/8] w-full rounded-[32px] bg-gray-200 object-cover shadow-[0_24px_60px_rgba(0,36,74,0.15)]"
        />
      </motion.div>

      <article className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="grid gap-10 lg:grid-cols-[64px_1fr_64px]">
          <aside className="hidden lg:block" aria-label="Share this article">
            <div className="sticky top-28"><ShareButtons url={shareUrl} title={article.title} vertical /></div>
          </aside>

          <div id="article-body" className="mx-auto w-full max-w-[70ch]">
            <div className="space-y-6 text-[18px] leading-[1.85] text-gray-800">
              {body.map((p, i) => (
                <p key={i} className="whitespace-pre-line break-words">{p}</p>
              ))}
            </div>

            {tags.length > 0 && (
              <ul className="mt-10 flex flex-wrap gap-2" aria-label="Tags">
                {tags.map((t) => <li key={t} className="rounded-full bg-white px-3 py-1 text-sm text-gray-600 ring-1 ring-gray-200">#{t}</li>)}
              </ul>
            )}

            <div className="mt-12 flex flex-col gap-5 rounded-3xl bg-white p-6 ring-1 ring-gray-100 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-4">
                <img decoding="async" src={article.authorAvatar || FALLBACK} alt="" onError={(e) => { e.currentTarget.src = FALLBACK; }} className="h-14 w-14 rounded-full object-cover" />
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-gray-400">Written by</p>
                  <p className="font-semibold text-gray-900">{article.authorName}</p>
                </div>
              </div>
              <div>
                <p className="mb-2 text-sm font-medium text-gray-700 sm:text-right">Share this article</p>
                <ShareButtons url={shareUrl} title={article.title} />
              </div>
            </div>
          </div>
        </div>

        {related.length > 0 && (
          <section className="mt-20" aria-labelledby="keep-reading">
            <div className="flex items-end justify-between gap-4">
              <h2 id="keep-reading" className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">Keep reading</h2>
              <Link to="/blog" className="text-sm font-semibold text-[#004fa2] hover:underline outline-none focus-visible:underline">All articles</Link>
            </div>
            <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((r) => <BlogCard key={r.id} article={r} />)}
            </div>
          </section>
        )}
      </article>

      <HrContactSection />
      <NewsletterHero />
    </div>
  );
};

export default BlogDetailPage;
