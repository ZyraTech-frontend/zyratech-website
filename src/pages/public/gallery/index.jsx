import React from 'react';
import useKeptState from '../../../hooks/useKeptState';
import GalleryHero from '../../../components/pages/gallery/GalleryHero';
import FilterNavigation from '../../../components/pages/gallery/FilterNavigation';
import MediaGrid from '../../../components/pages/gallery/MediaGrid';
import useSEO from '../../../hooks/useSEO';
import ImageWithSkeleton from '../../../components/common/ImageWithSkeleton';

const GalleryPage = () => {
  useSEO({
    url: '/gallery',
    keywords: 'Zyra Tech gallery, Ghana tech training photos, student success photos, tech events Ghana'
  });

  const [activeFilter, setActiveFilter] = useKeptState('category', 'all');
  const [searchTerm, setSearchTerm] = useKeptState('search', '');

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <GalleryHero />

      {/* Filter Navigation */}
      <FilterNavigation
        activeFilter={activeFilter}
        searchTerm={searchTerm}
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
