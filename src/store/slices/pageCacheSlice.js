/**
 * What the main admin lists (C-129) and the public pages (C-134) showed last, so going back shows it at once.
 * In memory only: gone on refresh, and store/index.js empties the admin part whenever the signed-in person changes.
 */
import { createSlice } from '@reduxjs/toolkit';

/** Who is signed in; null when nobody is. */
export const personOf = (state) => state.auth?.user?.id || state.auth?.user?.email || null;

/** Names of public website content start with this; the rest belongs to the signed-in person. */
export const PUBLIC = 'public:';

const pageCacheSlice = createSlice({
  name: 'pageCache',
  initialState: {},
  reducers: {
    /** Another person: only what every visitor may see stays (C-134). */
    keepPublicOnly: (state) => { Object.keys(state).forEach((name) => { if (!name.startsWith(PUBLIC)) delete state[name]; }); },
    keepPage: (state, { payload: { name, data, at } }) => { state[name] = { data, at }; },
    dropPage: (state, { payload: name }) => { delete state[name]; },
  },
});

export const { keepPage, dropPage, keepPublicOnly } = pageCacheSlice.actions;
export default pageCacheSlice.reducer;
