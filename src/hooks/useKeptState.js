import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';

const kept = new Map(); // memory only

/**
 * useState that is remembered when the visitor goes back or forward to this page (C-135): the page number,
 * search and filter of a list, so it looks as they left it. Opening the page from a link starts fresh.
 */
const useKeptState = (name, initial) => {
  const id = `${useLocation().key}:${name}`;
  const [value, setValue] = useState(() => (kept.has(id) ? kept.get(id) : initial));
  useEffect(() => { kept.set(id, value); }, [id, value]);
  return [value, setValue];
};

export default useKeptState;
