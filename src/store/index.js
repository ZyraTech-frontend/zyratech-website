/**
 * Redux Store Configuration
 * Centralized state management for the application
 */

import { combineReducers, configureStore } from '@reduxjs/toolkit';

// Import all slices
import authReducer from './slices/authSlice';
import settingsReducer from './slices/settingsSlice';
import coursesReducer from './slices/coursesSlice';
import paymentsReducer from './slices/paymentsSlice';
import usersReducer from './slices/usersSlice';
import uiReducer from './slices/uiSlice';
import pageCacheReducer, { keepPublicOnly, personOf } from './slices/pageCacheSlice';

const appReducer = combineReducers({
  auth: authReducer,
  settings: settingsReducer,
  courses: coursesReducer,
  payments: paymentsReducer,
  users: usersReducer,
  ui: uiReducer,
  pageCache: pageCacheReducer
});

/** When another person signs in, or someone signs out, nothing the last person loaded stays behind (C-129). */
export const rootReducer = (state, action) => {
  const next = appReducer(state, action);
  if (!state || personOf(state) === personOf(next)) return next;
  return appReducer({ auth: next.auth, settings: next.settings, ui: next.ui, pageCache: next.pageCache }, keepPublicOnly());
};

export const store = configureStore({
  reducer: rootReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST', 'ui/openConfirmDialog', 'ui/closeConfirmDialog'],
        ignoredPaths: ['ui.confirmDialog.onConfirm']
      }
    })
});

export default store;
