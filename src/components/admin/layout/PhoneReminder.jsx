import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Phone } from 'lucide-react';
import { useAuth } from '../../../hooks/useAuth';

/** Asks a regular admin to add their own phone number until they do; nobody else can add it for them (C-118). */
const PhoneReminder = () => {
  const { user } = useAuth();
  const { pathname } = useLocation();
  // undefined = this sign-in didn't say, so don't nag
  if (user?.role !== 'admin' || user.phone === undefined || user.phone?.trim() || pathname === '/admin/profile') return null;
  return (
    <div role="status" className="mb-5 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl bg-amber-50 px-5 py-3 text-sm text-amber-900">
      <Phone size={18} className="shrink-0" aria-hidden="true" />
      <p className="min-w-0 flex-1 basis-48">Please add your phone number, so the team can reach you.</p>
      <Link to="/admin/profile" className="rounded-full font-medium text-[#004fa2] underline outline-none focus-visible:ring-2 focus-visible:ring-[#004fa2]/30">Add it in My profile</Link>
    </div>
  );
};

export default PhoneReminder;
