/**
 * Public blog (C-079). Shows only real published articles from the API: no sample articles when
 * the API is empty or down (empty state, or error with Try again).
 * The featured story leads when nobody is searching or filtering; a search covers every article,
 * the featured one included.
 */
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import BlogHero from '../../../components/pages/blog/BlogHero';
import FeaturedPost from '../../../components/pages/blog/FeaturedPost';
import CategoryFilter from '../../../components/pages/blog/CategoryFilter';
import BlogCard from '../../../components/pages/blog/BlogCard';
import blogService from '../../../services/blogService';
import NewsletterHero from '../../../components/pages/home/NewsletterHero';
import HrContactSection from '../../../components/common/HrContactSection';
import useSEO from '../../../hooks/useSEO';
import { DataState, SkeletonCards } from '../../../components/states';
import { blogCategories, byNewest, matchesSearch, pickFeatured } from '../../../utils/blogView';

const PER_PAGE = 9;

const BlogPage = () => {
  useSEO({
    title: 'Blog',
    description: 'Read success stories, tech insights, and educational articles from Zyra Tech Hub. Discover how we\'re transforming lives through technology in Ghana.',
    url: '/blog',
    keywords: 'tech blog Ghana, student success stories, Ghana technology education, digital skills blog'
  });

  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [category, setCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await blogService.getPublicArticles({ limit: 100 });
      setArticles(byNewest(res.data || []));
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => { load(); }, [load]);

  const categories = useMemo(() => blogCategories(articles), [articles]);
  const featured = useMemo(() => pickFeatured(articles), [articles]);
  const browsing = !search.trim() && category === 'all';

  const list = useMemo(() => articles
    .filter((a) => !browsing || a.id !== featured?.id)
    .filter((a) => category === 'all' || a.category === category)
    .filter((a) => matchesSearch(a, search)), [articles, browsing, featured, category, search]);

  const pages = Math.max(1, Math.ceil(list.length / PER_PAGE));
  const shown = list.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const reset = () => { setSearch(''); setCategory('all'); setPage(1); };

  const heading = search.trim()
    ? `Results for "${search.trim()}"`
    : category !== 'all' ? category : 'Latest articles';
  const countText = browsing
    ? `${articles.length} article${articles.length === 1 ? '' : 's'} in all`
    : `${list.length} found`;

  return (
    <div className="min-h-screen bg-[#f6f8fb]">
      <BlogHero search={search} onSearch={(v) => { setSearch(v); setPage(1); }} total={articles.length} />

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <DataState
          loading={loading}
          error={error}
          isEmpty={articles.length === 0}
          onRetry={load}
          skeleton={<SkeletonCards count={6} withImage />}
          empty={{ message: 'No articles yet. Check back soon.' }}
        >
          {browsing && featured && (
            <div className="mb-14">
              <FeaturedPost article={featured} />
            </div>
          )}

          {!(browsing && list.length === 0) && (<>
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">{heading}</h2>
              <p className="mt-1 text-sm text-gray-500" aria-live="polite">{countText}</p>
            </div>
          </div>
          {categories.length > 1 && (
            <div className="mt-5">
              <CategoryFilter
                categories={categories}
                total={articles.length}
                activeCategory={category}
                onCategoryChange={(c) => { setCategory(c); setPage(1); }}
              />
            </div>
          )}

          <div className="mt-8">
            {list.length === 0 ? (
              <div className="rounded-3xl bg-white px-6 py-14 text-center ring-1 ring-gray-100">
                <p className="font-medium text-gray-900">No articles match your search.</p>
                {(
                  <button type="button" onClick={reset} className="mt-4 rounded-full bg-[#004fa2] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#003f82] outline-none focus-visible:ring-2 focus-visible:ring-[#004fa2]/40 focus-visible:ring-offset-2">
                    Show all articles
                  </button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {shown.map((a) => <BlogCard key={a.id} article={a} />)}
              </div>
            )}
          </div>

          {pages > 1 && (
            <nav aria-label="Article pages" className="mt-12 flex items-center justify-center gap-2">
              <button type="button" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1} aria-label="Previous page" className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-gray-700 ring-1 ring-gray-200 disabled:opacity-40 outline-none focus-visible:ring-2 focus-visible:ring-[#004fa2]/40">
                <ChevronLeft size={18} aria-hidden="true" />
              </button>
              {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
                <button key={n} type="button" onClick={() => setPage(n)} aria-current={n === page ? 'page' : undefined} className={`h-10 min-w-10 rounded-full px-3 text-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-[#004fa2]/40 ${n === page ? 'bg-[#004fa2] text-white' : 'bg-white text-gray-700 ring-1 ring-gray-200'}`}>
                  {n}
                </button>
              ))}
              <button type="button" onClick={() => setPage((p) => Math.min(pages, p + 1))} disabled={page === pages} aria-label="Next page" className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-gray-700 ring-1 ring-gray-200 disabled:opacity-40 outline-none focus-visible:ring-2 focus-visible:ring-[#004fa2]/40">
                <ChevronRight size={18} aria-hidden="true" />
              </button>
            </nav>
          )}
          </>)}
        </DataState>
      </div>

      <HrContactSection />
      <NewsletterHero />
    </div>
  );
};

export default BlogPage;
