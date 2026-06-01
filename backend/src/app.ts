import express from "express";
import cors from "cors";
import authRoutes from "./routes/auth.routes.js";
import jobsRoutes from "./routes/jobs.routes.js";
import applicantsRoutes from "./routes/applicants.routes.js";
import screeningsRoutes from "./routes/screenings.routes.js";
import auditRoutes from "./routes/audit.routes.js";
import settingsRoutes from "./routes/settings.routes.js";
import { errorHandler } from "./middleware/errorHandler.js";

export function createApp() {
  const app = express();
  const origin = process.env.FRONTEND_URL || "http://localhost:3000";
  app.use(
    cors({
      origin,
      credentials: true,
    })
  );
  app.use(express.json({ limit: "2mb" }));

  app.get("/health", (_req, res) => {
    res.json({ ok: true });
  });

  app.use("/api/auth", authRoutes);
  app.use("/api/jobs", jobsRoutes);
  app.use("/api/applicants", applicantsRoutes);
  app.use("/api/screenings", screeningsRoutes);
  app.use("/api/audit-logs", auditRoutes);
  app.use("/api/settings", settingsRoutes);

  app.use(errorHandler);
  return app;
}
