/**
 * Recovery Codes Modal - Display 2FA Recovery Codes (Shown ONCE)
 * Tier 1: Industry-standard recovery mechanism (Google, GitHub, AWS pattern)
 * 
 * Features:
 * - Display 10 one-time recovery codes
 * - Download as text file
 * - Print codes
 * - Copy to clipboard
 * - Warning that codes are shown ONCE
 */

import React, { useState } from 'react';
import { Download, Printer, Copy, CheckCircle2, AlertTriangle, X } from 'lucide-react';

const RecoveryCodesModal = ({ codes, onClose, onConfirm }) => {
  const [copied, setCopied] = useState(false);
  const [confirmed, setConfirmed] = useState(false);

  const handleCopy = () => {
    const text = codes.join('\n');
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const text = `Zyra Tech Hub - 2FA Recovery Codes
Generated: ${new Date().toLocaleString()}

IMPORTANT: Save these codes in a safe place. Each code can only be used once.

${codes.map((code, i) => `${i + 1}. ${code}`).join('\n')}

If you lose access to your authenticator app, you can use one of these codes to log in.
After using a code, it will be marked as used and cannot be used again.`;

    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `zyratech-recovery-codes-${Date.now()}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <html>
        <head>
          <title>Zyra Tech Hub - Recovery Codes</title>
          <style>
            body { font-family: system-ui, -apple-system, sans-serif; padding: 40px; max-width: 600px; margin: 0 auto; }
            h1 { font-size: 24px; margin-bottom: 10px; }
            .warning { background: #fef3c7; border: 1px solid #f59e0b; border-radius: 8px; padding: 16px; margin: 20px 0; }
            .codes { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin: 24px 0; }
            .code { font-family: 'Courier New', monospace; font-size: 16px; font-weight: bold; background: #f3f4f6; padding: 12px; border-radius: 6px; }
            .footer { margin-top: 40px; font-size: 12px; color: #6b7280; border-top: 1px solid #e5e7eb; padding-top: 20px; }
            @media print {
              body { padding: 20px; }
              .warning { break-inside: avoid; }
              .codes { break-inside: avoid; }
            }
          </style>
        </head>
        <body>
          <h1>Zyra Tech Hub - 2FA Recovery Codes</h1>
          <p>Generated: ${new Date().toLocaleString()}</p>
          
          <div class="warning">
            <strong>⚠️ IMPORTANT:</strong> Save these codes in a safe place. Each code can only be used once to log in if you lose access to your authenticator app.
          </div>

          <div class="codes">
            ${codes.map((code, i) => `<div class="code">${i + 1}. ${code}</div>`).join('')}
          </div>

          <div class="footer">
            <p><strong>How to use:</strong></p>
            <ul>
              <li>When logging in, if you don't have your authenticator app, click "Use recovery code instead"</li>
              <li>Enter one of these codes</li>
              <li>That code will be marked as used and cannot be used again</li>
              <li>You can generate new codes anytime from your profile settings</li>
            </ul>
          </div>
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="relative w-full max-w-2xl rounded-2xl bg-white shadow-xl">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-gray-200 p-6">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Save Your Recovery Codes</h2>
            <p className="mt-1 text-sm text-gray-600">These codes will not be shown again</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-500"
          >
            <X size={20} />
          </button>
        </div>

        {/* Warning */}
        <div className="border-l-4 border-amber-500 bg-amber-50 p-4 mx-6 mt-6">
          <div className="flex gap-3">
            <AlertTriangle className="h-5 w-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-medium text-amber-900">Save these codes now</p>
              <p className="mt-1 text-sm text-amber-700">
                Each code can only be used once. If you lose access to your authenticator app, you can use one of these codes to log in.
                Store them in a secure password manager or print them and keep them safe.
              </p>
            </div>
          </div>
        </div>

        {/* Recovery Codes */}
        <div className="p-6">
          <div className="grid grid-cols-2 gap-3 rounded-lg bg-gray-50 p-4 ring-1 ring-gray-200">
            {codes.map((code, index) => (
              <div
                key={index}
                className="rounded-md bg-white px-4 py-3 font-mono text-sm font-semibold text-gray-900 ring-1 ring-gray-200"
              >
                {index + 1}. {code}
              </div>
            ))}
          </div>

          {/* Action Buttons */}
          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-2 rounded-lg bg-gray-100 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-200"
            >
              <Download size={16} />
              Download
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-2 rounded-lg bg-gray-100 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-200"
            >
              <Printer size={16} />
              Print
            </button>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-2 rounded-lg bg-gray-100 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-200"
            >
              {copied ? <CheckCircle2 size={16} className="text-emerald-600" /> : <Copy size={16} />}
              {copied ? 'Copied!' : 'Copy All'}
            </button>
          </div>

          {/* Confirmation Checkbox */}
          <label className="mt-6 flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={confirmed}
              onChange={(e) => setConfirmed(e.target.checked)}
              className="mt-1 h-4 w-4 rounded border-gray-300 text-[#004fa2] focus:ring-[#004fa2]/30"
            />
            <span className="text-sm text-gray-700">
              I have saved these codes in a secure location. I understand they will not be shown again.
            </span>
          </label>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 border-t border-gray-200 bg-gray-50 px-6 py-4 rounded-b-2xl">
          <button
            type="button"
            onClick={onConfirm}
            disabled={!confirmed}
            className="rounded-lg bg-[#004fa2] px-6 py-2.5 text-sm font-medium text-white hover:bg-[#003d82] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            I've Saved My Codes
          </button>
        </div>
      </div>
    </div>
  );
};

export default RecoveryCodesModal;
