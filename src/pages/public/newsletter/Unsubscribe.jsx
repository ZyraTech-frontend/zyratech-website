import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import useSEO from '../../../hooks/useSEO';
import newsletterService from '../../../services/newsletterService';
import { EmptyState, ErrorState } from '../../../components/states';

// One-click unsubscribe from the link in our newsletter emails (C-050).
// The person confirms with a button, so email security scanners that open links do not unsubscribe them.
const NewsletterUnsubscribe = () => {
  const [params] = useSearchParams();
  const email = (params.get('email') || '').trim();
  const token = (params.get('token') || '').trim();
  const [status, setStatus] = useState('ready'); // ready | sending | done | error
  const [error, setError] = useState(null);

  useSEO({
    title: 'Unsubscribe from our newsletter',
    description: 'Stop receiving the Zyra Tech Hub newsletter.',
    url: '/newsletter/unsubscribe',
  });

  const unsubscribe = async () => {
    setStatus('sending');
    setError(null);
    try {
      await newsletterService.unsubscribe(email, token);
      setStatus('done');
    } catch (err) {
      setError(err);
      setStatus('error');
    }
  };

  let body;
  if (!email || !token) {
    body = (
      <EmptyState
        message="This unsubscribe link is incomplete. Please use the Unsubscribe link at the bottom of one of our emails."
        actionLabel="Go to the home page"
        onAction={() => { window.location.href = '/'; }}
      />
    );
  } else if (status === 'done') {
    body = (
      <div className="text-center" role="status">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">You are unsubscribed</h1>
        <p className="text-gray-600 mb-6"><strong>{email}</strong> will no longer receive our newsletter.</p>
        <Link to="/" className="text-[#004fa2] font-semibold hover:underline">Back to the home page</Link>
      </div>
    );
  } else if (status === 'error') {
    body = <ErrorState error={error} onRetry={unsubscribe} />;
  } else {
    body = (
      <div className="text-center">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Unsubscribe from our newsletter?</h1>
        <p className="text-gray-600 mb-6"><strong>{email}</strong> will stop receiving the Zyra Tech Hub newsletter.</p>
        <button
          type="button"
          onClick={unsubscribe}
          disabled={status === 'sending'}
          className="px-6 py-3 rounded-lg font-semibold bg-[#004fa2] text-white hover:bg-[#003d7a] disabled:opacity-60"
        >
          {status === 'sending' ? 'Unsubscribing…' : 'Unsubscribe'}
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="max-w-md w-full bg-white rounded-xl shadow p-8">{body}</div>
    </div>
  );
};

export default NewsletterUnsubscribe;
