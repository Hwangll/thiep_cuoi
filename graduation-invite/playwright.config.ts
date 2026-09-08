import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { defineConfig } from "@playwright/test";

const databaseDirectory = mkdtempSync(join(tmpdir(), "wedding-e2e-"));
process.once("exit", () => rmSync(databaseDirectory, { recursive: true, force: true }));

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  use: {
    baseURL: "http://127.0.0.1:3100",
    timezoneId: "America/Los_Angeles",
    reducedMotion: "reduce",
    trace: "retain-on-failure",
  },
  webServer: {
    env: { GUEST_STORAGE: "sqlite", GUEST_SQLITE_PATH: join(databaseDirectory, "guests.sqlite") },
    command: "npm run start -- --hostname 127.0.0.1 --port 3100",
    url: "http://127.0.0.1:3100",
    reuseExistingServer: false,
  },
});
