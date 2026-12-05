import { afterEach, expect, it, vi } from "vitest";
import { requestPersistentStorage } from "./persistence";
afterEach(() => vi.unstubAllGlobals());
it("requests persistence and returns the actual grant", async () => {
  const persist = vi.fn().mockResolvedValue(false);
  vi.stubGlobal("navigator", { storage: { persist } });
  expect(await requestPersistentStorage()).toBe(false);
  expect(persist).toHaveBeenCalledOnce();
  persist.mockResolvedValue(true);
  expect(await requestPersistentStorage()).toBe(true);
});
it("continues without persistence when WebView omits or rejects the API", async () => {
  vi.stubGlobal("navigator", {});
  expect(await requestPersistentStorage()).toBe(false);
  vi.stubGlobal("navigator", { storage: { persist: () => Promise.reject(new Error("unsupported")) } });
  expect(await requestPersistentStorage()).toBe(false);
});
