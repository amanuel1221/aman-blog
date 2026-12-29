import { vi, afterEach } from "vitest";
process.env.JWT_SECRET = "test-only-secret-for-vitest";
// FULL isolation per test
afterEach(() => {
  vi.clearAllMocks();
  vi.resetModules();
  vi.restoreAllMocks();
});