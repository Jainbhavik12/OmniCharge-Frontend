import { useEffect } from 'react';
import { Provider } from 'react-redux';
import { Toaster } from 'react-hot-toast';
import { store } from './store';
import { AppRouter } from './routes';
import { useAppDispatch, useAppSelector } from './shared/hooks/redux';
import { fetchProfileThunk } from './store/slices/authSlice';
import { applyTheme } from './shared/theme';

const AppContent = () => {
  const dispatch = useAppDispatch();
  const { isAuthenticated, user } = useAppSelector((s) => s.auth);
  const theme = useAppSelector((s) => s.theme.mode);

  useEffect(() => {
    if (isAuthenticated && !user) {
      dispatch(fetchProfileThunk());
    }
  }, [dispatch, isAuthenticated, user]);

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  return (
    <>
      <AppRouter />
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: theme === 'dark' ? '#1E293B' : '#FFFFFF',
            color: theme === 'dark' ? '#F1F5F9' : '#0F172A',
            border: theme === 'dark' ? '1px solid #334155' : '1px solid #CBD5E1',
            borderRadius: '12px',
            fontSize: '14px',
          },
          success: { iconTheme: { primary: '#10B981', secondary: theme === 'dark' ? '#1E293B' : '#FFFFFF' } },
          error: { iconTheme: { primary: '#EF4444', secondary: theme === 'dark' ? '#1E293B' : '#FFFFFF' } },
        }}
      />
    </>
  );
};

function App() {
  return (
    <Provider store={store}>
      <AppContent />
    </Provider>
  );
}

export default App;
