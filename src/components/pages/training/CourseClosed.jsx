/** Shown instead of a course, internship or payment page once its application deadline has passed (C-107). */
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { CalendarX } from 'lucide-react';
import { formatCourseDate } from '../../../utils/courseSchedule';

const CourseClosed = ({ course }) => {
  const navigate = useNavigate();
  return (
    <div className="flex items-center justify-center px-4 py-16 min-h-[60vh]">
      <div role="status" className="w-full max-w-lg rounded-xl border border-amber-200 bg-amber-50 p-6 sm:p-8 text-center">
        <CalendarX className="mx-auto h-10 w-10 text-amber-700" aria-hidden="true" />
        {course.title && <p className="mt-4 text-sm font-medium text-gray-600 break-words">{course.title}</p>}
        <h1 className="mt-1 text-2xl font-bold text-gray-900">Applications are closed</h1>
        {course.applicationDeadline && <p className="mt-2 text-gray-700">The deadline was {formatCourseDate(course.applicationDeadline)}.</p>}
        <div className="mt-6 flex flex-col sm:flex-row justify-center gap-3">
          <button type="button" onClick={() => navigate('/training/programs')} className="cta-btn px-6 py-3 rounded-lg">See open programs</button>
          <button type="button" onClick={() => navigate('/training/contact')} className="px-6 py-3 rounded-lg border-2 border-[#004fa2] text-[#004fa2] font-medium hover:bg-[#004fa2]/10 transition-colors">Contact us</button>
        </div>
      </div>
    </div>
  );
};

export default CourseClosed;
