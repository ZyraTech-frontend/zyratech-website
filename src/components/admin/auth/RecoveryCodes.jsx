/**
 * The 10 one-time recovery codes (C-100), shown once after setup, at the first sign-in after this
 * feature, and when new ones are made on My profile. They are never stored in the browser.
 */
import React, { useState } from 'react';
import { Check, Copy, Download } from 'lucide-react';
import { AuthAlert } from './AuthKit';

const fileText = (codes, email) => [
  'Zyra Tech Hub admin - recovery codes',
  email ? `Account: ${email}` : null,
  `Created: ${new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}`,
  '',
  'Each code works once. Keep them somewhere safe, not on the phone you sign in with.',
  '',
  ...codes,
  '',
].filter((l) => l !== null).join('\r\n');

const chip = 'inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:border-[#004fa2]/40 hover:text-[#004fa2] outline-none focus-visible:ring-2 focus-visible:ring-[#004fa2]/30 transition-colors';

const RecoveryCodes = ({ codes, email }) => {
  const [copied, setCopied] = useState(false);
  const [copyFailed, setCopyFailed] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(codes.join('\n'));
      setCopied(true);
      setCopyFailed(false);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopyFailed(true);
    }
  };

  const download = () => {
    const url = URL.createObjectURL(new Blob([fileText(codes, email)], { type: 'text/plain' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'zyra-admin-recovery-codes.txt';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <div className="space-y-4">
      <AuthAlert tone="warn">You won&apos;t see these codes again. Keep them somewhere safe, not on the phone you sign in with.</AuthAlert>
      <ol aria-label="Recovery codes" className="grid grid-cols-1 gap-x-6 gap-y-2.5 rounded-2xl bg-white p-5 ring-1 ring-gray-200 sm:grid-cols-2">
        {codes.map((c) => <li key={c} className="text-center font-mono text-[15px] text-gray-900">{c}</li>)}
      </ol>
      <div className="flex gap-2">
        <button type="button" onClick={download} className={chip}><Download size={16} aria-hidden="true" />Download</button>
        <button type="button" onClick={copy} className={chip}>
          {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}{copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      {copyFailed && <p role="alert" className="text-sm text-red-600">Couldn&apos;t copy. Download them or write them down.</p>}
    </div>
  );
};

export default RecoveryCodes;
