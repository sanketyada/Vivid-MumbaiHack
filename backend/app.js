import express from "express";
import cors from "cors";
// import cookieParser from "cookie-parser";

const app = express();

app.use(
  cors({
    origin: process.env.CORS_ORIGIN,
    credentials: true,
  })
);

// FIXED: Body parsers — must be enabled
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

import userRoutes from "./routes/user.routes.js";

app.get("/", (req, res) => {
  res.send("We are Listening");
});

import factCheckRoutes from "./routes/factCheck.routes.js";
app.use("/api/v1/users", userRoutes);
app.use("/api/fact-check", factCheckRoutes);

export { app };
