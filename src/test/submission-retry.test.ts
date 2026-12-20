import { describe, expect, it } from "vitest";
import { hashRetryToken, validRetryToken } from "../../supabase/functions/_shared/submission-retry";

describe("public submission retry credentials", () => {
  it("requires a 256-bit random credential", () => {
    expect(validRetryToken("a".repeat(64))).toBe(true);
    expect(validRetryToken("a".repeat(63))).toBe(false);
    expect(validRetryToken("z".repeat(64))).toBe(false);
  });

  it("stores only a deterministic hash and distinguishes different credentials", async () => {
    const token = "0123456789abcdef".repeat(4);
    const hash = await hashRetryToken(token);
    expect(hash).toMatch(/^[0-9a-f]{64}$/);
    expect(hash).not.toBe(token);
    expect(await hashRetryToken(token)).toBe(hash);
    expect(await hashRetryToken("f".repeat(64))).not.toBe(hash);
  });
});
