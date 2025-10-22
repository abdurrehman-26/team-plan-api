import express from "express";
import cookieParser from "cookie-parser";
import userRouter from "./user/user.route.js";
import teamRouter from "./team/team.route.js";
import tasksRouter from "./task/task.route.js";
import errorHandler from "./middlewares/error.middleware.js";
import notFound from "./middlewares/notFound.middleware.js";
import connectdb from "./db/index.js";
import cors from "cors";

const app = express();

const allowedOrigin = process.env.ALLOWED_CORS_ORIGIN;

if (!allowedOrigin || allowedOrigin.length === 0) {
  throw new Error("ALLOWED_CORS_ORIGIN not set in .env");
}

app.use(
  cors({
    origin: allowedOrigin,
    credentials: true,
  })
);

const PORT = 8000;

connectdb();

app.use(cookieParser());

app.use(express.json());

app.use("/api/v1/", userRouter);
app.use("/api/v1/", teamRouter);
app.use("/api/v1/", tasksRouter);

app.use(notFound);

app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`BrainStorm API running on Port ${PORT}`);
});
