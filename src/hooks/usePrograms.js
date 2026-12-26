import trainingService from '../services/trainingService';
import { usePublicPage } from './usePageCache';

const NONE = [];

/** The live courses of one level (basic, advanced, matured, internship, intermediate). */
const usePrograms = (category) => {
  const { data, loading, error, reload } = usePublicPage(`courses:${category}`, async () => {
    const courses = await trainingService.getCoursesByCategory(category, { limit: 100 });
    return Array.isArray(courses) ? courses : [];
  });
  return { programs: data || NONE, loading, error, reload };
};

export default usePrograms;
