import fs from "fs";

const logger = (req, _res, next) => {
  const log = `\nMethod: ${req.method} | URL: ${req.url} | Time: ${Date.now()}\n`;
  if (process.env.VERCEL) {
    console.log(log.trim());
  } else {
    fs.appendFile("logger.txt", log, (err) => {
      if (err) {
        console.error("Failed to write request log:", err);
      }
    });
  }
  next();
};

export default logger;
