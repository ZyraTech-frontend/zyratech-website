import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { openConfirmDialog, addNotification } from '../../../store/slices/uiSlice';
import AdminLayout from '../../../components/admin/layout/AdminLayout';
import trainingApplicationService from '../../../services/trainingApplicationService';
import paymentService from '../../../services/paymentService';
import { approveBlock } from '../../../utils/trainingAdmin';
import { useAuth } from '../../../hooks/useAuth';
import { canUseKey } from '../../../utils/adminAccess';
import LoadingSpinner from '../../../components/admin/shared/LoadingSpinner';
import RejectApplicationDialog from '../../../components/admin/training/RejectApplicationDialog';
import {
    Users,
    ChevronLeft,
    Mail,
    Phone,
    MapPin,
    GraduationCap,
    FileText,
    Download,
    Linkedin,
    Globe,
    ExternalLink,
    XCircle,
    CheckCircle,
    Calendar,
    Clock,
    CreditCard,
    DollarSign,
    Eye
} from 'lucide-react';

import { DelayedSkeleton, ErrorState, SkeletonDetail } from '../../../components/states';
import ActivityPanel from '../../../components/admin/common/ActivityPanel';
const ApplicationDetailsPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { userRole, userPermissions } = useAuth();
    
    const [application, setApplication] = useState(null);
    const [payment, setPayment] = useState(null);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState(null);
    const [error, setError] = useState(null);
    const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
    const [paymentInfo, setPaymentInfo] = useState(null);
    const [refundLoading, setRefundLoading] = useState(false);

    useEffect(() => {
        fetchApplication();
    }, [id]);

    const fetchApplication = async () => {
        setLoadError(null);
        try {
            setLoading(true);
            setError(null);
            
            // Fetch application details
            const response = await trainingApplicationService.getApplication(id);
            const applicationData = response.data || response;
            
            console.log('📋 Full application data from backend:', applicationData);
            
            setApplication(applicationData);
            
            // Fetch payment separately using transactions endpoint
            const paymentData = await trainingApplicationService.getApplicationPayment(id);
            console.log('💰 Payment data from backend:', paymentData);
            
            setPayment(paymentData);
        } catch (err) {
            setLoadError(err);
            console.error('Failed to fetch application:', err);
            setError(err.response?.data?.message || 'Failed to load application details');
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <AdminLayout>
                <DelayedSkeleton><SkeletonDetail /></DelayedSkeleton>
            </AdminLayout>
        );
    }

    if (loadError) {
        return (
            <AdminLayout>
                <ErrorState error={loadError} onRetry={() => fetchApplication()} />
            </AdminLayout>
        );
    }

    if (error || !application) {
        return (
            <AdminLayout>
                <div className="flex flex-col items-center justify-center min-h-[60vh]">
                    <h2 className="text-xl font-bold text-gray-900 mb-2">Application Not Found</h2>
                    <p className="text-gray-500 mb-4">{error || 'The application you are looking for does not exist.'}</p>
                    <button
                        onClick={() => navigate('/admin/course-applications')}
                        className="text-[#004fa2] hover:underline"
                    >
                        Return to Training
                    </button>
                </div>
            </AdminLayout>
        );
    }

    const handleApprove = () => {
        dispatch(openConfirmDialog({
            title: 'Approve Application',
            message: `Approve ${application.applicantName}'s application for ${application.courseTitle || application.course?.title || 'this course'}?`,
            onConfirm: async () => {
                try {
                    await trainingApplicationService.updateApplicationStatus(application.id, 'approved');
                    dispatch(addNotification({
                        type: 'success',
                        message: 'Application approved successfully'
                    }));
                    navigate('/admin/course-applications');
                } catch (error) {
                    dispatch(addNotification({
                        type: 'error',
                        message: error.userMessage || 'Failed to approve application'
                    }));
                }
            }
        }));
    };

    const handleReject = async () => {
        try {
            // Check payment status first
            const paymentStatus = await trainingApplicationService.checkPaymentStatus(application.id);
            console.log('💰 Payment status:', paymentStatus);
            
            setPaymentInfo(paymentStatus);
            setRejectDialogOpen(true);
        } catch (error) {
            console.error('Failed to check payment status:', error);
            dispatch(addNotification({
                type: 'error',
                message: 'Failed to check payment status. Please try again.'
            }));
        }
    };
    
    const handleConfirmReject = async (refund, reviewNotes) => {
        try {
            await trainingApplicationService.rejectApplication(application.id, {
                reviewNotes,
                refundReference: refund ? paymentInfo?.payment?.reference : null
            });
            
            dispatch(addNotification({
                type: 'success',
                message: refund
                    ? 'Application rejected and payment refunded'
                    : 'Application rejected'
            }));
            
            navigate('/admin/training');
        } catch (error) {
            if (error?.refunded) setPaymentInfo({ hasPaid: false, payment: null });
            throw error; // Shown in the dialog, which stays open
        }
    };
    
    const handleRefundPayment = () => {
        if (!payment || !payment.reference) {
            dispatch(addNotification({
                type: 'error',
                message: 'No payment reference found'
            }));
            return;
        }
        
        dispatch(openConfirmDialog({
            title: 'Process Refund',
            message: `Refund ${payment.currency} ${payment.amount} to ${application.applicantName}? This will process a real refund through Paystack and may take 2-5 seconds.`,
            confirmLabel: 'Process Refund',
            isDangerous: true,
            onConfirm: async () => {
                const reason = prompt('Enter refund reason (optional):');
                if (reason === null) return; // User cancelled
                
                setRefundLoading(true); // Show loading state
                
                try {
                    const result = await paymentService.refundPayment(payment.reference, {
                        reason: reason || 'Refund requested by admin'
                    });
                    dispatch(addNotification({ type: 'success', message: result.message }));
                    fetchApplication(); // Refresh to show refunded status
                } catch (error) {
                    dispatch(addNotification({
                        type: 'error',
                        message: error.userMessage || 'Failed to process refund. Please try again.'
                    }));
                } finally {
                    setRefundLoading(false); // Clear loading state
                }
            }
        }));
    };

    const handleDownloadCV = async () => {
        if (application.cvFileUrl) {
            try {
                // Fetch the file and trigger download
                const response = await fetch(application.cvFileUrl);
                const blob = await response.blob();
                const url = window.URL.createObjectURL(blob);
                const link = document.createElement('a');
                link.href = url;
                link.download = `${application.applicantName}_CV.pdf`;
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                window.URL.revokeObjectURL(url);
            } catch (error) {
                console.error('Download failed:', error);
                // Fallback to opening in new tab
                window.open(application.cvFileUrl, '_blank');
            }
        }
    };
    
    const handlePreviewCV = () => {
        if (application.cvFileUrl) {
            window.open(application.cvFileUrl, '_blank');
        }
    };

    return (
        <AdminLayout>
            <div className="max-w-5xl mx-auto space-y-3 md:space-y-6 pb-8">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => navigate('/admin/course-applications')}
                            className="w-6 h-6 md:w-8 md:h-8 md:w-10 md:h-10 bg-white border border-gray-200 rounded-xl flex items-center justify-center text-gray-500 hover:text-gray-900 hover:bg-gray-50 transition-colors"
                        >
                            <ChevronLeft size={20} />
                        </button>
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900">Application Details</h1>
                            <div className="flex items-center gap-2 text-sm text-gray-500 mt-1">
                                <span>ID: {application.id}</span>
                                <span>•</span>
                                <span className="flex items-center gap-1">
                                    <Calendar size={14} />
                                    Applied {new Date(application.submittedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        {application.status === 'pending' && (
                            <>
                                <button
                                    onClick={handleReject}
                                    className="px-4 py-2.5 bg-white border border-red-200 text-red-600 rounded-xl hover:bg-red-50 transition-colors font-medium flex items-center gap-2"
                                >
                                    <XCircle size={18} />
                                    Reject
                                </button>
                                <button
                                    onClick={handleApprove}
                                    disabled={!!approveBlock(application)}
                                    title={approveBlock(application) || undefined}
                                    aria-describedby={approveBlock(application) ? 'approve-block' : undefined}
                                    className="px-4 py-2.5 bg-green-600 text-white rounded-xl enabled:hover:bg-green-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors font-medium flex items-center gap-2 shadow-sm"
                                >
                                    <CheckCircle size={18} />
                                    Approve Application
                                </button>
                            </>
                        )}
                        {application.status !== 'pending' && (
                            <span className={`px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 ${application.status === 'approved'
                                ? 'bg-green-100 text-green-700 border border-green-200'
                                : 'bg-red-100 text-red-700 border border-red-200'
                                }`}>
                                {application.status === 'approved' ? <CheckCircle size={18} /> : <XCircle size={18} />}
                                {application.status ? application.status.charAt(0).toUpperCase() + application.status.slice(1) : 'Unknown'}
                            </span>
                        )}
                    </div>
                </div>

                {application.status === 'pending' && approveBlock(application) && (
                    <p id="approve-block" className="flex items-center gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-gray-800">
                        <CreditCard size={18} className="shrink-0 text-amber-700" aria-hidden="true" />
                        {approveBlock(application)}.
                    </p>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Main Content */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Applicant Profile Card */}
                        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                            <div className="flex items-start justify-between mb-6">
                                <div className="flex items-center gap-4">
                                    <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-blue-700 rounded-full flex items-center justify-center text-white text-2xl font-bold shadow-md">
                                        {application.applicantName ? application.applicantName.charAt(0).toUpperCase() : '?'}
                                    </div>
                                    <div>
                                        <h2 className="text-xl font-bold text-gray-900">{application.applicantName}</h2>
                                        <p className="text-sm text-gray-500">{application.educationLevel}</p>
                                        {/* Display payment amount here if available */}
                                        {payment && payment.amount && (
                                            <div className="mt-2 inline-flex items-center gap-1.5 px-3 py-1 bg-green-50 border border-green-200 rounded-lg">
                                                <DollarSign size={14} className="text-green-600" />
                                                <span className="text-sm font-bold text-green-700">
                                                    GHS {parseFloat(payment.amount).toFixed(2)} paid
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                                <div className="text-right">
                                    <p className="text-xs text-gray-400 mb-1">Applying for</p>
                                    <p className="text-sm font-bold text-[#004fa2]">{application.courseTitle}</p>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-6 border-t border-gray-100">
                                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                                    <div className="w-6 h-6 md:w-8 md:h-8 md:w-10 md:h-10 bg-white rounded-lg flex items-center justify-center text-gray-400 shadow-sm">
                                        <Mail size={20} />
                                    </div>
                                    <div>
                                        <p className="text-xs text-gray-500">Email Address</p>
                                        <p className="text-sm font-semibold text-gray-900">{application.emailAddress}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                                    <div className="w-6 h-6 md:w-8 md:h-8 md:w-10 md:h-10 bg-white rounded-lg flex items-center justify-center text-gray-400 shadow-sm">
                                        <Phone size={20} />
                                    </div>
                                    <div>
                                        <p className="text-xs text-gray-500">Phone Number</p>
                                        <p className="text-sm font-semibold text-gray-900">{application.phoneNumber}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                                    <div className="w-6 h-6 md:w-8 md:h-8 md:w-10 md:h-10 bg-white rounded-lg flex items-center justify-center text-gray-400 shadow-sm">
                                        <MapPin size={20} />
                                    </div>
                                    <div>
                                        <p className="text-xs text-gray-500">Location</p>
                                        <p className="text-sm font-semibold text-gray-900">{application.currentLocation}, {application.country}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                                    <div className="w-6 h-6 md:w-8 md:h-8 md:w-10 md:h-10 bg-white rounded-lg flex items-center justify-center text-gray-400 shadow-sm">
                                        <GraduationCap size={20} />
                                    </div>
                                    <div>
                                        <p className="text-xs text-gray-500">Education</p>
                                        <p className="text-sm font-semibold text-gray-900">{application.educationLevel}</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Motivation Statement - Only show if it exists */}
                        {application.motivationStatement && (
                            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                                <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                                    <FileText size={20} className="text-[#004fa2]" />
                                    Motivation Statement
                                </h3>
                                <div className="prose prose-sm max-w-none text-gray-600 bg-gray-50 p-6 rounded-xl border border-gray-100">
                                    {application.motivationStatement}
                                </div>
                            </div>
                        )}

                        {/* Additional Message */}
                        {application.message && (
                            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                                <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                                    <Mail size={20} className="text-[#004fa2]" />
                                    Additional Message
                                </h3>
                                <div className="text-gray-600 bg-blue-50/50 p-6 rounded-xl border border-blue-100 italic break-words overflow-wrap-anywhere">
                                    "{application.message}"
                                </div>
                            </div>
                        )}

                        {/* Rejection Reason (if applicable) */}
                        {application.status === 'rejected' && application.rejectionReason && (
                            <div className="bg-red-50 rounded-2xl p-6 border border-red-100">
                                <h3 className="text-lg font-bold text-red-800 mb-2">Rejection Reason</h3>
                                <p className="text-red-700">{application.rejectionReason}</p>
                            </div>
                        )}
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-6">
                        {/* Preferences Card */}
                        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                            <h3 className="text-lg font-bold text-gray-900 mb-4">Preferences</h3>
                            <div className="space-y-4">
                                <div>
                                    <p className="text-xs text-gray-500 mb-1">Preferred Cohort</p>
                                    <div className="flex items-center gap-2 font-medium text-gray-900 bg-blue-50 p-3 rounded-lg border border-blue-100">
                                        <Calendar size={16} className="text-[#004fa2]" />
                                        {application.preferredCohort}
                                    </div>
                                </div>
                                <div>
                                    <p className="text-xs text-gray-500 mb-1">Learning Mode</p>
                                    <div className="flex items-center gap-2 font-medium text-gray-900 bg-purple-50 p-3 rounded-lg border border-purple-100">
                                        <Users size={16} className="text-purple-600" />
                                        {application.learningMode}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Payment Information Card - In Sidebar */}
                        {payment && payment.amount && (
                            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                                <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                                    <CreditCard size={20} className="text-green-600" />
                                    Payment Info
                                </h3>
                                <div className="space-y-4">
                                    {/* Amount - Compact */}
                                    <div className="bg-green-50 rounded-xl p-4 border border-green-200">
                                        <p className="text-xs text-green-600 font-medium mb-1">Amount Paid</p>
                                        <p className="text-2xl font-black text-green-700">
                                            {payment.currency || 'GHS'} {parseFloat(payment.amount).toFixed(2)}
                                        </p>
                                        {payment.status && (
                                            <div className={`mt-2 inline-flex px-2 py-1 rounded-full text-xs font-bold ${
                                                payment.status === 'completed' || payment.status === 'success'
                                                    ? 'bg-green-600 text-white'
                                                    : payment.status === 'pending'
                                                    ? 'bg-yellow-500 text-white'
                                                    : 'bg-red-600 text-white'
                                            }`}>
                                                {payment.status.charAt(0).toUpperCase() + payment.status.slice(1)}
                                            </div>
                                        )}
                                    </div>

                                    {/* Details - Compact Stack */}
                                    <div className="space-y-3">
                                        {payment.paymentMethod && (
                                            <div>
                                                <p className="text-xs text-gray-500 mb-1">Method</p>
                                                <p className="text-sm font-bold text-gray-900 capitalize">
                                                    {payment.paymentMethod.replace('_', ' ')}
                                                </p>
                                            </div>
                                        )}
                                        {payment.reference && (
                                            <div>
                                                <p className="text-xs text-gray-500 mb-1">Reference</p>
                                                <p className="text-xs font-mono font-bold text-gray-900 break-all">
                                                    {payment.reference}
                                                </p>
                                            </div>
                                        )}
                                        {payment.paidAt && (
                                            <div>
                                                <p className="text-xs text-gray-500 mb-1">Paid On</p>
                                                <p className="text-sm font-bold text-gray-900">
                                                    {new Date(payment.paidAt).toLocaleDateString('en-US', {
                                                        month: 'short',
                                                        day: 'numeric',
                                                        year: 'numeric'
                                                    })}
                                                </p>
                                                <p className="text-xs text-gray-500">
                                                    {new Date(payment.paidAt).toLocaleTimeString('en-US', {
                                                        hour: '2-digit',
                                                        minute: '2-digit'
                                                    })}
                                                </p>
                                            </div>
                                        )}
                                    </div>
                                    
                                    {/* Refund Button - Only show if rejected and payment not refunded */}
                                    {application.status === 'rejected' && payment.status === 'completed' && !canUseKey('transactions', { role: userRole, permissions: userPermissions }) && (
                                        <p className="pt-3 border-t border-gray-200 text-sm text-gray-600">The payments team sends the refund. They can see it in their alerts.</p>
                                    )}
                                    {application.status === 'rejected' && payment.status === 'completed' && canUseKey('transactions', { role: userRole, permissions: userPermissions }) && (
                                        <div className="pt-3 border-t border-gray-200">
                                            <button
                                                onClick={handleRefundPayment}
                                                className="w-full px-4 py-2.5 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium text-sm flex items-center justify-center gap-2"
                                            >
                                                <DollarSign size={16} />
                                                Refund Payment
                                            </button>
                                            <p className="text-xs text-gray-500 mt-2 text-center">
                                                Money will be returned in 5-7 business days
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* Attachments Card - Show if CV exists */}
                        {application.cvFileUrl && (
                            <div className="bg-white rounded-2xl p-4 sm:p-6 shadow-sm border border-gray-100">
                                <h3 className="text-base sm:text-lg font-bold text-gray-900 mb-3 sm:mb-4">Attachments</h3>
                                <div className="border border-gray-200 rounded-xl p-3 sm:p-4 hover:border-[#004fa2] transition-colors group">
                                    <div className="flex items-center gap-2 sm:gap-3 mb-3">
                                        <div className="w-8 h-8 sm:w-10 sm:h-10 bg-red-50 rounded-lg flex items-center justify-center text-red-500 flex-shrink-0">
                                            <FileText size={18} className="sm:w-5 sm:h-5" />
                                        </div>
                                        <div className="flex-1 overflow-hidden min-w-0">
                                            <p className="text-xs sm:text-sm font-semibold text-gray-900 truncate">
                                                CV / Resume
                                            </p>
                                            <p className="text-xs text-gray-500">PDF Document</p>
                                        </div>
                                    </div>
                                    <div className="flex flex-col sm:flex-row gap-2">
                                        <button
                                            onClick={handlePreviewCV}
                                            className="flex-1 flex items-center justify-center gap-2 px-3 sm:px-4 py-2 sm:py-2.5 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors font-medium text-xs sm:text-sm"
                                        >
                                            <Eye size={14} className="sm:w-4 sm:h-4" />
                                            Preview
                                        </button>
                                        <button
                                            onClick={handleDownloadCV}
                                            className="flex-1 flex items-center justify-center gap-2 px-3 sm:px-4 py-2 sm:py-2.5 bg-gray-50 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors font-medium text-xs sm:text-sm"
                                        >
                                            <Download size={14} className="sm:w-4 sm:h-4" />
                                            Download
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Social Links */}
                        {(application.linkedinUrl || application.websiteUrl) && (
                            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                                <h3 className="text-lg font-bold text-gray-900 mb-4">Professional Links</h3>
                                <div className="space-y-3">
                                    {application.linkedinUrl && (
                                        <a
                                            href={application.linkedinUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="flex items-center gap-3 p-3 rounded-xl border border-gray-200 hover:border-[#0077b5] hover:bg-[#0077b5]/5 transition-all text-gray-700 hover:text-[#0077b5]"
                                        >
                                            <Linkedin size={20} />
                                            <span className="font-medium text-sm">LinkedIn Profile</span>
                                            <ExternalLink size={14} className="ml-auto" />
                                        </a>
                                    )}
                                    {application.websiteUrl && (
                                        <a
                                            href={application.websiteUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="flex items-center gap-3 p-3 rounded-xl border border-gray-200 hover:border-gray-900 hover:bg-gray-50 transition-all text-gray-700 hover:text-gray-900"
                                        >
                                            <Globe size={20} />
                                            <span className="font-medium text-sm">Portfolio/Website</span>
                                            <ExternalLink size={14} className="ml-auto" />
                                        </a>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
              <ActivityPanel entity="TrainingApplication" entityId={id} />
            </div>
            
            {/* Rejection Dialog */}
            <RejectApplicationDialog
                isOpen={rejectDialogOpen}
                onClose={() => setRejectDialogOpen(false)}
                onConfirm={handleConfirmReject}
                paymentInfo={paymentInfo}
                applicantName={application.applicantName}
                canRefund={canUseKey('transactions', { role: userRole, permissions: userPermissions })}
            />
        </AdminLayout>
    );
};

export default ApplicationDetailsPage;


