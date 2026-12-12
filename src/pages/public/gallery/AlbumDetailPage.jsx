import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, X, ChevronLeft, ChevronRight, Loader } from 'lucide-react';
import ImageLoadingSkeleton from '../../../components/common/skeletons/ImageLoadingSkeleton';
import AlbumDetailSkeleton from '../../../components/common/skeletons/AlbumDetailSkeleton';
import galleryService from '../../../services/galleryService';
import useSEO from '../../../hooks/useSEO';

import { DelayedSkeleton, ErrorState } from '../../../components/states';
// Add smooth fade-in animation
const imageLoadStyle = `
  @keyframes fadeIn {
    from {
      opacity: 0;
    }
    to {
      opacity: 1;
    }
  }
`;

if (typeof document !== 'undefined') {
  const style = document.createElement('style');
  style.textContent = imageLoadStyle;
  if (!document.head.querySelector('style[data-gallery="image-load"]')) {
    style.setAttribute('data-gallery', 'image-load');
    document.head.appendChild(style);
  }
}

/**
 * AlbumDetailPage - Public Gallery Album Viewer
 * 
 * Fetches published albums from backend API
 * Displays album images in paginated gallery view
 */
const AlbumDetailPage = () => {
  const { id } = useParams();
  const [album, setAlbum] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [error, setError] = useState(null);
  const [selectedImageIndex, setSelectedImageIndex] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [imageLoading, setImageLoading] = useState(true);
  const touchStartX = useRef(null);
  const touchEndX = useRef(null);
  
  // Pagination settings
  const IMAGES_PER_PAGE = 12;

  // Fetch album from backend
  useEffect(() => {
    const fetchAlbum = async () => {
      setLoadError(null);
      try {
        setIsLoading(true);
        setError(null);
        const fetchedAlbum = await galleryService.getPublicAlbum(id);
        
        // Only allow viewing published albums
        if (fetchedAlbum.status !== 'published') {
          setError('This album is not available for viewing.');
          setAlbum(null);
        } else {
          setAlbum(fetchedAlbum);
        }
      } catch (err) {
        setLoadError(err);
        console.error('Error fetching album:', err);
        setAlbum(null);
      } finally {
        setIsLoading(false);
      }
    };

    if (id) {
      fetchAlbum();
    }
  }, [id, reloadKey]);

  useSEO({
    title: album ? `${album?.title} - Gallery` : 'Album',
    description: album ? album?.description : 'View gallery album',
    url: `/gallery/album/${id}`,
    keywords: album?.keywords?.join(', ') || ''
  });

  // Handle keyboard navigation in lightbox
  useEffect(() => {
    if (!album) return; // Guard: don't set up listener if album hasn't loaded yet
    
    const handleKeyDown = (e) => {
      if (selectedImageIndex === null) return;
      
      if (e.key === 'ArrowLeft') {
        setSelectedImageIndex((prev) => 
          prev > 0 ? prev - 1 : album.media.length - 1
        );
        setImageLoading(true);
        e.preventDefault();
      } else if (e.key === 'ArrowRight') {
        setSelectedImageIndex((prev) => 
          prev < album.media.length - 1 ? prev + 1 : 0
        );
        setImageLoading(true);
        e.preventDefault();
      } else if (e.key === 'Escape') {
        setSelectedImageIndex(null);
      }
    };

    if (selectedImageIndex !== null) {
      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }
  }, [selectedImageIndex, album]);

  if (isLoading) {
      return (
          <div>
              <DelayedSkeleton><AlbumDetailSkeleton /></DelayedSkeleton>
          </div>
      );
  }

  if (loadError) {
      return (
          <div>
              <ErrorState error={loadError} onRetry={() => { setLoadError(null); setIsLoading(true); setReloadKey((n) => n + 1); }} />
          </div>
      );
  }

  if (error || !album) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">{error || 'Album Not Found'}</h1>
          <p className="text-gray-600 mb-4">Album ID: {id}</p>
          <Link to="/gallery" className="text-[#004fa2] hover:underline">
            ← Back to Gallery
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <Link 
                to="/gallery" 
                className="inline-flex items-center text-[#004fa2] hover:text-blue-700 mb-2"
              >
                <ArrowLeft size={20} className="mr-2" />
                Back to Gallery
              </Link>
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">{album?.title || 'Album'}</h1>
              <p className="text-gray-600 mt-1">{album?.description || ''}</p>
              <div className="flex items-center mt-2 space-x-4">
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#004fa2] text-white">
                  {album?.category || 'gallery'}
                </span>
                <span className="text-sm text-gray-500">
                  {album?.media?.length || 0} {(album?.media?.length || 0) === 1 ? 'photo' : 'photos'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Images Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {(album.media || [])
            .slice((currentPage - 1) * IMAGES_PER_PAGE, currentPage * IMAGES_PER_PAGE)
            .map((image, index) => {
              const actualIndex = (currentPage - 1) * IMAGES_PER_PAGE + index;
              return (
                <div
                  key={actualIndex}
                  className="relative aspect-square bg-gray-200 rounded-lg overflow-hidden cursor-pointer group"
                  onClick={() => {
                    setSelectedImageIndex(actualIndex);
                    setImageLoading(true);
                  }}
                >
                  {/* Background placeholder - visible while loading */}
                  <div className="absolute inset-0 bg-gradient-to-br from-gray-300 to-gray-400 z-0" />
                  
                  <img
                    src={image?.url || image}
                    alt={image?.title || `${album?.title || 'Album'} - Image ${actualIndex + 1}`}
                    className="relative w-full h-full object-cover transition-all duration-300 group-hover:scale-105 group-hover:brightness-110"
                    loading="lazy"
                    decoding="async"
                    fetchPriority={currentPage === 1 ? "high" : "low"}
                    style={{
                      zIndex: 1,
                      animation: 'fadeIn 0.3s ease-in-out'
                    }}
                  />
                  {/* Overlay effect on hover */}
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-all duration-300 z-10" />
                </div>
              );
            })}
        </div>

        {/* Pagination */}
        {album.media?.length > IMAGES_PER_PAGE && (
          <div className="mt-8 flex items-center justify-center gap-2">
            <button
              onClick={() => {
                setCurrentPage(prev => Math.max(1, prev - 1));
              }}
              disabled={currentPage === 1}
              className="px-4 py-2 bg-white rounded-lg border border-gray-300 text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 transition-colors"
            >
              ← Previous
            </button>
            
            <span className="text-gray-600 text-sm font-medium">
              Page {currentPage} of {Math.ceil((album.media?.length || 0) / IMAGES_PER_PAGE)}
            </span>
            
            <button
              onClick={() => {
                setCurrentPage(prev => Math.min(Math.ceil((album.media?.length || 0) / IMAGES_PER_PAGE), prev + 1));
              }}
              disabled={currentPage === Math.ceil((album.media?.length || 0) / IMAGES_PER_PAGE)}
              className="px-4 py-2 bg-white rounded-lg border border-gray-300 text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 transition-colors"
            >
              Next →
            </button>
          </div>
        )}
      </div>

      {/* Lightbox Modal */}
      {selectedImageIndex !== null && (
        <div 
          className="fixed inset-0 bg-black z-50 flex flex-col"
          onClick={() => setSelectedImageIndex(null)}
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.98)' }}
          onTouchStart={(e) => { touchStartX.current = e.changedTouches[0].clientX; }}
          onTouchEnd={(e) => {
            touchEndX.current = e.changedTouches[0].clientX;
            const diff = touchStartX.current - touchEndX.current;
            if (Math.abs(diff) > 50) {
              e.stopPropagation();
              setImageLoading(true);
              if (diff > 0) {
                setSelectedImageIndex((prev) => prev < (album?.media?.length || 1) - 1 ? prev + 1 : 0);
              } else {
                setSelectedImageIndex((prev) => prev > 0 ? prev - 1 : (album?.media?.length || 1) - 1);
              }
            }
          }}
        >
          {/* Header Bar */}
          <div className="flex-shrink-0 bg-gradient-to-b from-black/80 to-black/20 px-4 sm:px-6 py-3 sm:py-4 flex items-center justify-between border-b border-white/5">
            <div className="flex-1 min-w-0">
              <h3 className="text-white text-base sm:text-lg font-semibold truncate">
                {album?.title || 'Album'}
              </h3>
              <p className="text-white/60 text-xs sm:text-sm mt-1">
                Image {selectedImageIndex + 1} of {album?.media?.length || 0}
              </p>
            </div>
            <button
              onClick={() => setSelectedImageIndex(null)}
              className="flex-shrink-0 ml-4 w-10 h-10 bg-white/10 hover:bg-white/20 rounded-lg flex items-center justify-center text-white transition-all duration-200"
              aria-label="Close"
            >
              <X size={20} />
            </button>
          </div>

          {/* Main Image Container */}
          <div className="flex-1 flex items-center justify-center relative px-4 sm:px-8 py-8 overflow-hidden">
            {/* Loading Indicator */}
            {imageLoading && (
              <div className="absolute inset-0 flex items-center justify-center">
                <ImageLoadingSkeleton width="w-[90vw]" height="h-[calc(100vh-180px)]" />
              </div>
            )}

            {/* Image Wrapper */}
            <div className="relative max-w-full max-h-full flex items-center justify-center">
              <img
                src={album?.media?.[selectedImageIndex]?.url || album?.media?.[selectedImageIndex] || ''}
                alt={`${album?.title || 'Album'} - Image ${selectedImageIndex + 1}`}
                className="w-auto h-auto max-w-[95vw] max-h-[calc(100vh-180px)] object-contain transition-opacity duration-300"
                style={{
                  boxShadow: '0 20px 60px rgba(0, 0, 0, 0.5)',
                  opacity: imageLoading ? 0 : 1
                }}
                onLoad={() => setImageLoading(false)}
                onError={() => setImageLoading(false)}
              />
            </div>

            {/* Navigation Buttons - Left */}
            {album.media?.length > 1 && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setImageLoading(true);
                  setSelectedImageIndex((prev) => 
                    prev > 0 ? prev - 1 : (album?.media?.length || 1) - 1
                  );
                }}
                className="absolute left-0 top-1/2 -translate-y-1/2 p-3 text-white bg-white/10 hover:bg-white/25 rounded-r-lg transition-all duration-200 group"
                aria-label="Previous image"
              >
                <ChevronLeft size={32} className="group-hover:scale-110 transition-transform" />
              </button>
            )}

            {/* Navigation Buttons - Right */}
            {album.media?.length > 1 && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setImageLoading(true);
                  setSelectedImageIndex((prev) => 
                    prev < (album?.media?.length || 1) - 1 ? prev + 1 : 0
                  );
                }}
                className="absolute right-0 top-1/2 -translate-y-1/2 p-3 text-white bg-white/10 hover:bg-white/25 rounded-l-lg transition-all duration-200 group"
                aria-label="Next image"
              >
                <ChevronRight size={32} className="group-hover:scale-110 transition-transform" />
              </button>
            )}
          </div>

          {/* Footer Bar - Image Info & Navigation */}
          <div className="flex-shrink-0 bg-gradient-to-t from-black/80 to-black/20 px-4 sm:px-6 py-3 sm:py-4 border-t border-white/5">
            <div className="flex items-center justify-between gap-4">
              {/* Image Counter */}
              <div className="text-white/60 text-xs sm:text-sm">
                <span className="text-white font-semibold">{selectedImageIndex + 1}</span>
                <span> / {album.media?.length || 0}</span>
              </div>

              {/* Progress Bar */}
              <div className="flex-1 h-1 bg-white/10 rounded-full overflow-hidden">
                <div
                  className="h-full bg-white/40 transition-all duration-300"
                  style={{
                    width: `${((selectedImageIndex + 1) / (album.media?.length || 1)) * 100}%`
                  }}
                />
              </div>

              {/* Keyboard / Swipe Hint */}
              <div className="text-white/50 text-xs hidden sm:block">
                <span className="font-mono">← →</span> or <span className="font-mono">ESC</span>
              </div>
              <div className="text-white/50 text-xs sm:hidden">
                Swipe to navigate
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AlbumDetailPage;