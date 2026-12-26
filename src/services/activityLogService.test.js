import { beforeEach, describe, expect, it, vi } from 'vitest';

const get = vi.hoisted(() => vi.fn());
vi.mock('./api', () => ({ default: { get } }));
import activityLogService from './activityLogService';

const line = (extra) => ({ id: 'l1', action: 'LOGIN', entity: 'User', status: 'success', createdAt: '2026-12-25T21:00:00Z', user: { name: 'Yaw Test', email: 'yaw.test@example.com' }, ...extra });
const reply = (rows, total = rows.length) => ({ data: { success: true, data: { data: rows, pagination: { total } } } });
const failure = (status) => Object.assign(new Error(`failed ${status}`), { response: { status } });
beforeEach(() => { get.mockReset(); });

describe('activity log service (C-122)', () => {
  it('sends the filters to the API, so the whole history is searched', async () => {
    get.mockResolvedValue(reply([]));
    await activityLogService.getLogs({ page: 3, limit: 25, area: 'auth', search: 'koforidua', problems: true });
    expect(get).toHaveBeenCalledWith('/admin/logs', { params: { page: 3, limit: 25, area: 'auth', search: 'koforidua', problems: 'true' } });
  });

  it('reads in plain words, and never says the account owner failed to sign in', async () => {
    get.mockResolvedValue(reply([
      line({ action: 'LOGIN_FAILED', status: 'failure' }),
      line({ action: 'LOGIN_FAILED', status: 'failure', user: null }),
      line({ action: 'AUTO_DEACTIVATE_ADMIN', status: 'failure' }),
      line({ action: 'FAILED_SIGN_IN_ALERT', status: 'failure' }),
      line({ action: 'DELETE_ADMIN' }),
      line({ action: 'REFUND_PAYMENT', entity: 'Payment' }),
    ]));
    const { logs } = await activityLogService.getLogs();
    expect(logs.map((l) => [l.description, l.type, l.severity])).toEqual([
      ["Failed sign-in to Yaw Test's account", 'login_failed', 'error'],
      ['Failed sign-in with an unknown email', 'login_failed', 'error'],
      ["Yaw Test's account was deactivated after 5 failed sign-ins", 'user_deleted', 'error'],
      ["Super admins were told about failed sign-ins to Yaw Test's account", 'notification_sent', 'warning'],
      ['Yaw Test deleted an administrator', 'user_deleted', 'warning'],
      ['Yaw Test refunded a payment', 'refund_processed', 'info'],
    ]);
  });

  it('opens one entry; a missing one is null, any other failure is thrown', async () => {
    get.mockResolvedValue({ data: { data: line() } });
    expect((await activityLogService.getLog('l1')).description).toBe('Yaw Test signed in');
    get.mockImplementation(async () => { throw failure(404); });
    expect(await activityLogService.getLog('x')).toBeNull();
    get.mockImplementation(async () => { throw failure(500); });
    await expect(activityLogService.getLog('x')).rejects.toThrow('failed 500');
  });
});
