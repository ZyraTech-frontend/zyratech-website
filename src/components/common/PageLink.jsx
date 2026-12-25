import React from 'react';
import { Link } from 'react-router-dom';

/** A page on this website, a place on the same page (#name), or another site in a new tab. */
const PageLink = ({ to, state, children, ...rest }) => (
  to?.startsWith('#') ? <a href={to} {...rest}>{children}</a> :
  /^https:/i.test(to)
    ? <a href={to} target="_blank" rel="noopener noreferrer" {...rest}>{children}</a>
    : <Link to={to || '/'} state={state} {...rest}>{children}</Link>
);

export default PageLink;
