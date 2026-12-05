import app from "../src/app.js";
import { initDB } from "../src/db/index.js";

let dbInitialized = false;
let initPromise = null;

const ensureDB = () => {
  if (dbInitialized) return Promise.resolve();
  if (!initPromise) {
    initPromise = initDB()
      .then(() => {
        dbInitialized = true;
      })
      .catch((err) => {
        initPromise = null;
        throw err;
      });
  }
  return initPromise;
};

export default async function handler(req, res) {
  await ensureDB();
  return app(req, res);
}
