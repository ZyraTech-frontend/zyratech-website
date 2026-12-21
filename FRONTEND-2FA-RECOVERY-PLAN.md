# Frontend 2FA Recovery Implementation Plan

## Status: IN PROGRESS

### Completed ✅
1. **AuthService Methods** - Added recovery code API methods
   - `verify2FAWithRecoveryCode(recoveryCode)` - Login with recovery code
   - `getRecoveryCodeStatus()` - Check unused code count  
   - `regenerateRecoveryCodes(code)` - Generate new codes

2. **RecoveryCodesModal Component** - Display codes after enabling 2FA
   - Shows 10 recovery codes in grid layout
   - Download as text file
   - Print codes
   - Copy to clipboard
   - Confirmation checkbox before closing
   - Warning that codes shown ONCE

### To Do ⏳
3. **Update LoginPage** - Add recovery code option
   - Modify `TwoFactorView` to show "Use recovery code instead" link
   - Create `RecoveryCodeView` for recovery code input
   - Update verification flow to handle recovery codes
   
4. **Update SetupTwoFactorView** - Show recovery codes after enabling
   - Integrate `RecoveryCodesModal` after successful 2FA enable
   - Store codes in state before showing modal
   - Continue to dashboard after modal confirmed

5. **Profile Settings** - Recovery code management
   - Show unused code count
   - "Regenerate Recovery Codes" button
   - Confirm with current 2FA code
   - Show new codes in modal

6. **Admin Users Management** - Emergency reset (Tier 2)
   - Add "Reset 2FA" button to user actions (super admin only)
   - Confirmation dialog with reason input
   - Success message after reset

## Files to Modify

- ✅ `src/services/authService.js` - API methods
- ✅ `src/components/admin/auth/RecoveryCodesModal.jsx` - NEW component
- ⏳ `src/pages/admin/LoginPage.jsx` - Recovery code login
- ⏳ `src/pages/admin/profile/MyProfilePage.jsx` - Code management
- ⏳ `src/pages/admin/users/UsersPage.jsx` - Admin reset button

## Next: Continue implementation...
