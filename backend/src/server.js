import { app } from "./app.js";
import { config } from "./config.js";
import { pool, query } from "./db.js";

try {
  await query("SELECT 1");
} catch (error) {
  console.error("Database connection failed:", error.message);
  process.exit(1);
}

const server = app.listen(config.PORT, () => {
  console.log(`星火 SPARK backend listening on http://localhost:${config.PORT}`);
  console.log(`Allowed origins: ${config.allowedOrigins.join(", ")}`);
});

// Large video uploads must not be cut off by Node's default request timeout.
server.requestTimeout = 0;

async function shutdown(signal) {
  console.log(`\n${signal} received, shutting down...`);
  server.close(async () => {
    await pool.end();
    process.exit(0);
  });

  setTimeout(() => process.exit(1), 10_000).unref();
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
