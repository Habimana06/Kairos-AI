import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import { api, setAuthToken, getStoredToken } from "../api";
import type { User } from "../types";

interface AuthState {
  user: User | null;
  token: string | null;
  status: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
}

const initialState: AuthState = {
  user: null,
  token: null,
  status: "loading",
  error: null,
};

export const bootstrapAuth = createAsyncThunk("auth/bootstrap", async () => {
  const token = getStoredToken();
  if (!token) return { user: null as User | null, token: null as string | null };
  setAuthToken(token);
  try {
    const { data } = await api.get<User>("/api/auth/me");
    return { user: data, token };
  } catch {
    localStorage.removeItem("token");
    setAuthToken(null);
    return { user: null as User | null, token: null as string | null };
  }
});

export const login = createAsyncThunk(
  "auth/login",
  async (payload: { email: string; password: string }, { rejectWithValue }) => {
    try {
      const { data } = await api.post<{ token: string; user: User }>("/api/auth/login", payload);
      localStorage.setItem("token", data.token);
      setAuthToken(data.token);
      return data;
    } catch (e: unknown) {
      const msg =
        (e as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        "Login failed";
      return rejectWithValue(msg);
    }
  }
);

export const register = createAsyncThunk(
  "auth/register",
  async (
    payload: { name: string; email: string; password: string; organization?: string },
    { rejectWithValue }
  ) => {
    try {
      const { data } = await api.post<{ token: string; user: User }>("/api/auth/register", payload);
      localStorage.setItem("token", data.token);
      setAuthToken(data.token);
      return data;
    } catch (e: unknown) {
      const msg =
        (e as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        "Register failed";
      return rejectWithValue(msg);
    }
  }
);

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    logout(state) {
      state.user = null;
      state.token = null;
      localStorage.removeItem("token");
      setAuthToken(null);
    },
    setUser(state, action: PayloadAction<User>) {
      state.user = action.payload;
    },
  },
  extraReducers: (b) => {
    b.addCase(bootstrapAuth.pending, (s) => {
      s.status = "loading";
    });
    b.addCase(bootstrapAuth.fulfilled, (s, a) => {
      s.status = "succeeded";
      s.user = a.payload.user;
      s.token = a.payload.token;
      s.error = null;
    });
    b.addCase(bootstrapAuth.rejected, (s) => {
      s.status = "succeeded";
      s.user = null;
      s.token = null;
    });
    b.addCase(login.pending, (s) => {
      s.status = "loading";
      s.error = null;
    });
    b.addCase(login.fulfilled, (s, a) => {
      s.status = "succeeded";
      s.user = a.payload.user;
      s.token = a.payload.token;
    });
    b.addCase(login.rejected, (s, a) => {
      s.status = "failed";
      s.error = (a.payload as string) || "Login failed";
    });
    b.addCase(register.pending, (s) => {
      s.status = "loading";
      s.error = null;
    });
    b.addCase(register.fulfilled, (s, a) => {
      s.status = "succeeded";
      s.user = a.payload.user;
      s.token = a.payload.token;
    });
    b.addCase(register.rejected, (s, a) => {
      s.status = "failed";
      s.error = (a.payload as string) || "Register failed";
    });
  },
});

export const { logout, setUser } = authSlice.actions;
export default authSlice.reducer;
