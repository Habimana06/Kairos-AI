import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { api } from "../api";
import type { User } from "../types";

interface SettingsState {
  status: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
}

const initialState: SettingsState = {
  status: "idle",
  error: null,
};

export const updateSettings = createAsyncThunk(
  "settings/update",
  async (payload: {
    organization?: string;
    scoringWeights?: User["scoringWeights"];
    preferences?: User["preferences"];
  }) => {
    const { data } = await api.put<User>("/api/settings", payload);
    return data;
  }
);

const settingsSlice = createSlice({
  name: "settings",
  initialState,
  reducers: {},
  extraReducers: (b) => {
    b.addCase(updateSettings.pending, (s) => {
      s.status = "loading";
    });
    b.addCase(updateSettings.fulfilled, (s) => {
      s.status = "succeeded";
    });
    b.addCase(updateSettings.rejected, (s, a) => {
      s.status = "failed";
      s.error = a.error.message || "Failed";
    });
  },
});

export default settingsSlice.reducer;
