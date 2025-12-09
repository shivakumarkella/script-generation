import fs from "fs";
import path from "path";
import dotenv from "dotenv";

dotenv.config();

function resolvePath(filePath: string): string {
  return path.isAbsolute(filePath)
    ? filePath
    : path.resolve(process.cwd(), filePath);
}

export function loadConfig() {
  const raw = JSON.parse(
    fs.readFileSync(path.resolve(process.cwd(), "config.json"), "utf-8")
  );

  const resolved = JSON.parse(
    JSON.stringify(raw).replace(/\$\{([^}]+)}/g, (_, key) => {
      const envValue = process.env[key];
      if (!envValue) {
        throw new Error(`Missing environment variable: ${key}`);
      }
      // Escape the resolved path so backslashes (Windows paths) don't break JSON parsing
      const escaped = JSON.stringify(resolvePath(envValue));
      return escaped.substring(1, escaped.length - 1);
    })
  );

  return resolved;
}
