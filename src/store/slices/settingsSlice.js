/** Public website settings, loaded once per visit (C-111). Pass { force: true } after a save. */
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import settingsService from '../../services/settingsService';
import { rememberSite } from '../../utils/siteDetails';

export const fetchSettings = createAsyncThunk(
  'settings/fetchSettings',
  async (_, { rejectWithValue }) => {
    try {
      const settings = await settingsService.getSettings();
      if (settings.site) rememberSite(settings.site);
      return settings;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  },
  { condition: (options, { getState }) => options?.force || (!getState().settings.loading && !getState().settings.lastUpdated) }
);

const settingsSlice = createSlice({
  name: 'settings',
  initialState: { values: {}, loading: false, error: null, lastUpdated: null },
  extraReducers: (builder) => {
    builder
      .addCase(fetchSettings.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchSettings.fulfilled, (state, action) => {
        state.values = action.payload;
        state.loading = false;
        state.lastUpdated = new Date().toISOString();
      })
      .addCase(fetchSettings.rejected, (state, action) => {
        state.error = action.payload;
        state.loading = false;
      });
  }
});

export default settingsSlice.reducer;
