import { describe, expect, test } from "bun:test";

import { isAllowedAddress } from "@/utils/web-address";

describe("isAllowedAddress", () => {
  test("with no host list, any web address is allowed and other schemes are not", () => {
    expect(isAllowedAddress("https://example.com/a", null)).toBe(true);
    expect(isAllowedAddress("http://example.com", null)).toBe(true);
    expect(isAllowedAddress("intent://open#Intent;end", null)).toBe(false);
    expect(isAllowedAddress("market://details?id=x", null)).toBe(false);
  });

  test("with a host list, only those hosts and their subdomains are allowed", () => {
    const hosts = ["youtube.com", "consent.google.com"];
    expect(isAllowedAddress("https://www.youtube.com/watch?v=x", hosts)).toBe(true);
    expect(isAllowedAddress("https://youtube.com/", hosts)).toBe(true);
    expect(isAllowedAddress("https://consent.google.com/ml?continue=x", hosts)).toBe(true);
    expect(isAllowedAddress("https://www.google.com/", hosts)).toBe(false);
    expect(isAllowedAddress("https://notyoutube.com/", hosts)).toBe(false);
    expect(isAllowedAddress("https://youtube.com.evil.example/", hosts)).toBe(false);
    expect(isAllowedAddress("intent://www.youtube.com/watch", hosts)).toBe(false);
    expect(isAllowedAddress("not a url", hosts)).toBe(false);
  });
});
