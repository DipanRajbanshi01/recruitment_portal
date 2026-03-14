import { createContext, useContext, useReducer, useEffect } from 'react';
import { getMe, logout as apiLogout, refreshToken } from '../api/authApi';

const AuthContext = createContext(null);

const initialState = {
  user: null,
  loading: true,
  error: null,
};

function authReducer(state, action) {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    case 'SET_USER':
      return { ...state, user: action.payload, error: null };
    case 'LOGOUT':
      return { ...initialState, loading: false };
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    case 'UPDATE_USER':
      return { ...state, user: action.payload };
    default:
      return state;
  }
}

export function AuthProvider({ children }) {
  const [state, dispatch] = useReducer(authReducer, initialState);

  const loadUser = async () => {
    const token = localStorage.getItem('accessToken');
    if (!token) {
      dispatch({ type: 'SET_LOADING', payload: false });
      return;
    }
    try {
      const { data } = await getMe();
      dispatch({ type: 'SET_USER', payload: data.user });
    } catch (err) {
      if (err.response?.status === 401) {
        try {
          const { data } = await refreshToken();
          localStorage.setItem('accessToken', data.accessToken);
          const meRes = await getMe();
          dispatch({ type: 'SET_USER', payload: meRes.data.user });
        } catch {
          localStorage.removeItem('accessToken');
          dispatch({ type: 'LOGOUT' });
        }
      } else {
        dispatch({ type: 'LOGOUT' });
      }
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  useEffect(() => {
    loadUser();
  }, []);

  const loginSuccess = (user, accessToken) => {
    localStorage.setItem('accessToken', accessToken);
    dispatch({ type: 'SET_USER', payload: user });
  };

  const logout = async () => {
    try {
      await apiLogout();
    } catch {}
    localStorage.removeItem('accessToken');
    dispatch({ type: 'LOGOUT' });
  };

  const updateUser = (user) => dispatch({ type: 'UPDATE_USER', payload: user });

  return (
    <AuthContext.Provider
      value={{
        user: state.user,
        loading: state.loading,
        error: state.error,
        loginSuccess,
        logout,
        updateUser,
        loadUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
