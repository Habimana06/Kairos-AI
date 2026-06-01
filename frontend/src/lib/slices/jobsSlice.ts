import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { api } from "../api";
import type { Job } from "../types";

interface JobsState {
  items: Job[];
  current: Job | null;
  status: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
}

const initialState: JobsState = {
  items: [],
  current: null,
  status: "idle",
  error: null,
};

export const fetchJobs = createAsyncThunk("jobs/fetchAll", async () => {
  const { data } = await api.get<Job[]>("/api/jobs");
  return data;
});

export const fetchJob = createAsyncThunk("jobs/fetchOne", async (id: string) => {
  const { data } = await api.get<Job>(`/api/jobs/${id}`);
  return data;
});

export const createJob = createAsyncThunk(
  "jobs/create",
  async (payload: Partial<Job> & { title: string; description: string; requirements: string }) => {
    const { data } = await api.post<Job>("/api/jobs", payload);
    return data;
  }
);

export const updateJob = createAsyncThunk(
  "jobs/update",
  async ({ id, ...body }: { id: string } & Partial<Job>) => {
    const { data } = await api.put<Job>(`/api/jobs/${id}`, body);
    return data;
  }
);

export const deleteJob = createAsyncThunk("jobs/delete", async (id: string) => {
  await api.delete(`/api/jobs/${id}`);
  return id;
});

const jobsSlice = createSlice({
  name: "jobs",
  initialState,
  reducers: {
    clearCurrent(state) {
      state.current = null;
    },
  },
  extraReducers: (b) => {
    b.addCase(fetchJobs.pending, (s) => {
      s.status = "loading";
    });
    b.addCase(fetchJobs.fulfilled, (s, a) => {
      s.status = "succeeded";
      s.items = a.payload;
    });
    b.addCase(fetchJobs.rejected, (s, a) => {
      s.status = "failed";
      s.error = a.error.message || "Failed";
    });
    b.addCase(fetchJob.fulfilled, (s, a) => {
      s.current = a.payload;
    });
    b.addCase(createJob.fulfilled, (s, a) => {
      s.items.unshift(a.payload);
    });
    b.addCase(updateJob.fulfilled, (s, a) => {
      const i = s.items.findIndex((j) => j._id === a.payload._id);
      if (i >= 0) s.items[i] = a.payload;
      if (s.current?._id === a.payload._id) s.current = a.payload;
    });
    b.addCase(deleteJob.fulfilled, (s, a) => {
      s.items = s.items.filter((j) => j._id !== a.payload);
    });
  },
});

export const { clearCurrent } = jobsSlice.actions;
export default jobsSlice.reducer;
