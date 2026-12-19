#!/usr/bin/env node
/**
 * Dynamic Sitemap Generator
 * Generates a complete sitemap.xml including static routes and dynamic content
 * Run: node scripts/generate-sitemap.js
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

// Import data files
import { trainingCourses } from '../src/data/trainingCourses.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DOMAIN = 'https://zyratechhub.com';
const TODAY = new Date().toISOString().split('T')[0]; // YYYY-MM-DD format

// Same default + env var as vite.config.js, so this script talks to whichever API that build is
// actually pointed at (the staging API on a dev build, the live one on main/production) - C-080.
const API_BASE_URL = readApiBaseUrl();

function readApiBaseUrl() {
  if (process.env.VITE_API_BASE_URL) return process.env.VITE_API_BASE_URL.trim();
  try {
    const envFile = fs.readFileSync(path.join(__dirname, '../.env'), 'utf-8');
    const match = envFile.match(/^VITE_API_BASE_URL=(.*)$/m);
    if (match && match[1].trim()) return match[1].trim();
  } catch {
    // no .env file in this environment - fall through to the default
  }
  return 'https://api.zyratechhub.com/api';
}

/**
 * A best-effort GET against the API with a timeout. Returns null (never throws) on any failure -
 * a slow or unreachable API at build time must not fail the whole site build; it just means the
 * sitemap falls back to the static routes only, same as before this change.
 */
async function fetchJSON(urlPath) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  try {
    const res = await fetch(`${API_BASE_URL}${urlPath}`, { signal: controller.signal });
    if (!res.ok) {
      console.warn(`  (sitemap) ${urlPath} returned ${res.status} - skipping those routes`);
      return null;
    }
    return await res.json();
  } catch (error) {
    console.warn(`  (sitemap) couldn't reach ${urlPath} (${error.message}) - skipping those routes`);
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

/** Handles the API's several response shapes ({data:[...]}, {data:{data:[...]}}, a bare array). */
function extractList(payload) {
  if (!payload) return [];
  const data = payload.data !== undefined ? payload.data : payload;
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.data)) return data.data;
  return [];
}

// Static routes with their priorities and change frequencies
const staticRoutes = [
  { path: '/', priority: 1.0, changefreq: 'weekly' },
  { path: '/about', priority: 0.8, changefreq: 'monthly' },
  { path: '/projects', priority: 0.8, changefreq: 'weekly' },
  { path: '/projects/request', priority: 0.8, changefreq: 'monthly' },
  { path: '/contact', priority: 0.8, changefreq: 'monthly' },
  { path: '/faq', priority: 0.8, changefreq: 'monthly' },
  { path: '/impact', priority: 0.8, changefreq: 'weekly' },
  { path: '/partner', priority: 0.8, changefreq: 'monthly' },
  { path: '/partner/apply', priority: 0.8, changefreq: 'monthly' },
  { path: '/gallery', priority: 0.8, changefreq: 'weekly' },
  { path: '/blog', priority: 0.8, changefreq: 'weekly' },
  { path: '/jobs', priority: 0.8, changefreq: 'weekly' },
  { path: '/our-services', priority: 0.8, changefreq: 'monthly' },
  { path: '/collaboration-models', priority: 0.8, changefreq: 'monthly' },
  { path: '/work-with-us', priority: 0.8, changefreq: 'monthly' },
  { path: '/quality-assurance', priority: 0.8, changefreq: 'monthly' },
  { path: '/training', priority: 0.9, changefreq: 'weekly' },
  { path: '/training/programs', priority: 0.9, changefreq: 'monthly' },
  { path: '/training/programs/basic', priority: 0.8, changefreq: 'monthly' },
  { path: '/training/programs/intermediate', priority: 0.8, changefreq: 'monthly' },
  { path: '/training/programs/advanced', priority: 0.8, changefreq: 'monthly' },
  { path: '/training/programs/matured', priority: 0.8, changefreq: 'monthly' },
  { path: '/training/programs/internship', priority: 0.8, changefreq: 'monthly' },
  { path: '/training/contact', priority: 0.7, changefreq: 'monthly' }
];

/**
 * Generate individual training course routes
 */
const generateTrainingCourseRoutes = () => {
  return trainingCourses.map(course => ({
    path: `/training/course/${course.id}`,
    priority: 0.9,
    changefreq: 'monthly'
  }));
};

/**
 * Blog articles (C-080): fetched from the API at build time, so the sitemap lists whatever is
 * actually published instead of the old hard-coded sample articles (removed in C-079, which led
 * nowhere) or nothing at all. GET /blog/articles is the public, published-only endpoint.
 */
const generateBlogRoutes = async () => {
  const payload = await fetchJSON('/blog/articles?limit=100');
  const articles = extractList(payload);
  return articles
    .filter((a) => a && a.slug)
    .map((article) => ({
      path: `/blog/${article.slug}`,
      priority: 0.7,
      changefreq: 'monthly'
    }));
};

/**
 * Generate gallery album routes
 * Note: Gallery data is now fetched from the backend API
 * We include the main gallery page but skip individual album routes
 * as they are dynamically generated at runtime
 */
const generateGalleryRoutes = () => {
  return [
    {
      path: `/gallery`,
      priority: 0.8,
      changefreq: 'weekly'
    }
  ];
};

/**
 * Job listing routes (C-080): fetched from the API at build time. GET /jobs is the public
 * endpoint and only ever returns jobs visitors can see, so nothing here needs an extra status
 * filter. Replaces the old hard-coded `jobsData` sample list, which `jobsData.js` confirms is no
 * longer used anywhere else in the app.
 */
const generateJobRoutes = async () => {
  const payload = await fetchJSON('/jobs?limit=100');
  const jobs = extractList(payload);
  const routes = [];
  jobs.filter((job) => job && job.id).forEach((job) => {
    routes.push({ path: `/jobs/${job.id}`, priority: 0.7, changefreq: 'weekly' });
    routes.push({ path: `/jobs/${job.id}/apply`, priority: 0.7, changefreq: 'weekly' });
  });
  return routes;
};

/**
 * Generate XML URL entry
 */
const generateUrlEntry = (route) => {
  return `  <url>
    <loc>${DOMAIN}${route.path}</loc>
    <lastmod>${TODAY}</lastmod>
    <priority>${route.priority}</priority>
    <changefreq>${route.changefreq}</changefreq>
  </url>`;
};

/**
 * Generate complete sitemap
 */
const generateSitemap = async () => {
  // Combine all routes
  const [blogRoutes, jobRoutes] = await Promise.all([
    generateBlogRoutes(),
    generateJobRoutes()
  ]);

  const allRoutes = [
    ...staticRoutes,
    ...generateTrainingCourseRoutes(),
    ...generateGalleryRoutes(),
    ...blogRoutes,
    ...jobRoutes
  ];

  // Generate XML entries
  const urlEntries = allRoutes.map(generateUrlEntry).join('\n');

  // Build complete sitemap
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlEntries}
</urlset>`;

  return sitemap;
};

/**
 * Main function - write sitemap to file
 */
const main = async () => {
  console.log(`  (sitemap) fetching articles and jobs from ${API_BASE_URL}`);
  const sitemap = await generateSitemap();
  const outputPath = path.join(__dirname, '../public/sitemap.xml');

  try {
    fs.writeFileSync(outputPath, sitemap, 'utf-8');
    console.log(`✓ Sitemap generated successfully!`);
    console.log(`  Location: ${outputPath}`);
    console.log(`  Total URLs: ${sitemap.match(/<url>/g).length}`);
  } catch (error) {
    console.error('✗ Error generating sitemap:', error.message);
    process.exit(1);
  }
};

main();
