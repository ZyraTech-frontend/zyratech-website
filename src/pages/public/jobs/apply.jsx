import React, { useState, useEffect } from 'react';
import { Navigate, useParams, useNavigate } from 'react-router-dom';
import Navbar from '../../../components/Navbar';
import JobApplicationForm from '../../../components/pages/jobs/JobApplicationForm';
import jobsService from '../../../services/jobsService';
import useSEO from '../../../hooks/useSEO';
import useSiteDetails from '../../../hooks/useSiteDetails';

import { DataState, SkeletonForm } from '../../../components/states';
const JobApplicationPage = () => {
  const site = useSiteDetails();
  const { id } = useParams();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let isMounted = true;
    const loadJob = async () => {
      try {
        setError(null);
        // Fetch job from backend API
        const jobData = await jobsService.getJob(id);
        if (isMounted) {
          setJob(jobData);
        }
      } catch (err) {
        console.error('Failed to fetch job:', err);
        if (isMounted) {
          setError(err);
          setJob(null);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadJob();
    return () => { isMounted = false; };
  }, [id, reloadKey]);

  useSEO({
    title: job ? `Apply - ${job.title}` : 'Apply for Job',
    description: 'Apply for a position at Zyra Tech Hub. Submit your application and join our team of innovators building Ghana\'s digital future.',
    url: id ? `/jobs/${id}/apply` : '/jobs',
    keywords: 'job application, apply for job, Zyra Tech Hub careers, tech jobs Ghana'
  });

  // C-106: after the deadline nobody reaches the form; the job page says why
  if (job?.isExpired) return <Navigate to={`/jobs/${id}`} replace />;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <DataState
          loading={loading}
          error={error}
          isEmpty={!job}
          onRetry={() => { setLoading(true); setReloadKey((n) => n + 1); }}
          skeleton={<section className="py-12 max-w-4xl mx-auto px-4"><SkeletonForm /></section>}
          empty={{ message: 'This job is no longer open.', actionLabel: 'See all jobs', onAction: () => navigate('/jobs') }}
      >
        {() => (
        <>
          {/* Form Section */}
          <section className="py-8 sm:py-12">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
              {/* Header */}
              <div className="text-center mb-6 sm:mb-8">
                <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">Easy Apply</h1>
                <p className="text-gray-600 text-sm sm:text-base">Apply for {job.title} - Remote / Hybrid / On-site</p>
                <p className="text-xs sm:text-sm text-gray-500 mt-2">Choose an option to autocomplete your application. You can still fill your profile manually.</p>
              </div>

              <JobApplicationForm 
                job={job} 
                onSubmit={() => navigate(`/jobs/${id}`)} 
                onClosed={() => navigate(`/jobs/${id}`, { replace: true })}
              />

              {/* Additional Info */}
              <div className="mt-6 sm:mt-8 text-center text-xs sm:text-sm text-gray-600">
                <p>Questions? Contact us at <a href={`mailto:${site.email}`} className="text-[#004fa2] hover:underline">{site.email}</a></p>
              </div>
            </div>
          </section>
        </>
        )}
      </DataState>
    </div>
  );
};

export default JobApplicationPage;
