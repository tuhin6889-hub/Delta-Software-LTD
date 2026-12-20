import { describe, expect, it } from "vitest";
import { agentReply, voiceReply } from "../src/lib/agentBrain";
import { isCovered } from "../src/lib/coverage";

describe("agentReply", () => {
  it("returns greeting for empty input", () => {
    expect(agentReply("").intent).toBe("greeting");
  });
  it("classifies package question in Bangla", () => {
    expect(agentReply("প্যাকেজ কী কী আছে?").intent).toBe("package_info");
  });
  it("classifies package question in English", () => {
    expect(agentReply("What packages do you have?").intent).toBe("package_info");
  });
  it("classifies no-internet complaint", () => {
    expect(agentReply("আমার ইন্টারনেট চলছে না").intent).toBe("no_internet");
  });
  it("classifies billing question", () => {
    expect(agentReply("বিকাশে বিল কিভাবে দিব?").intent).toBe("billing");
  });
  it("escalates complaint to branch manager", () => {
    const r = agentReply("বারবার সমস্যা হচ্ছে, ম্যানেজারের সাথে কথা বলতে চাই");
    expect(r.escalate).toBe(true);
    expect(r.reply).toContain("মাহমুদুল হাসান");
  });
  it("escalates callback request", () => {
    expect(agentReply("আমাকে কলব্যাক দিন").escalate).toBe(true);
  });
  it("falls back on unknown input with hotline", () => {
    const r = agentReply("আজকের আবহাওয়া কেমন?");
    expect(r.intent).toBe("fallback");
    expect(r.reply).toContain("01719394430");
  });
});

describe("voiceReply", () => {
  it("keeps intent but shortens reply for voice channel", () => {
    const chat = agentReply("নতুন সংযোগ নিতে চাই");
    const voice = voiceReply("নতুন সংযোগ নিতে চাই");
    expect(voice.intent).toBe(chat.intent);
    expect(voice.reply.length).toBeLessThanOrEqual(chat.reply.length);
  });
});

describe("coverage", () => {
  it("matches known areas", () => {
    expect(isCovered("ত্রিশাল")).toBe(true);
    expect(isCovered("Mymensingh Sadar")).toBe(true);
  });
  it("rejects unknown areas", () => {
    expect(isCovered("সিলেট")).toBe(false);
  });
});
