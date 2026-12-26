/**
 * What the main admin lists showed last (C-129), so going back to a page shows it at once.
 * In memory only: gone on refresh, and store/index.js empties it whenever the signed-in person changes.
 */
import { createSlice } from '@reduxjs/toolkit';

/** Who is signed in; null when nobody is. */
export const personOf = (state) => state.auth?.user?.id || state.auth?.user?.email || null;

const pageCacheSlice = createSlice({
  name: 'pageCache',
  initialState: {},
  reducers: {
    keepPage: (state, { payload: { name, data, at } }) => { state[name] = { data, at }; },
    dropPage: (state, { payload: name }) => { delete state[name]; },
  },
});

export const { keepPage, dropPage } = pageCacheSlice.actions;
export default pageCacheSlice.reducer;
