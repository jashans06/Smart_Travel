import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import morgan from "morgan";

import connectDB from "./config/db.js";
import { uploadDir } from "./config/multer.js";
import { notFound, errorHandler } from "./middleware/errorMiddleware.js";

import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import destinationRoutes from "./routes/destinationRoutes.js";
import tourRoutes from "./routes/tourRoutes.js";
import bookingRoutes from "./routes/bookingRoutes.js";
import reviewRoutes from "./routes/reviewRoutes.js";
import aiRoutes from "./routes/aiRoutes.js";
import contactRoutes from "./routes/contactRoutes.js";
import uploadRoutes from "./routes/uploadRoutes.js";

dotenv.config();

const app = express();
const clientUrl = process.env.CLIENT_URL || "http://localhost:5173";
const isDevelopment = process.env.NODE_ENV !== "production";
const isFrontendVercelOrigin = (origin) => {
  try {
    const url = new URL(origin);
    return (
      url.protocol === "https:" &&
      url.port === "" &&
      /^(?:smart-travel-frontend|tripwiseai(?:-frontend)?|trippwiseai)(?:-[a-z0-9-]+)?\.vercel\.app$/i.test(
        url.hostname
      )
    );
  } catch {
    return false;
  }
};

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || origin === clientUrl || isFrontendVercelOrigin(origin)) {
        return callback(null, true);
      }

      if (isDevelopment) {
        try {
          const { protocol, hostname } = new URL(origin);
          if (
            protocol === "http:" &&
            (hostname === "localhost" || hostname === "127.0.0.1")
          ) {
            return callback(null, true);
          }
        } catch {
          return callback(null, false);
        }
      }

      return callback(null, false);
    },
    credentials: true,
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

if (process.env.NODE_ENV !== "production") {
  app.use(morgan("dev"));
}

app.use("/uploads", express.static(uploadDir));

app.get("/api/health", (req, res) => {
  res.json({ success: true, message: "TripwiseAi API is running" });
});

app.use("/api", async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    next(error);
  }
});

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/uploads", uploadRoutes);
app.use("/api/destinations", destinationRoutes);
app.use("/api/tours", tourRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/contact", contactRoutes);

app.use(notFound);
app.use(errorHandler);

if (!process.env.VERCEL) {
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => {
    console.log(`TripwiseAi server running in ${process.env.NODE_ENV || "development"} mode on port ${PORT}`);
  });
}

export default app;
