import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { api } from "../api";
import type { ScreeningResult } from "../types";

interface ScreeningState {
  list: ScreeningResult[];
  current: ScreeningResult | null;
  runStatus: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
}

const initialState: ScreeningState = {
  list: [],
  current: null,
  runStatus: "idle",
  error: null,
};

export const fetchScreenings = createAsyncThunk(
  "screening/fetch",
  async (params?: { jobId?: string }) => {
    const { data } = await api.get<ScreeningResult[]>("/api/screenings", { params });
    return data;
  }
);

export const fetchScreening = createAsyncThunk("screening/fetchOne", async (id: string) => {
  const { data } = await api.get<ScreeningResult>(`/api/screenings/${id}`);
  return data;
});

export const runScreening = createAsyncThunk(
  "screening/run",
  async (payload: { jobId: string; applicantIds: string[]; shortlistCount: 10 | 20 }) => {
    const { data } = await api.post<ScreeningResult>("/api/screenings/run", payload);
    return data;
  }
);

export const deleteScreening = createAsyncThunk("screening/delete", async (id: string) => {
  await api.delete(`/api/screenings/${id}`);
  return id;
});

export const overrideCandidate = createAsyncThunk(
  "screening/override",
  async (payload: { screeningId: string; applicantId: string; status: "approved" | "rejected" | "pending" }) => {
    const { data } = await api.patch<ScreeningResult>(
      `/api/screenings/${payload.screeningId}/override`,
      { applicantId: payload.applicantId, status: payload.status }
    );
    return data;
  }
);

const screeningSlice = createSlice({
  name: "screening",
  initialState,
  reducers: {
    clearCurrentScreening(state) {
      state.current = null;
    },
  },
  extraReducers: (b) => {
    b.addCase(fetchScreenings.fulfilled, (s, a) => {
      s.list = a.payload;
    });
    b.addCase(fetchScreening.fulfilled, (s, a) => {
      s.current = a.payload;
    });
    b.addCase(runScreening.pending, (s) => {
      s.runStatus = "loading";
      s.error = null;
    });
    b.addCase(runScreening.fulfilled, (s, a) => {
      s.runStatus = "succeeded";
      s.current = a.payload;
      s.list.unshift(a.payload);
    });
    b.addCase(runScreening.rejected, (s, a) => {
      s.runStatus = "failed";
      s.error = a.error.message || "Screening failed";
    });
    b.addCase(deleteScreening.fulfilled, (s, a) => {
      s.list = s.list.filter((x) => x._id !== a.payload);
      if (s.current?._id === a.payload) s.current = null;
    });
    b.addCase(overrideCandidate.fulfilled, (s, a) => {
      s.current = a.payload;
      const i = s.list.findIndex((x) => x._id === a.payload._id);
      if (i >= 0) s.list[i] = a.payload;
    });
  },
});

export const { clearCurrentScreening } = screeningSlice.actions;
export default screeningSlice.reducer;
