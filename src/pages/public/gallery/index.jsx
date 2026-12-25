import React, { useState } from 'react';
import GalleryHero from '../../../components/pages/gallery/GalleryHero';
import FilterNavigation from '../../../components/pages/gallery/FilterNavigation';
import MediaGrid from '../../../components/pages/gallery/MediaGrid';
import useSEO from '../../../hooks/useSEO';
import ImageWithSkeleton from '../../../components/common/ImageWithSkeleton';

const GalleryPage = () => {
  useSEO({
    title: 'Gallery',
    description: 'Explore photos and videos from Zyra Tech Hub\'s training programs, events, and student achievements in Koforidua, Ghana.',
    url: '/gallery',
    keywords: 'Zyra Tech gallery, Ghana tech training photos, student success photos, tech events Ghana'
  });

  const [activeFilter, setActiveFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <GalleryHero />

      {/* Filter Navigation */}
      <FilterNavigation
        onFilterChange={setActiveFilter}
        onSearchChange={setSearchTerm}
      />

      {/* Media Grid */}
      <section className="py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <MediaGrid filters={{ category: activeFilter, searchTerm: searchTerm }} />
        </div>
      </section>
    </div>
  );
};

export default GalleryPage;
