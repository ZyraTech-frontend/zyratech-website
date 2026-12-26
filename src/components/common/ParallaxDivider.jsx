import React from 'react';
import OptimizedImage from './OptimizedImage';
import useStrip from '../../content/pageText/useStrip';

const ParallaxDivider = ({
  heightClassName = 'h-64 sm:h-72 md:h-80',
  imageUrl = "/images/image3.webp",
  className = '',
  overlayClassName = 'bg-black/60',
  bgPosition = 'bg-center',
  children
}) => {
  const picture = useStrip(imageUrl); // an admin may have chosen another one (C-127)
  return (
  <section
    className={`hidden md:block relative ${heightClassName} bg-scroll md:bg-fixed motion-reduce:bg-scroll motion-reduce:md:bg-scroll ${bgPosition} bg-cover ${className}`}
    style={{ backgroundImage: `url('${picture}')` }}
  >
    {/* Preload image for better performance */}
    <div className="hidden">
      <OptimizedImage
        src={picture}
        alt="Decorative divider background"
        width={1920}
        height={400}
      />
    </div>
    <div className={`absolute inset-0 ${overlayClassName}`} />
    {children ? (
      <div className="relative h-full flex items-center justify-center px-4">
        {children}
      </div>
    ) : null}
  </section>
  );
};

export default ParallaxDivider;
