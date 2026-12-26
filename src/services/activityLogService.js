/**
 * Activity Log Service - API Integration
 * Fetches activity logs from the backend API with enhanced device and location tracking.
 * 
 * API Endpoint: GET https://api.zyratechhub.com/api/admin/logs/
 * Authentication: Bearer token required
 * Permission: super_admin_only
 */

import mainApi from './api';

// Activity Logs API base URL (different from main API)

/**
 * Get the authentication token
 */

/**
 * Create axios instance for activity logs API
 */
const createApiClient = () => ({
    // Goes through the main client, so the access token is restored and renewed from the
    // httpOnly cookie like every other call (D-025)
    get: (path, config) => mainApi.get(`/admin/logs${path === '/' ? '' : path}`, config),
});

/**
 * Transform backend log to match frontend format
 */
const transformLog = (backendLog) => {
    return {
        id: backendLog.id,
        type: mapActionToType(backendLog.action),
        // An alert that was sent is a warning to look at, not something that failed
        severity: backendLog.action === 'FAILED_SIGN_IN_ALERT' ? 'warning' : ['error', 'failure'].includes(backendLog.status) ? 'error' : getSeverityFromAction(backendLog.action),
        user: {
            id: backendLog.userId || 'SYSTEM',
            name: backendLog.user?.name || 'System',
            email: backendLog.user?.email || null,
            role: backendLog.user?.role || null,
            avatar: backendLog.user?.avatar || backendLog.user?.profilePicture || null
        },
        description: generateDescription(backendLog),
        
        // NEW: Device & Location fields from backend (at root level)
        deviceType: backendLog.deviceType,
        deviceModel: backendLog.deviceModel,
        deviceBrand: backendLog.deviceBrand,
        osName: backendLog.osName,
        osVersion: backendLog.osVersion,
        browserName: backendLog.browserName,
        browserVersion: backendLog.browserVersion,
        
        country: backendLog.country,
        region: backendLog.region,
        city: backendLog.city,
        postalCode: backendLog.postalCode,
        latitude: backendLog.latitude,
        longitude: backendLog.longitude,
        timezone: backendLog.timezone,
        isp: backendLog.isp,
        ipAddress: backendLog.ipAddress,
        
        // Legacy details object for backward compatibility
        details: {
            ip: backendLog.ipAddress,
            device: backendLog.deviceType || 'Unknown',
            browser: backendLog.browserName ? `${backendLog.browserName} ${backendLog.browserVersion || ''}`.trim() : 'Unknown',
            location: backendLog.city && backendLog.region && backendLog.country ? `${backendLog.city}, ${backendLog.region}, ${backendLog.country}` : 'Unknown',
            entity: backendLog.entity,
            entityId: backendLog.entityId,
            changes: backendLog.changes,
            userAgent: backendLog.userAgent
        },
        
        timestamp: backendLog.createdAt,
        metadata: {
            action: backendLog.action,
            entity: backendLog.entity,
            entityId: backendLog.entityId,
            errorMessage: backendLog.errorMessage
        }
    };
};

/**
 * Map backend action to frontend activity type
 */
const mapActionToType = (action) => {
    const mapping = {
        'LOGIN': 'login',
        'LOGOUT': 'logout',
        'LOGIN_FAILED': 'login_failed',
        'CHANGE_PASSWORD': 'password_reset',
        'RESET_PASSWORD': 'password_reset',
        'CREATE_ADMIN': 'user_created',
        'UPDATE_ADMIN': 'user_updated',
        'CHANGE_ADMIN_EMAIL': 'user_updated',
        'ACTIVATE_ADMIN': 'user_created',
        'DEACTIVATE_ADMIN': 'user_deleted',
        'DELETE_ADMIN': 'user_deleted',
        'AUTO_DEACTIVATE_ADMIN': 'user_deleted',
        'FAILED_SIGN_IN_ALERT': 'notification_sent',
        'UPDATE_USER': 'user_updated',
        'ACTIVATE_USER': 'user_created',
        'DEACTIVATE_USER': 'user_deleted',
        'UPDATE_PERMISSIONS': 'role_changed',
        'CREATE_COURSE': 'content_created',
        'UPDATE_COURSE': 'content_updated',
        'DELETE_COURSE': 'content_deleted',
        'CREATE_PROJECT': 'content_created',
        'UPDATE_PROJECT': 'content_updated',
        'DELETE_PROJECT': 'content_deleted',
        'PAYMENT_RECEIVED': 'payment_received',
        'PAYMENT_REFUNDED': 'refund_processed',
        'UPDATE_SETTINGS': 'settings_changed'
    };
    if (mapping[action]) return mapping[action];
    // Actions written by the automatic activity trail (e.g. CREATE_GALLERY_ALBUM)
    if (/^REFUND_/.test(action)) return 'refund_processed';
    if (/^PUBLISH_/.test(action)) return 'content_published';
    if (/^CREATE_/.test(action)) return 'content_created';
    if (/^UPDATE_/.test(action)) return 'content_updated';
    if (/^DELETE_/.test(action)) return 'content_deleted';
    return 'system';
};

/**
 * Get severity level from action
 */
const getSeverityFromAction = (action) => {
    if (action.includes('DELETE') || action.includes('DEACTIVATE')) return 'warning';
    if (action.includes('CREATE') || action.includes('ACTIVATE')) return 'success';
    if (action.includes('UPDATE') || action.includes('CHANGE')) return 'info';
    return 'info';
};

/**
 * Generate human-readable description from backend log
 */
const PLAIN_ACTIONS = {
    LOGIN: 'signed in',
    LOGOUT: 'signed out',
    CREATE_ADMIN: 'added an administrator',
    UPDATE_ADMIN: "edited an administrator's details",
    ACTIVATE_ADMIN: 'reactivated an administrator',
    DEACTIVATE_ADMIN: 'deactivated an administrator',
    DELETE_ADMIN: 'deleted an administrator',
    CHANGE_PASSWORD: 'changed their password',
    UPDATE_PERMISSIONS: "changed an administrator's access",
    RESET_2FA: "reset an administrator's two-factor sign-in",
    CHANGE_ADMIN_EMAIL: "changed an administrator's sign-in email",
    RECOVER_2FA: 'signed in with a recovery code',
    RECOVER_2FA_NEW_DEVICE: 'used a recovery code to replace a lost phone',
    CREATE_2FA_RECOVERY_CODES: 'made new recovery codes',
    DEACTIVATE_USER: 'deactivated an administrator',
    ACTIVATE_USER: 'reactivated an administrator',
};

const generateDescription = (log) => {
    // The person named is whose account it was, not who tried
    if (log.action === 'LOGIN_FAILED') return log.user?.name ? `Failed sign-in to ${log.user.name}'s account` : 'Failed sign-in with an unknown email';
    if (log.action === 'AUTO_DEACTIVATE_ADMIN') return `${log.user?.name || 'An administrator'}'s account was deactivated after 5 failed sign-ins`;
    if (log.action === 'FAILED_SIGN_IN_ALERT') return `Super admins were told about failed sign-ins to ${log.user?.name || 'a super admin'}'s account`;
    const user = log.user?.name || 'System';
    if (PLAIN_ACTIONS[log.action]) return `${user} ${PLAIN_ACTIONS[log.action]}`;
    const entity = (log.entity || '').replace(/([a-z0-9])([A-Z])/g, '$1 $2').toLowerCase();
    const verbs = { CREATE: 'created', UPDATE: 'edited', DELETE: 'deleted', REFUND: 'refunded', KEEP: 'decided not to refund', APPROVE: 'approved', REJECT: 'rejected', PUBLISH: 'published', UNPUBLISH: 'unpublished', ASSIGN: 'assigned', SEND: 'sent', REPLY: 'replied to', MESSAGE: 'emailed the payer about' };
    const verb = verbs[String(log.action).split('_')[0]];
    if (verb && entity) return `${user} ${verb} ${/^[aeio]/.test(entity) ? 'an' : 'a'} ${entity}`;

    const action = log.action.toLowerCase().replace(/_/g, ' ');
    return `${user} performed ${action} on ${log.entity || ''}`.trim();
};

const activityLogService = {
    /**
     * Get activity logs from backend API
     */
    getLogs: async (params = {}) => {
        try {
            const api = createApiClient();
            
            const queryParams = {
                page: params.page || 1,
                limit: params.limit || 50,
                ...(params.action && { action: params.action }),
                ...(params.entity && { entity: params.entity }),
                ...(params.userId && { userId: params.userId }),
                ...(params.from && { from: params.from }),
                ...(params.to && { to: params.to }),
                ...(params.area && { area: params.area }),
                ...(params.search && { search: params.search }),
                ...(params.problems && { problems: 'true' })
            };
            
            console.log('[activityLogService] Fetching logs from API:', queryParams);
            
            const response = await api.get('/', { params: queryParams });
            
            if (response.data.success) {
                const logs = response.data.data.data.map(transformLog);
                const pagination = response.data.data.pagination;
                
                console.log('[activityLogService] Received', logs.length, 'logs from API');
                
                return { logs, pagination };
            } else {
                return { logs: [], pagination: { total: 0, pages: 0, page: 1, limit: 50 } };
            }
        } catch (error) {
            console.error('[activityLogService] Error fetching logs:', error.response?.data || error.message);
            return {
                logs: [],
                pagination: { total: 0, pages: 0, page: 1, limit: 50 },
                error: error.response?.data?.message || error.message
            };
        }
    },

    /**
     * Who created / last edited one record, plus its full history (super admin only).
     * Throws on failure so the caller can show the error state.
     */
    getRecordHistory: async (entity, entityId) => {
        const api = createApiClient();
        const response = await api.get(`/record/${encodeURIComponent(entity)}/${encodeURIComponent(entityId)}`);
        return response.data?.data || { created: null, lastEdited: null, entries: [] };
    },

    /** One entry, however old; null when it doesn't exist. Throws on other failures. */
    getLog: async (id) => {
        try {
            const response = await createApiClient().get(`/${encodeURIComponent(id)}`);
            return transformLog(response.data.data);
        } catch (error) {
            if (error.response?.status === 404) return null;
            throw error;
        }
    },

    /** Totals over the whole history: { total, today, signIns, problems, people }. Throws on failure. */
    getSummary: async () => {
        const dayStart = new Date();
        dayStart.setHours(0, 0, 0, 0);
        const response = await createApiClient().get('/summary', { params: { dayStart: dayStart.toISOString() } });
        return response.data.data;
    },

    getStats: async () => {
        try {
            const { logs } = await activityLogService.getLogs({ limit: 100 });
            const today = new Date();
            today.setHours(0, 0, 0, 0);

            return {
                total: logs.length,
                today: logs.filter(l => new Date(l.timestamp) >= today).length,
                warnings: logs.filter(l => l.severity === 'warning').length,
                errors: logs.filter(l => l.severity === 'error').length,
                logins: logs.filter(l => l.type === 'login').length,
                failedLogins: logs.filter(l => l.metadata?.errorMessage && l.type === 'login').length
            };
        } catch (error) {
            return { total: 0, today: 0, warnings: 0, errors: 0, logins: 0, failedLogins: 0 };
        }
    },

    getRecentLogs: async (limit = 10) => {
        try {
            const { logs } = await activityLogService.getLogs({ limit });
            return logs;
        } catch (error) {
            return [];
        }
    },

    getLogsByUser: async (userId) => {
        try {
            const { logs } = await activityLogService.getLogs({ userId, limit: 100 });
            return logs;
        } catch (error) {
            return [];
        }
    },

    /** Saves the newest 1,000 entries that match the filters as a file. */
    exportLogs: async (filters = {}) => {
        try {
            const logs = [];
            for (let page = 1; page <= 10; page += 1) {
                const result = await activityLogService.getLogs({ ...filters, page, limit: 100 });
                if (result.error) throw new Error(result.error);
                logs.push(...result.logs);
                if (logs.length >= result.pagination.total || !result.logs.length) break;
            }
            const blob = new Blob([JSON.stringify(logs, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `activity-logs-${new Date().toISOString().slice(0, 10)}.json`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            return true;
        } catch (error) {
            console.error('[activityLogService] Error exporting logs:', error.message);
            return false;
        }
    },

    logAction: ({ user, type, severity, description, details, metadata }) => {
        console.log('[activityLogService] logAction called (backend handles this now)');
        return null;
    }
};

export default activityLogService;

