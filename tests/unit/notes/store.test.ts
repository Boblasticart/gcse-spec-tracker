import { describe, expect, it } from "vitest";

import { hasLegacyNotes, isLegacySpecId, noteShardPath } from "@/lib/notes/store";

describe("note storage", () => {
  it("keeps legacy notes where they are", () => {
    expect(isLegacySpecId("phy")).toBe(true);
    expect(noteShardPath("phy.0.1")).toBeNull();
  });

  it("puts catalogue notes in one static file per topic", () => {
    expect(noteShardPath("phy_ocra.12.3")).toBe("/content/notes/phy_ocra/12.json");
  });

  it("stores Edexcel Business notes like a catalogue spec's, because it never had legacy ones", () => {
    expect(isLegacySpecId("bus")).toBe(true);
    expect(hasLegacyNotes("bus")).toBe(false);
    expect(hasLegacyNotes("phy")).toBe(true);
    expect(noteShardPath("bus.3.1")).toBe("/content/notes/bus/3.json");
  });

  it("refuses odd ids", () => {
    expect(noteShardPath("../x.0.0")).toBeNull();
    expect(noteShardPath("toString.0.0")).toBeNull();
    expect(noteShardPath("phy_ocra.1")).toBeNull();
  });
});
