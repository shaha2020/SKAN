import { createSlice } from '@reduxjs/toolkit';

const STORAGE_KEY = 'scan.auth';

const loadFromStorage = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (!data?.accessToken || !data?.expire) return null;
    if (new Date(data.expire).getTime() <= Date.now()) return null;
    return data;
  } catch {
    return null;
  }
};

const saveToStorage = (data) => {
  try {
    if (data) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  } catch {
    /* ignore quota / private mode errors */
  }
};

const initialData = loadFromStorage();

const initialState = {
  accessToken: initialData?.accessToken ?? null,
  expire: initialData?.expire ?? null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials(state, action) {
      const { accessToken, expire } = action.payload;
      state.accessToken = accessToken;
      state.expire = expire;
      saveToStorage({ accessToken, expire });
    },
    logout(state) {
      state.accessToken = null;
      state.expire = null;
      saveToStorage(null);
    },
  },
});

export const { setCredentials, logout } = authSlice.actions;

export const selectAccessToken = (state) => state.auth.accessToken;
export const selectIsAuthenticated = (state) => {
  const { accessToken, expire } = state.auth;
  if (!accessToken || !expire) return false;
  return new Date(expire).getTime() > Date.now();
};

export default authSlice.reducer;
