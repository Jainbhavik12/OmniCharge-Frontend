import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { getInitialTheme, setTheme, type Theme } from '../../shared/theme';

type ThemeState = {
  mode: Theme;
};

const initialState: ThemeState = {
  mode: getInitialTheme(),
};

const themeSlice = createSlice({
  name: 'theme',
  initialState,
  reducers: {
    setThemeMode(state, action: PayloadAction<Theme>) {
      state.mode = action.payload;
      setTheme(action.payload);
    },
    toggleThemeMode(state) {
      state.mode = state.mode === 'dark' ? 'light' : 'dark';
      setTheme(state.mode);
    },
  },
});

export const { setThemeMode, toggleThemeMode } = themeSlice.actions;
export default themeSlice.reducer;
