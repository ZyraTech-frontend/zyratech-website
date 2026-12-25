import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { openConfirmDialog } from '../store/slices/uiSlice';

/** Asks before unsaved changes are lost: closing the tab, or any link inside the admin (menu, back). */
const useLeaveGuard = (dirty, message, onLeave) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  useEffect(() => {
    if (!dirty) return undefined;
    const warn = (e) => { e.preventDefault(); };
    const ask = (e) => {
      const link = e.target.closest?.('a[href^="/"]');
      if (!link || link.closest('[data-preview]') || link.target === '_blank' || e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      e.stopPropagation();
      dispatch(openConfirmDialog({
        title: 'Leave without saving?',
        message,
        confirmText: 'Leave',
        isDangerous: true,
        onConfirm: () => { onLeave(); navigate(link.getAttribute('href')); },
      }));
    };
    window.addEventListener('beforeunload', warn);
    document.addEventListener('click', ask, true);
    return () => { window.removeEventListener('beforeunload', warn); document.removeEventListener('click', ask, true); };
  }, [dirty, message, onLeave, dispatch, navigate]);
};

export default useLeaveGuard;
