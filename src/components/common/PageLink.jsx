import React from 'react';
import { Link } from 'react-router-dom';

/** A page on this website, or another site in a new tab. */
const PageLink = ({ to, state, children, ...rest }) => (
  /^https:/i.test(to)
    ? <a href={to} target="_blank" rel="noopener noreferrer" {...rest}>{children}</a>
    : <Link to={to || '/'} state={state} {...rest}>{children}</Link>
);

export default PageLink;
