import { describe, expect, it } from "vitest";
import { setLocale } from "../src/i18n.js";
import { noticeLines } from "../src/notices.js";

describe("noticeLines", () => {
  setLocale("en");

  it("is empty for a live site", () => {
    expect(noticeLines({})).toEqual([]);
    expect(noticeLines(undefined)).toEqual([]);
  });

  it("shows the preview link of a free first site", () => {
    expect(noticeLines({ preview_url: "https://preview.spaicely.site/x" })).toEqual([
      "Preview, only for you, valid for a day: https://preview.spaicely.site/x",
    ]);
  });

  it("says a published version waits for a plan, with the link", () => {
    expect(noticeLines({ waiting_for_payment: true, preview_url: "https://p/x", subscription_url: "https://app/sites/1/hosting" })).toEqual([
      "Preview, only for you, valid for a day: https://p/x",
      "Not live yet: no plan chosen. Choose a plan: https://app/sites/1/hosting",
    ]);
  });

  it("says a new site needs a plan, also without a link", () => {
    expect(noticeLines({ payment_required: true })).toEqual(["Not live yet: no plan chosen. Choose one in the dashboard."]);
  });
});
