import React, { useState, useEffect } from 'react';
import JobCard from './JobCard';
import JobListSkeleton from '../../common/skeletons/JobListSkeleton';
import jobsService from '../../../services/jobsService';
import { Search } from 'lucide-react';

import { DataState } from '../../states';
import useSection from '../../../content/pageText/useSection';
import WORDS from '../../../content/pageText/jobs';
const JobsList = ({ preview }) => {
  const t = useSection(WORDS, 'list', preview);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState('all');
  const [allJobs, setAllJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let isMounted = true;
    const loadJobs = async () => {
      try {
        setError(null);
        // Fetch jobs from backend API ONLY - no mock data fallback
        const jobs = await jobsService.getAllJobs();
        if (isMounted) {
          // Only show active/published jobs on public page
          const activeJobs = Array.isArray(jobs) ? jobs.filter(job => job.status === 'active' || job.status === 'published') : [];
          setAllJobs(activeJobs);
        }
      } catch (err) {
        console.error('Failed to fetch jobs from backend:', err);
        if (isMounted) {
          setError(err);
          setAllJobs([]);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadJobs();
    return () => { isMounted = false; };
  }, [reloadKey]);

  const types = ['all', ...new Set(allJobs.map(j => j.type))];
  
  const filtered = allJobs.filter(job => {
    const matchesSearch = job.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         job.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = selectedType === 'all' || job.type === selectedType;
    return matchesSearch && matchesType;
  });

  return (
    <div id="explore-roles" className="scroll-mt-16 lg:scroll-mt-28 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <div className="mb-8 sm:mb-12">
        <div className="max-w-4xl">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-black mb-4 sm:mb-6">{t.title}</h2>
          <p className="text-sm sm:text-base lg:text-lg text-gray-700 leading-relaxed mb-6 sm:mb-8">
            {t.text}
          </p>
        </div>
        
        {/* Search Bar */}
        <div className="relative mb-4 sm:mb-6">
          <Search className="absolute left-3 sm:left-4 top-3 w-4 h-4 sm:w-5 sm:h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search by job title or keywords..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 sm:pl-12 pr-4 py-2.5 sm:py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#004fa2] focus:border-transparent text-sm sm:text-base"
          />
        </div>

        {/* Type Filter */}
        <div className="flex gap-2 flex-wrap">
          {types.map(type => (
            <button
              key={type}
              onClick={() => setSelectedType(type)}
              className={`px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-medium transition-colors ${
                selectedType === type
                  ? 'bg-[#004fa2] text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {type === 'all' ? 'All Positions' : type}
            </button>
          ))}
        </div>
      </div>

      {/* Jobs List */}
      <DataState
          loading={loading}
          error={error}
          isEmpty={filtered.length === 0}
          onRetry={() => { setLoading(true); setReloadKey((n) => n + 1); }}
          skeleton={<JobListSkeleton count={3} />}
          empty={allJobs.length === 0 ? { message: 'No open positions right now. Check back soon.' } : { message: 'No positions match your search.' }}
      >
          <div className="space-y-3 sm:space-y-4">
          {filtered.map(job => (
            <JobCard key={job.id} job={job} />
          ))}
        </div>
      </DataState>
    </div>
  );
};

export default JobsList;
