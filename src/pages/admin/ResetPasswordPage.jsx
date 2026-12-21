/**
 * Password Reset Page
 * Users click the reset link from their email and land here to set a new password
 * 
 * URL: /reset-password?token=ABC123...
 */

import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { Lock, AlertCircle, CheckCircle, ArrowLeft } from 'lucide-react';
import { AuthAlert, AuthButton, AuthShell, PasswordChecklist, PasswordField } from '../../components/admin/auth/AuthKit';
import { passwordProblem } from '../../utils/passwordRules';
import { useDispatch } from 'react-redux';
import { addNotification } from '../../store/slices/uiSlice';
import authService from '../../services/authService';
import useSEO from '../../hooks/useSEO';

const ResetPasswordPage = () => {
  useSEO({
    title: 'Reset Your Password',
    description: 'Set a new password for your ZyraTech Hub account.',
    url: '/reset-password',
    keywords: 'reset password, forgot password, account recovery'
  });

  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errors, setErrors] = useState({});

  // Same rules as the API (utils/passwordRules)
  const validatePassword = (pwd) => {
    const problem = passwordProblem(pwd);
    return problem ? { password: problem } : {};
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});

    // Validate inputs
    const newErrors = validatePassword(password);

    if (!confirmPassword) {
      newErrors.confirmPassword = 'Type the new password again';
    } else if (password !== confirmPassword) {
      newErrors.confirmPassword = 'The two passwords are different';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    if (!token) {
      dispatch(addNotification({
        message: 'Invalid or expired reset link. Please request a new password reset.',
        type: 'error'
      }));
      return;
    }

    setLoading(true);
    try {
      await authService.resetPassword(token, password);

      setSuccess(true);
      dispatch(addNotification({
        message: 'Your password has been reset successfully! Redirecting to login...',
        type: 'success'
      }));

      // Redirect to login after 2 seconds
      setTimeout(() => {
        navigate('/admin/login');
      }, 2000);
    } catch (error) {
      const errorMessage = error.response?.data?.message || error.message || 'Failed to reset password. Please try again.';
      
      dispatch(addNotification({
        message: errorMessage,
        type: 'error'
      }));

      // If token is invalid/expired, show error and link to request new reset
      if (error.response?.status === 400 || error.response?.status === 401) {
        setErrors({
          general: 'This reset link is invalid or has expired. Please request a new password reset.'
        });
      }
    } finally {
      setLoading(false);
    }
  };

  if (!token) {
    return (
      <AuthShell title="This link doesn't work" subtitle="The reset link is missing or incomplete. Ask for a new one from the sign-in page." icon={AlertCircle}>
        <Link to="/admin/login" className="flex w-full items-center justify-center gap-2 rounded-full bg-[#004fa2] px-6 py-3.5 text-[15px] font-medium text-white hover:bg-[#003f82] outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white/90">
          <ArrowLeft size={17} aria-hidden="true" />Back to sign in
        </Link>
      </AuthShell>
    );
  }

  if (success) {
    return (
      <AuthShell title="Password changed" subtitle="You can now sign in with your new password. Taking you to sign in…" icon={CheckCircle}>
        <Link to="/admin/login" className="flex w-full items-center justify-center gap-2 rounded-full bg-[#004fa2] px-6 py-3.5 text-[15px] font-medium text-white hover:bg-[#003f82] outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white/90">
          Sign in now
        </Link>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      title="Choose a new password"
      subtitle="Make it different from passwords you use on other sites."
      icon={Lock}
      footer={<>Remembered it? <Link to="/admin/login" className="font-medium text-[#004fa2] hover:underline">Back to sign in</Link></>}
    >
      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        {errors.general && (
          <AuthAlert>
            {errors.general} <Link to="/admin/login" className="font-medium underline">Request a new link</Link>
          </AuthAlert>
        )}
        <PasswordField id="new-password" label="New password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" disabled={loading} error={errors.password} />
        <PasswordField id="confirm-password" label="Type it again" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} autoComplete="new-password" disabled={loading} error={errors.confirmPassword} />
        <PasswordChecklist password={password} confirm={confirmPassword} />
        <AuthButton disabled={!password || !confirmPassword} loading={loading} loadingText="Saving…">Save new password</AuthButton>
      </form>
    </AuthShell>
  );
};

export default ResetPasswordPage;
