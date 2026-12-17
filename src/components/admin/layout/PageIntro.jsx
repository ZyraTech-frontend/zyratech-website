import { useContext } from 'react';
import { createPortal } from 'react-dom';
import { IntroContext } from './introContext';

/**
 * Puts a page's intro (title, greeting, page buttons) above the section rail and the page,
 * so the rail starts level with the first cards. Outside AdminLayout it just renders in place.
 */
const PageIntro = ({ children }) => {
  const target = useContext(IntroContext);
  return target ? createPortal(children, target) : children;
};

export default PageIntro;
