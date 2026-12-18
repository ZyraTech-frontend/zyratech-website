/** Status and package settings for the admin Projects screens (C-072). Lucide icons only. */
import {
  Archive, Building2, CheckCircle2, Clock, FilePen, GraduationCap, Globe, XCircle,
} from 'lucide-react';

export const REQUEST_STATUS = {
  pending: { label: 'Pending', icon: Clock, pill: 'bg-amber-50 text-amber-700', dot: 'bg-amber-400' },
  approved: { label: 'Approved', icon: CheckCircle2, pill: 'bg-emerald-50 text-emerald-700', dot: 'bg-emerald-500' },
  rejected: { label: 'Rejected', icon: XCircle, pill: 'bg-red-50 text-red-600', dot: 'bg-red-500' },
};

export const PACKAGE = {
  'student-projects': { label: 'Student', icon: GraduationCap },
  'business-projects': { label: 'Business', icon: Building2 },
  enterprise: { label: 'Enterprise', icon: Globe },
};

export const PROJECT_STATUS = {
  published: { label: 'Published', icon: Globe, pill: 'bg-emerald-50 text-emerald-700', dot: 'bg-emerald-500' },
  draft: { label: 'Draft', icon: FilePen, pill: 'bg-gray-100 text-gray-600', dot: 'bg-gray-400' },
  archived: { label: 'Archived', icon: Archive, pill: 'bg-gray-100 text-gray-500', dot: 'bg-gray-300' },
};
