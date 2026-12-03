import { describe, expect, it, beforeEach } from "vitest";
import { customerApi, riderApi, publicApi } from "@/api/client";
import { STORAGE_KEYS } from "@/config/env";

describe("API Token Isolation", () => {
  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem(STORAGE_KEYS.CUSTOMER_TOKEN, "cust-jwt-123");
    localStorage.setItem(STORAGE_KEYS.RIDER_TOKEN, "rider-jwt-456");
  });

  it("attaches customerToken only to customerApi", async () => {
    const reqHandler = customerApi.interceptors.request.handlers[0].fulfilled;
    const cfg = await reqHandler({ headers: {} });
    expect(cfg.headers.Authorization).toBe("Bearer cust-jwt-123");
  });

  it("attaches riderToken only to riderApi", async () => {
    const reqHandler = riderApi.interceptors.request.handlers[0].fulfilled;
    const cfg = await reqHandler({ headers: {} });
    expect(cfg.headers.Authorization).toBe("Bearer rider-jwt-456");
  });

  it("does not attach any JWT to publicApi", async () => {
    const reqHandler = publicApi.interceptors.request.handlers[0].fulfilled;
    const cfg = await reqHandler({ headers: {} });
    expect(cfg.headers.Authorization).toBeUndefined();
  });
});
