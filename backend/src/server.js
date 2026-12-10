const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const morgan = require("morgan");

const env = require("./config/env");
const { connectDB } = require("./config/db");
const { notFound, errorHandler } = require("./middlewares/errorHandler");

const healthRouter = require("./routes/health");
const authRouter = require("./routes/auth");
const resumeRouter = require("./routes/resumes");
console.log("RESUME ROUTER:", resumeRouter);
console.log("RESUME ROUTER KEYS:", Object.keys(resumeRouter || {}));
console.log("RESUME ROUTER DEFAULT:", resumeRouter?.default);

const dashboardRouter = require("./routes/dashboard");
const insightsRouter = require("./routes/insights");
const versionsRouter = require("./routes/versions");
const historyRouter = require("./routes/history");

console.log("=== EXPRESS HANDLER DIAGNOSTICS ===");

const handlers = {
  cors: cors,
  cookieParser: cookieParser,
  morgan: morgan,
  healthRouter,
  authRouter,
  resumeRouter,
  dashboardRouter,
  insightsRouter,
  versionsRouter,
  historyRouter,
  notFound,
  errorHandler,
};

for (const [name, handler] of Object.entries(handlers)) {
  console.log(
    `${name}:`,
    typeof handler,
    handler?.constructor?.name
  );
}

console.log("===================================");

const app = express();

app.set("trust proxy", 1);
app.use(
  cors({
    origin: true,
    credentials: true,
  }),
);
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));
app.use(cookieParser());

if (!env.isProd) app.use(morgan("dev"));

app.use("/api/health", healthRouter);
app.use("/api/auth", authRouter);
app.use("/api/resumes", resumeRouter);
app.use("/api/dashboard", dashboardRouter);
app.use("/api/insights", insightsRouter);
app.use("/api/versions", versionsRouter);
app.use("/api/history", historyRouter);

app.use(notFound);
app.use(errorHandler);

async function start() {
  try {
    await connectDB();
    app.listen(env.port, () => {
      console.log(
        `Server listening on http://localhost:${env.port} (${env.nodeEnv})`,
      );
    });
  } catch (err) {
    console.error("Failed to start server:", err.message);
    process.exit(1);
  }
}

process.on("unhandledRejection", (reason) => {
  console.error("Unhandled rejection:", reason);
});

start();

module.exports = app;
