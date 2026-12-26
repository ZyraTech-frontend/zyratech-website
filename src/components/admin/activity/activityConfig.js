/** Activity log types for the admin screens (C-073). Lucide icons only. */
import {
  CheckCircle2, CreditCard, FileEdit, FilePlus, FileX, GraduationCap, KeyRound, LogIn, LogOut, Settings, Shield, UserMinus,
  UserPlus, UserCog, XCircle, AlertCircle, Bell, Database, Activity,
} from 'lucide-react';

export const ACTIVITY_TYPES = {
  login: { label: 'Signed in', icon: LogIn, category: 'auth', tone: 'blue' },
  logout: { label: 'Signed out', icon: LogOut, category: 'auth', tone: 'gray' },
  login_failed: { label: 'Failed sign-in', icon: XCircle, category: 'auth', tone: 'red' },
  password_reset: { label: 'Password changed', icon: KeyRound, category: 'auth', tone: 'amber' },
  user_created: { label: 'Account activated', icon: UserPlus, category: 'users', tone: 'green' },
  user_updated: { label: 'Account edited', icon: UserCog, category: 'users', tone: 'blue' },
  user_deleted: { label: 'Account deactivated', icon: UserMinus, category: 'users', tone: 'red' },
  role_changed: { label: 'Access changed', icon: Shield, category: 'users', tone: 'violet' },
  content_created: { label: 'Created', icon: FilePlus, category: 'content', tone: 'green' },
  content_updated: { label: 'Edited', icon: FileEdit, category: 'content', tone: 'blue' },
  content_deleted: { label: 'Deleted', icon: FileX, category: 'content', tone: 'red' },
  content_published: { label: 'Published', icon: CheckCircle2, category: 'content', tone: 'green' },
  enrollment_created: { label: 'New enrollment', icon: GraduationCap, category: 'enrollments', tone: 'blue' },
  payment_received: { label: 'Payment received', icon: CreditCard, category: 'payments', tone: 'green' },
  refund_processed: { label: 'Refund', icon: CreditCard, category: 'payments', tone: 'amber' },
  settings_changed: { label: 'Settings changed', icon: Settings, category: 'system', tone: 'gray' },
  backup_created: { label: 'Backup', icon: Database, category: 'system', tone: 'gray' },
  error_logged: { label: 'Error', icon: AlertCircle, category: 'system', tone: 'red' },
  notification_sent: { label: 'Notification sent', icon: Bell, category: 'system', tone: 'amber' },
  system: { label: 'System', icon: Activity, category: 'system', tone: 'gray' },
};

export const CATEGORIES = {
  auth: 'Sign-ins',
  users: 'Administrators',
  content: 'Content',
  enrollments: 'Enrollments',
  payments: 'Payments',
  system: 'System',
};

export const TONES = {
  blue: 'bg-[#004fa2]/10 text-[#004fa2]',
  green: 'bg-emerald-50 text-emerald-600',
  red: 'bg-red-50 text-red-600',
  amber: 'bg-amber-50 text-amber-600',
  violet: 'bg-violet-50 text-violet-600',
  gray: 'bg-gray-100 text-gray-500',
};

export const typeOf = (log) => ACTIVITY_TYPES[log?.type] || ACTIVITY_TYPES.system;
