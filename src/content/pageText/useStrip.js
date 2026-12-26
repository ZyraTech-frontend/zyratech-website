import SHARED from './shared';
import useSection from './useSection';

const FIELDS = Object.entries(SHARED.sections.strips.fields);

/** The strip pictures between sections (C-127): give the built-in picture, get the one an admin chose instead. */
const useStrip = (builtIn) => {
  const chosen = useSection(SHARED, 'strips');
  const field = FIELDS.find(([, f]) => f.value === builtIn)?.[0];
  return (field && chosen[field]) || builtIn;
};

export default useStrip;
