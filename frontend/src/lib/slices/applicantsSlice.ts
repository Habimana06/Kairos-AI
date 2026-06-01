import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import { api } from "../api";
import type { Applicant } from "../types";

interface ApplicantsState {
  items: Applicant[];
  current: Applicant | null;
  status: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
}

const initialState: ApplicantsState = {
  items: [],
  current: null,
  status: "idle",
  error: null,
};

export const fetchApplicants = createAsyncThunk(
  "applicants/fetch",
  async (params?: { jobId?: string; skill?: string }) => {
    const { data } = await api.get<Applicant[]>("/api/applicants", { params });
    return data;
  }
);

export const fetchApplicant = createAsyncThunk("applicants/fetchOne", async (id: string) => {
  const { data } = await api.get<Applicant>(`/api/applicants/${id}`);
  return data;
});

const applicantsSlice = createSlice({
  name: "applicants",
  initialState,
  reducers: {
    clearApplicant(state) {
      state.current = null;
    },
    prependApplicants(state, action: PayloadAction<Applicant[]>) {
      state.items = [...action.payload, ...state.items];
    },
  },
  extraReducers: (b) => {
    b.addCase(fetchApplicants.pending, (s) => {
      s.status = "loading";
    });
    b.addCase(fetchApplicants.fulfilled, (s, a) => {
      s.status = "succeeded";
      s.items = a.payload;
    });
    b.addCase(fetchApplicants.rejected, (s, a) => {
      s.status = "failed";
      s.error = a.error.message || "Failed";
    });
    b.addCase(fetchApplicant.fulfilled, (s, a) => {
      s.current = a.payload;
    });
  },
});

export const { clearApplicant, prependApplicants } = applicantsSlice.actions;
export default applicantsSlice.reducer;
