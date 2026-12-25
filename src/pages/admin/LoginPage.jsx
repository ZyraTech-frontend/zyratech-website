/**
 * Admin Login Page - Complete Authentication Flow
 * 
 * This login page follows the Super Admin's user management logic:
 * 1. Super Admin creates admin → gives temp password
 * 2. Admin logs in with temp password
 * 3. If mustChangePassword → Force Change Password screen
 * 4. If twoFactorEnabled is false → mandatory "Turn on two-factor sign-in" screen (no skip, every
 *    admin including super_admin - a stolen temp password alone must never be enough)
 * 5. After that → Check KYC status
 * 6. If KYC not submitted → KYC Submission screen
 * 7. If KYC pending → info screen (can proceed)
 * 8. If KYC rejected → re-submit screen
 * 9. Only fully verified → dashboard
 */

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { loginUser, changePassword, submitKyc, verify2FACode, recoverTwoFactor, generateTwoFactorSetup, enableTwoFactor, clearError } from '../../store/slices/authSlice';
import authService from '../../services/authService';
import emailNotificationService from '../../services/emailNotificationService';
import {
  ArrowLeft, CheckCircle2, FileCheck, IdCard, KeyRound, LifeBuoy, Lock, LogIn, MailCheck, MapPin, ShieldCheck, Upload,
} from 'lucide-react';
import {
  AuthAlert, AuthButton, AuthField, AuthShell, PasswordChecklist, PasswordField, TextButton,
} from '../../components/admin/auth/AuthKit';
import RecoveryCodes from '../../components/admin/auth/RecoveryCodes';
import LocationHelp, { LOCATION_NOTICE } from '../../components/admin/auth/LocationHelp';
import { locationReason } from '../../services/clientLocation';
import { passwordProblem } from '../../utils/passwordRules';

// ─── STEP 1: Sign in ─────────────────────────────────────────────────
const LoginView = ({
  onSubmit, email, setEmail, password, setPassword, rememberMe, setRememberMe, loading, error, onForgotPassword,
}) => (
  <form onSubmit={onSubmit} className="space-y-5" noValidate>
    <AuthField id="login-email" label="Email address" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" disabled={loading} placeholder="you@zyratechhub.com" />
    <PasswordField
      id="login-password"
      label="Password"
      value={password}
      onChange={(e) => setPassword(e.target.value)}
      autoComplete="current-password"
      disabled={loading}
      right={<TextButton onClick={onForgotPassword}>Forgot password?</TextButton>}
    />
    <label className="flex items-center gap-2.5 text-sm text-gray-600 cursor-pointer select-none">
      <input type="checkbox" checked={rememberMe} onChange={(e) => setRememberMe(e.target.checked)} className="h-4 w-4 rounded border-gray-300 text-[#004fa2] focus:ring-[#004fa2]/30" />
      Remember my email on this device
    </label>
    <p className="flex items-start gap-2 text-xs leading-relaxed text-gray-500"><MapPin size={14} className="mt-0.5 shrink-0" aria-hidden="true" />{LOCATION_NOTICE}</p>
    {error && <AuthAlert>{error}</AuthAlert>}
    {/share your location/i.test(error || '') && <LocationHelp reason={locationReason()} />}
    <AuthButton disabled={!email || !password} loading={loading} loadingText="Signing in…">Sign in</AuthButton>
  </form>
);

// ─── STEP 2: Change the temporary password ───────────────────────────
const ChangePasswordView = ({ user, onSubmit, loading, error }) => {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [problem, setProblem] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const issue = passwordProblem(newPassword)
      || (newPassword !== confirmPassword ? 'The two new passwords are different' : null)
      || (newPassword === currentPassword ? 'Choose a password that is different from the temporary one' : null);
    setProblem(issue || '');
    if (!issue) onSubmit({ currentPassword, newPassword });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      <AuthAlert tone="info">Welcome{user?.name ? `, ${user.name.split(' ')[0]}` : ''}. Replace the temporary password you were given with your own.</AuthAlert>
      <PasswordField id="current-password" label="Temporary password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} autoComplete="current-password" disabled={loading} />
      <PasswordField id="new-password" label="New password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} autoComplete="new-password" disabled={loading} />
      <PasswordField id="confirm-password" label="Type the new password again" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} autoComplete="new-password" disabled={loading} />
      <PasswordChecklist password={newPassword} confirm={confirmPassword} />
      {(problem || error) && <AuthAlert>{problem || error}</AuthAlert>}
      <AuthButton disabled={!currentPassword || !newPassword || !confirmPassword} loading={loading} loadingText="Saving…">Save password</AuthButton>
    </form>
  );
};

// ─── STEP 3: Identity check (KYC) ────────────────────────────────────
// Ghana Card and driver's licence: front AND back (C-078). Passport: the photo page only.
// The API takes `front`, `back` and `documentType`.
const DOC_TYPES = [
  { value: 'national_id', label: 'Ghana Card', twoSided: true },
  { value: 'passport', label: 'Passport', twoSided: false },
  { value: 'drivers_license', label: "Driver's licence", twoSided: true },
];
const MAX_KYC_BYTES = 5 * 1024 * 1024;

/** One upload tile with a small preview of the chosen photo. */
const IdSide = ({ id, label, hint, file, error, onChoose }) => {
  const [preview, setPreview] = useState(null);
  React.useEffect(() => {
    if (!file || !file.type?.startsWith('image/') || typeof URL.createObjectURL !== 'function') { setPreview(null); return undefined; }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL?.(url);
  }, [file]);
  return (
    <div>
      <label htmlFor={id} className="text-sm font-medium text-gray-700">{label}</label>
      <label
        htmlFor={id}
        className={`mt-2 flex aspect-[1.586/1] cursor-pointer flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed text-center transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-[#004fa2]/30 ${file ? 'border-emerald-300 bg-emerald-50/60' : error ? 'border-red-300 bg-red-50/40' : 'border-gray-300 bg-white hover:border-[#004fa2]/40'}`}
      >
        {preview ? (
          <img src={preview} alt={`${label} preview`} className="h-full w-full object-cover" />
        ) : (
          <span className="flex flex-col items-center px-3">
            <span className={`flex h-10 w-10 items-center justify-center rounded-full ${file ? 'bg-emerald-500 text-white' : 'bg-gray-100 text-gray-500'}`}>
              {file ? <FileCheck size={18} aria-hidden="true" /> : <Upload size={18} aria-hidden="true" />}
            </span>
            <span className="mt-2 block max-w-full truncate text-sm font-medium text-gray-900">{file ? file.name : 'Choose a file'}</span>
            <span className="block text-xs text-gray-500">{file ? 'Click to change' : hint}</span>
          </span>
        )}
        <input id={id} type="file" accept="image/jpeg,image/png,application/pdf" className="sr-only" onChange={(e) => onChoose(e.target.files?.[0] || null)} />
      </label>
      {error && <p className="mt-1.5 text-sm text-red-600">{error}</p>}
    </div>
  );
};

const KycView = ({ kycStatus, onSubmit, onSkip, loading, error }) => {
  const [docType, setDocType] = useState('national_id');
  const [files, setFiles] = useState({ front: null, back: null });
  const [errors, setErrors] = useState({});
  const twoSided = DOC_TYPES.find((d) => d.value === docType)?.twoSided;

  if (kycStatus === 'pending') {
    return (
      <div className="space-y-5">
        <AuthAlert tone="info">Your ID is with the super admin for review. You can use the dashboard while you wait.</AuthAlert>
        <AuthButton type="button" onClick={onSkip}>Go to the dashboard</AuthButton>
      </div>
    );
  }

  const choose = (side) => (f) => {
    setErrors((e) => ({ ...e, [side]: '' }));
    if (f && f.size > MAX_KYC_BYTES) {
      setFiles((x) => ({ ...x, [side]: null }));
      setErrors((e) => ({ ...e, [side]: 'That file is bigger than 5 MB. Try a smaller photo or a PDF.' }));
      return;
    }
    setFiles((x) => ({ ...x, [side]: f }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const next = {};
    if (!files.front) next.front = twoSided ? 'Add the front of your card' : 'Add the photo page of your passport';
    if (twoSided && !files.back) next.back = 'Add the back of your card';
    setErrors(next);
    if (Object.keys(next).length) return;
    const formData = new FormData();
    formData.append('documentType', docType);
    formData.append('front', files.front);
    if (twoSided) formData.append('back', files.back);
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      {kycStatus === 'rejected' && <AuthAlert>Your last ID couldn't be accepted. Please send clear photos of a valid ID.</AuthAlert>}

      <fieldset>
        <legend className="text-sm font-medium text-gray-700">Type of ID</legend>
        <div className="mt-2 grid grid-cols-3 gap-2">
          {DOC_TYPES.map((d) => (
            <label key={d.value} className={`cursor-pointer rounded-2xl border px-3 py-3 text-center text-sm transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-[#004fa2]/30 ${docType === d.value ? 'border-[#004fa2] bg-[#004fa2]/5 font-medium text-[#004fa2]' : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'}`}>
              <input type="radio" name="docType" value={d.value} checked={docType === d.value} onChange={() => { setDocType(d.value); setErrors({}); }} className="sr-only" />
              {d.label}
            </label>
          ))}
        </div>
      </fieldset>

      <div className={`grid gap-3 ${twoSided ? 'sm:grid-cols-2' : ''}`}>
        <IdSide id="kyc-front" label={twoSided ? 'Front of the card' : 'Passport photo page'} hint="JPG, PNG or PDF, up to 5 MB" file={files.front} error={errors.front} onChoose={choose('front')} />
        {twoSided && <IdSide id="kyc-back" label="Back of the card" hint="JPG, PNG or PDF, up to 5 MB" file={files.back} error={errors.back} onChoose={choose('back')} />}
      </div>

      <p className="flex gap-2 text-xs text-gray-500"><Lock size={14} className="shrink-0" aria-hidden="true" />Make sure all four corners and the text are clear. Your ID is stored privately, not on the public website.</p>

      {error && <AuthAlert>{error}</AuthAlert>}
      <AuthButton loading={loading} loadingText="Sending…">Send for review</AuthButton>
      <div className="text-center"><TextButton onClick={onSkip}>Do this later</TextButton></div>
    </form>
  );
};

// ─── Forgot password ─────────────────────────────────────────────────
const ForgotPasswordView = ({ onBack, onSubmit, email, setEmail, loading, sent, error }) => {
  if (sent) {
    return (
      <div className="space-y-5">
        <div className="rounded-2xl bg-white p-5 ring-1 ring-gray-200">
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-50 text-emerald-600"><MailCheck size={20} aria-hidden="true" /></span>
          <p className="mt-3 font-medium text-gray-900">Check your email</p>
          <p className="mt-1 text-sm text-gray-500">If <span className="font-medium text-gray-700">{email}</span> has an admin account, a reset link is on its way. It works for 1 hour. Look in spam if it doesn't arrive.</p>
        </div>
        <button type="button" onClick={onBack} className="inline-flex items-center gap-2 text-sm font-medium text-[#004fa2] hover:underline outline-none focus-visible:underline"><ArrowLeft size={16} aria-hidden="true" />Back to sign in</button>
      </div>
    );
  }
  return (
    <form onSubmit={onSubmit} className="space-y-5" noValidate>
      <AuthField id="forgot-email" label="Email address" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" disabled={loading} placeholder="you@zyratechhub.com" />
      {error && <AuthAlert>{error}</AuthAlert>}
      <AuthButton disabled={!email} loading={loading} loadingText="Sending…">Send reset link</AuthButton>
      <button type="button" onClick={onBack} className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-800 outline-none focus-visible:underline"><ArrowLeft size={16} aria-hidden="true" />Back to sign in</button>
    </form>
  );
};

// ─── Two-step code ───────────────────────────────────────────────────
const TwoFactorView = ({ onBack, onLostPhone, onSubmit, code, setCode, loading, error }) => (
  <form onSubmit={onSubmit} className="space-y-5" noValidate>
    <AuthField
      id="2fa-code"
      label="6-digit code"
      inputMode="numeric"
      value={code}
      onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
      autoComplete="one-time-code"
      disabled={loading}
      placeholder="000000"
      hint="From your authenticator app"
    />
    {error && <AuthAlert>{error}</AuthAlert>}
    <AuthButton disabled={code.length !== 6} loading={loading} loadingText="Checking…">Verify</AuthButton>
    <div className="flex flex-wrap items-center justify-between gap-3">
      <button type="button" onClick={onBack} className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-800 outline-none focus-visible:underline"><ArrowLeft size={16} aria-hidden="true" />Back to sign in</button>
      <TextButton onClick={onLostPhone}>Can&apos;t use your phone?</TextButton>
    </div>
  </form>
);

// ─── Recovery code (C-100) ───────────────────────────────────────────
const RECOVER_CHOICES = [
  { value: true, label: 'I lost it or have a new one', hint: 'Set up your new phone next. Your old phone and old codes stop working.' },
  { value: false, label: "I just don't have it with me", hint: 'Sign in once. This code is then used up.' },
];

const RecoverView = ({ onBack, onSubmit, loading, error }) => {
  const [code, setCode] = useState('');
  const [replaceDevice, setReplaceDevice] = useState(true);
  return (
    <form onSubmit={(e) => { e.preventDefault(); onSubmit({ recoveryCode: code, replaceDevice }); }} className="space-y-5" noValidate>
      <AuthField
        id="recovery-code"
        label="Recovery code"
        value={code}
        onChange={(e) => setCode(e.target.value.toUpperCase())}
        maxLength={20}
        autoComplete="off"
        autoCapitalize="characters"
        spellCheck={false}
        disabled={loading}
        placeholder="XXXX-XXXX-XXXX"
        hint="One of the 10 codes you saved"
      />
      <fieldset>
        <legend className="text-sm font-medium text-gray-700">What happened to your phone?</legend>
        <div className="mt-2 space-y-2">
          {RECOVER_CHOICES.map((c) => (
            <label key={c.label} className={`flex cursor-pointer gap-3 rounded-2xl border bg-white p-4 transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-[#004fa2]/30 ${replaceDevice === c.value ? 'border-[#004fa2]' : 'border-gray-200 hover:border-gray-300'}`}>
              <input type="radio" name="replace-device" checked={replaceDevice === c.value} onChange={() => setReplaceDevice(c.value)} className="mt-0.5 h-4 w-4 shrink-0 text-[#004fa2]" />
              <span>
                <span className="block text-sm font-medium text-gray-900">{c.label}</span>
                <span className="block text-xs text-gray-500">{c.hint}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      {error && <AuthAlert>{error}</AuthAlert>}
      <AuthButton disabled={code.replace(/[\s-]/g, '').length !== 12} loading={loading} loadingText="Checking…">Continue</AuthButton>
      <p className="text-sm text-gray-500">No recovery codes left? Ask a super admin to reset your two-factor sign-in.</p>
      <button type="button" onClick={onBack} className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-800 outline-none focus-visible:underline"><ArrowLeft size={16} aria-hidden="true" />Use my authenticator app</button>
    </form>
  );
};

/** Shown once: after setup, and at the first sign-in of an admin who has no codes yet. */
const SaveCodesView = ({ codes, email, onDone }) => {
  const [saved, setSaved] = useState(false);
  return (
    <div className="space-y-5">
      <RecoveryCodes codes={codes} email={email} />
      <label className="flex cursor-pointer select-none items-center gap-2.5 text-sm text-gray-700">
        <input type="checkbox" checked={saved} onChange={(e) => setSaved(e.target.checked)} className="h-4 w-4 rounded border-gray-300 text-[#004fa2] focus:ring-[#004fa2]/30" />
        I&apos;ve saved these codes
      </label>
      <AuthButton type="button" onClick={onDone} disabled={!saved}>Continue</AuthButton>
    </div>
  );
};

// ─── Mandatory two-factor setup (every admin, no skip) ───────────────
const SetupTwoFactorView = ({ setup, onGenerate, onSubmit, code, setCode, loading, error }) => {
  const askedRef = React.useRef(false);
  useEffect(() => {
    if (askedRef.current) return;
    askedRef.current = true;
    onGenerate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <form onSubmit={onSubmit} className="space-y-5" noValidate>
      <p className="text-sm text-gray-600">
        Zyra Tech Hub now requires two-factor sign-in for every admin account. Scan this code with an authenticator
        app (Google Authenticator, Authy, 1Password, etc.), then enter the 6-digit code it shows.
      </p>

      {!setup ? (
        <div className="flex items-center justify-center py-8 text-sm text-gray-500">Preparing your QR code…</div>
      ) : (
        <div className="flex flex-col items-center gap-3 rounded-2xl bg-gray-50 p-5 ring-1 ring-gray-200">
          {setup.qrCode && <img src={setup.qrCode} alt="Scan with your authenticator app" className="h-44 w-44 rounded-lg bg-white p-2 ring-1 ring-gray-200" />}
          {setup.secret && (
            <p className="text-center text-xs text-gray-500">
              Can't scan it? Enter this key manually: <span className="font-mono font-medium text-gray-700 break-all">{setup.secret}</span>
            </p>
          )}
        </div>
      )}

      <AuthField
        id="2fa-setup-code"
        label="6-digit code"
        inputMode="numeric"
        value={code}
        onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
        autoComplete="one-time-code"
        disabled={loading || !setup}
        placeholder="000000"
        hint="From your authenticator app"
      />
      {error && <AuthAlert>{error}</AuthAlert>}
      <AuthButton disabled={code.length !== 6 || !setup} loading={loading} loadingText="Turning it on…">Turn on two-factor sign-in</AuthButton>
    </form>
  );
};

// ═════════════════════════════════════════════════════════════════════
// ─── MAIN LOGIN PAGE COMPONENT ──────────────────────────────────────
// ═════════════════════════════════════════════════════════════════════
// Every admin must have 2FA on and (once past that) complete KYC before reaching the dashboard - in that order:
// a stolen password alone should never be enough, even to get to the identity-check step. super_admin is not
// exempt from 2FA (only from KYC, which was already the rule before this).
const decideNextView = (loggedUser) => {
  if (loggedUser?.mustChangePassword) return 'change_password';
  if (!loggedUser?.twoFactorEnabled) return 'setup_2fa';
  if (loggedUser?.role !== 'super_admin' && (loggedUser?.kycStatus === 'not_submitted' || loggedUser?.kycStatus === 'rejected')) return 'kyc';
  return 'dashboard';
};

const LoginPage = () => {
  // ─── All state declarations (hooks MUST come first, before any returns) ───
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [view, setView] = useState('login'); // 'login' | 'forgot' | 'change_password' | 'setup_2fa' | 'kyc' | '2fa' | 'recover' | 'save_codes'
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotSent, setForgotSent] = useState(false);
  const [forgotLoading, setForgotLoading] = useState(false);
  const [forgotError, setForgotError] = useState(null);
  const [twoFactorCode, setTwoFactorCode] = useState('');
  const [twoFactorLoading, setTwoFactorLoading] = useState(false);
  const [twoFactorError, setTwoFactorError] = useState(null);
  const [setupCode, setSetupCode] = useState('');
  const [newCodes, setNewCodes] = useState(null); // { codes, user }; kept in memory only
  const [loginSuccess, setLoginSuccess] = useState(false);

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const {
    user, loading, error, isAuthenticated,
    passwordChangeLoading, passwordChangeError,
    kycLoading, kycError,
    twoFactorSetup, twoFactorSetupLoading, twoFactorSetupError
  } = useSelector((state) => state.auth);

  // ─── Load remembered email (hook MUST be before any conditional returns) ───
  useEffect(() => {
    const remembered = localStorage.getItem('zyra_remember_email');
    if (remembered) {
      setEmail(remembered);
      setRememberMe(true);
    }
  }, []);

  // ─── After login, check if we need password change, 2FA setup or KYC ───
  useEffect(() => {
    if (isAuthenticated && user && view === 'login') {
      const next = decideNextView(user);
      if (next === 'dashboard') setLoginSuccess(true);
      else setView(next);
    }
  }, [isAuthenticated, user, view]);

  // ─── Navigate to dashboard when everything is ready ───
  useEffect(() => {
    if (loginSuccess) {
      const timer = setTimeout(() => {
        navigate('/admin/dashboard');
      }, 800);
      return () => clearTimeout(timer);
    }
  }, [loginSuccess, navigate]);

  // ─── Handlers ─────────────────────────────────────────────
  const handleLogin = async (e) => {
    e.preventDefault();

    if (rememberMe) {
      localStorage.setItem('zyra_remember_email', email);
    } else {
      localStorage.removeItem('zyra_remember_email');
    }

    const result = await dispatch(loginUser({ email, password }));
    if (result.payload && !result.error) {
      if (result.payload.requires2FA) {
        setView('2fa');
        return;
      }
      const next = decideNextView(result.payload.user);
      if (next === 'dashboard') setLoginSuccess(true);
      else setView(next);
    }
  };

  const goNext = (signedInUser) => {
    const next = decideNextView(signedInUser);
    if (next === 'dashboard') setLoginSuccess(true);
    else setView(next);
  };

  // C-100: an admin with no recovery codes gets them now, with the app code just typed.
  // If that fails, sign-in still goes on; My profile can make them later.
  const saveCodesThenNext = async (signedInUser, appCode) => {
    if (signedInUser?.recoveryCodesLeft === 0) {
      try {
        const codes = await authService.createRecoveryCodes(appCode);
        if (codes.length) {
          setNewCodes({ codes, user: signedInUser });
          setView('save_codes');
          return;
        }
      } catch { /* carry on signing in */ }
    }
    goNext(signedInUser);
  };

  const handleRecover = async (values) => {
    setTwoFactorLoading(true);
    setTwoFactorError(null);
    const result = await dispatch(recoverTwoFactor(values));
    setTwoFactorLoading(false);
    if (result.payload && !result.error) goNext(result.payload.user);
    else setTwoFactorError(result.payload || 'That recovery code is wrong or already used');
  };

  const handleTwoFactorSubmit = async (e) => {
    e.preventDefault();
    setTwoFactorLoading(true);
    setTwoFactorError(null);
    const result = await dispatch(verify2FACode({ code: twoFactorCode }));
    if (result.payload && !result.error) await saveCodesThenNext(result.payload.user, twoFactorCode);
    setTwoFactorLoading(false);
    if (result.error) {
      setTwoFactorError(result.payload || 'Invalid verification code.');
    }
  };

  const handlePasswordChange = async ({ currentPassword, newPassword }) => {
    const result = await dispatch(changePassword({ currentPassword, newPassword }));
    if (result.payload && !result.error) {
      const next = decideNextView(result.payload.user);
      if (next === 'dashboard') setLoginSuccess(true);
      else setView(next);
    }
  };

  const handleTwoFactorSetupGenerate = () => {
    dispatch(generateTwoFactorSetup());
  };

  const handleTwoFactorSetupSubmit = async (e) => {
    e.preventDefault();
    const result = await dispatch(enableTwoFactor(setupCode));
    if (result.payload && !result.error) {
      await saveCodesThenNext(result.payload.user, setupCode);
    } else {
      setSetupCode('');
    }
  };

  const handleKycSubmit = async (formData) => {
    const result = await dispatch(submitKyc(formData));
    if (result.payload && !result.error) {
      // KYC submitted — allow user to proceed
      setLoginSuccess(true);
    }
  };

  const handleKycSkip = () => {
    setLoginSuccess(true);
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    setForgotLoading(true);
    setForgotError(null);
    try {
      await authService.forgotPassword(forgotEmail);
      
      // Send password reset email confirmation
      try {
        await emailNotificationService.sendPasswordResetEmail(forgotEmail);
      } catch (emailError) {
        console.error('Failed to send password reset email:', emailError);
        // Don't fail if email fails
      }

      setForgotSent(true);
    } catch (err) {
      setForgotError(err.userMessage || 'Failed to send reset instructions. Please check your email and try again.');
    } finally {
      setForgotLoading(false);
    }
  };

  const switchToForgot = () => {
    dispatch(clearError());
    setForgotError(null);
    setView('forgot');
    setForgotEmail(email);
    setForgotSent(false);
  };

  const switchToLogin = () => {
    dispatch(clearError());
    setTwoFactorError(null);
    setView('login');
  };

  // ─── Title for each step ───
  const HEADERS = {
    login: { title: 'Welcome back', subtitle: 'Sign in to the Zyra Tech Hub admin.', icon: LogIn },
    '2fa': { title: 'Check it\'s you', subtitle: 'Enter the 6-digit code from your authenticator app.', icon: ShieldCheck },
    recover: { title: 'Sign in without your phone', subtitle: 'Use one of your recovery codes.', icon: LifeBuoy },
    save_codes: { title: 'Save your recovery codes', subtitle: 'If you lose your phone, one of these gets you back in. Each works once.', icon: KeyRound },
    change_password: { title: 'Set your password', subtitle: 'One last step before your first sign-in.', icon: KeyRound },
    setup_2fa: { title: 'Turn on two-factor sign-in', subtitle: 'Required for every admin account before you can continue.', icon: ShieldCheck },
    kyc: { title: 'Verify your identity', subtitle: 'Send clear photos of your ID (both sides of a card) so the super admin can confirm your account.', icon: IdCard },
    forgot: { title: 'Reset your password', subtitle: "Enter your email and we'll send you a link to set a new password.", icon: KeyRound },
  };

  if (loginSuccess) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#004fa2] px-6 text-center text-white" role="status">
        <div>
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-white/15"><CheckCircle2 size={32} aria-hidden="true" /></span>
          <p className="mt-5 text-2xl font-semibold">Signed in</p>
          <p className="mt-1 text-white/70">Opening your dashboard…</p>
        </div>
      </div>
    );
  }

  const header = HEADERS[view] || HEADERS.login;

  return (
    <AuthShell
      title={header.title}
      subtitle={header.subtitle}
      icon={header.icon}
      footer={view === 'login' ? <>Admin accounts are created by a super admin. <a href="mailto:info@zyratechhub.com" className="font-medium text-[#004fa2] hover:underline">Need help?</a></> : null}
    >
      {view === 'login' && (
        <LoginView
          onSubmit={handleLogin}
          email={email}
          setEmail={setEmail}
          password={password}
          setPassword={setPassword}
          rememberMe={rememberMe}
          setRememberMe={setRememberMe}
          loading={loading}
          error={error}
          onForgotPassword={switchToForgot}
        />
      )}
      {view === '2fa' && (
        <TwoFactorView onBack={switchToLogin} onLostPhone={() => { setTwoFactorError(null); setView('recover'); }} onSubmit={handleTwoFactorSubmit} code={twoFactorCode} setCode={setTwoFactorCode} loading={twoFactorLoading} error={twoFactorError} />
      )}
      {view === 'recover' && (
        <RecoverView onBack={() => { setTwoFactorError(null); setView('2fa'); }} onSubmit={handleRecover} loading={twoFactorLoading} error={twoFactorError} />
      )}
      {view === 'save_codes' && newCodes && (
        <SaveCodesView codes={newCodes.codes} email={newCodes.user?.email} onDone={() => { setNewCodes(null); goNext(newCodes.user); }} />
      )}
      {view === 'forgot' && (
        <ForgotPasswordView onBack={switchToLogin} onSubmit={handleForgotPassword} email={forgotEmail} setEmail={setForgotEmail} loading={forgotLoading} sent={forgotSent} error={forgotError} />
      )}
      {view === 'change_password' && (
        <ChangePasswordView user={user} onSubmit={handlePasswordChange} loading={passwordChangeLoading} error={passwordChangeError} />
      )}
      {view === 'setup_2fa' && (
        <SetupTwoFactorView
          setup={twoFactorSetup}
          onGenerate={handleTwoFactorSetupGenerate}
          onSubmit={handleTwoFactorSetupSubmit}
          code={setupCode}
          setCode={setSetupCode}
          loading={twoFactorSetupLoading}
          error={twoFactorSetupError}
        />
      )}
      {view === 'kyc' && (
        <KycView kycStatus={user?.kycStatus} onSubmit={handleKycSubmit} onSkip={handleKycSkip} loading={kycLoading} error={kycError} />
      )}
    </AuthShell>
  );
};

export default LoginPage;
