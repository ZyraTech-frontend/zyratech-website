/**
 * PortfolioShowcase Component
 * Professional portfolio grid display with filtering and search
 * Displays all projects with category and search functionality
 */

import React, { useState, useMemo, useEffect } from 'react';
import { Search, Filter, AlertCircle, Clock } from 'lucide-react';
import { motion } from 'framer-motion';
import projectsService from '../../../services/projectsService';
import ProjectCard from './ProjectCard';

import { DataState, SkeletonCards } from '../../states';
import useSection from '../../../content/pageText/useSection';
import WORDS from '../../../content/pageText/projects';
const PortfolioShowcase = ({ preview }) => {
  const t = useSection(WORDS, 'portfolio', preview);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  // Fetch projects on mount
  useEffect(() => {
    const fetchProjects = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await projectsService.getAllProjects({ limit: 100 });
        
        // Normalize backend field names
        const normalizedProjects = (response.projects || []).map(p => ({
          ...p,
          image: p.coverImageUrl || p.image,
          team: p.teamSize !== undefined ? p.teamSize : (p.team || 0),
          link: p.projectLink || p.link,
        }));
        
        // Filter to featured or published projects
        // Backend should only return published projects, but apply filter just in case
        const filteredProjects = normalizedProjects.filter(p => 
          p.featured === true || 
          p.status === 'published' || 
          p.status === 'Published'
        );
        
        console.log('Raw API response:', response);
        console.log('Normalized projects:', normalizedProjects);
        console.log('Filtered projects:', filteredProjects);
        
        setProjects(filteredProjects.length > 0 ? filteredProjects : normalizedProjects);
      } catch (err) {
        console.error('Failed to fetch projects:', err);
        setError(err);
        setProjects([]);
      } finally {
        setLoading(false);
      }
    };

    fetchProjects();
  }, [reloadKey]);

  // Get unique categories
  const categories = useMemo(() => {
    const cats = [...new Set(projects.map(p => p.category))];
    return cats.sort();
  }, [projects]);

  // Filter projects
  const filteredProjects = useMemo(() => {
    let result = [...projects];

    // Category filter
    if (selectedCategory !== 'all') {
      result = result.filter(p => p.category === selectedCategory);
    }

    // Search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter(p =>
        p.title.toLowerCase().includes(query) ||
        p.description.toLowerCase().includes(query) ||
        p.technologies?.some(t => t.toLowerCase().includes(query))
      );
    }

    return result;
  }, [projects, selectedCategory, searchQuery]);

  if (t.hidden) return null;

  return (
    <section className="py-16 md:py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true, amount: 0.3 }}
          className="text-center mb-12"
        >
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            {t.title} <span className="text-[#004fa2]">{t.highlight}</span>
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            {t.text}
          </p>
        </motion.div>

        {/* Filters Section */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          viewport={{ once: true, amount: 0.3 }}
          className="mb-12 space-y-4"
        >
          {/* Search Bar */}
          <div className="relative">
            <Search className="absolute left-4 top-3.5 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Search projects by name, technology..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-[#004fa2]/20 focus:border-[#004fa2] outline-none transition-all"
            />
          </div>

          {/* Category Filter */}
          <div className="flex items-center gap-3 flex-wrap">
            <Filter size={20} className="text-gray-600" />
            <button
              onClick={() => setSelectedCategory('all')}
              className={`px-4 py-2 rounded-lg font-medium transition-all ${
                selectedCategory === 'all'
                  ? 'bg-[#004fa2] text-white shadow-md'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              All Projects
            </button>
            {categories.map(category => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`px-4 py-2 rounded-lg font-medium transition-all ${
                  selectedCategory === category
                    ? 'bg-[#004fa2] text-white shadow-md'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </motion.div>




        {/* Five states: loading / error / empty (grid below is the populated state) */}
        {(loading || error || filteredProjects.length === 0) && (
            <DataState
                loading={loading}
                error={error}
                isEmpty={true}
                onRetry={() => { setLoading(true); setReloadKey((n) => n + 1); }}
                skeleton={<SkeletonCards count={6} withImage />}
                empty={searchQuery || selectedCategory !== 'all' ? { message: 'No projects match your search.', actionLabel: 'Show all projects', onAction: () => { setSearchQuery(''); setSelectedCategory('all'); } } : { message: 'No projects to show yet. Check back soon.' }}
            >
                {null}
            </DataState>
        )}
        {/* Projects Grid */}
        {!loading && !error && filteredProjects.length > 0 && (
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.1 }}
            variants={{
              hidden: { opacity: 0 },
              visible: {
                opacity: 1,
                transition: {
                  staggerChildren: 0.1,
                  delayChildren: 0.2
                }
              }
            }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4"
          >
            {filteredProjects.map((project, index) => (
              <ProjectCard key={project.id} project={project} index={index} />
            ))}
          </motion.div>
        )}

        {/* Results Count */}
        {!loading && filteredProjects.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.5 }}
            viewport={{ once: true, amount: 0.3 }}
            className="text-center mt-12"
          >
            <p className="text-gray-600">
              Showing <span className="font-bold text-[#004fa2]">{filteredProjects.length}</span> of{' '}
              <span className="font-bold text-[#004fa2]">{projects.length}</span> projects
            </p>
          </motion.div>
        )}
      </div>
    </section>
  );
};

export default PortfolioShowcase;
