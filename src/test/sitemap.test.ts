import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const xml = readFileSync("public/sitemap.xml", "utf8");
const paths = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => new URL(match[1]).pathname);

describe("public sitemap eligibility", () => {
  it("includes the Revenue Infrastructure Audit", () => {
    expect(paths).toContain("/audit");
  });
  it("excludes the deleted Forge Vault promotion", () => {
    expect(paths).not.toContain("/forge-vault");
  });
  it("excludes the deleted affiliate page", () => {
    expect(paths).not.toContain("/affiliate");
  });
  it("excludes private audit journey pages", () => {
    expect(paths.filter((path) => path.startsWith("/audit/"))).toEqual([]);
  });
  it("includes both new December research briefings", () => {
    expect(paths).toContain("/insights/cash-flow-management-service-businesses-revenue-to-cash-gap");
    expect(paths).toContain("/insights/ai-automation-roi-service-businesses-accepted-output");
  });
});