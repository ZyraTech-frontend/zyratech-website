import React from 'react';
import { coursePriceInfo } from '../../utils/courseSchedule';

// Course price with any festive discount (C-065): discounted price, old price crossed out, "% off".
const CoursePrice = ({ course, className = 'text-xl font-bold text-[#004fa2]' }) => {
  const info = coursePriceInfo(course);
  if (!info.pay) return null;
  return (
    <div>
      <div className={className}>{info.pay}</div>
      {info.percent > 0 && (
        <div className="text-xs mt-0.5">
          <span className="text-gray-400 line-through mr-1">{info.was}</span>
          <span className="font-semibold text-red-600">{info.percent}% off</span>
        </div>
      )}
    </div>
  );
};

export default CoursePrice;
