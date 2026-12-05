import app from "./app.js";
import config from "./config/config.js";
import { initDB } from "./db/index.js";

const main = async () => {
  try {
    await initDB();
    app.listen(config.port, () => {
      console.log(`Express server is running on port ${config.port}`);
    });
  } catch (err) {
    console.error("Failed to initialize database or start server:", err);
    process.exit(1);
  }
};

main();
