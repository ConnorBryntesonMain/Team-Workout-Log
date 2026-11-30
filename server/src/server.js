import "dotenv/config";
import { fileURLToPath } from "node:url";
import express from "express";
import cors from "cors";
import session from "express-session";
import { pool } from "./db.js";
import authRouter from "./routes/auth.js";
import workoutsRouter from "./routes/workouts.js";

const app = express();
app.set("trust proxy", 1); // Render terminates HTTPS in front of us; needed for secure cookies
app.use(cors({ origin: "http://localhost:5173", credentials: true }));
app.use(express.json());
app.use(
  session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: { httpOnly: true, secure: process.env.NODE_ENV === "production", maxAge: 1000 * 60 * 60 * 24 },
  })
);

app.use("/api/auth", authRouter);
app.use("/api/workouts", workoutsRouter);

app.get("/health", async (_req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({ status: "ok", db: "connected" });
  } catch (err) {
    res.status(500).json({ status: "error", db: err.message || err.code });
  }
});

// Production: serve the built React app (client/dist) from the same origin as the API.
app.use(express.static(fileURLToPath(new URL("../../client/dist", import.meta.url))));

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: "internal server error" });
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`Server listening on port ${port}`));
