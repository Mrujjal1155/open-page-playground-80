import { describe, expect, it } from "bun:test";
import { PROFILE_BUTTON_COLORS, styleProfileRows } from "../../src/lib/bot/profile-layout";
import type { BotButtonStyle } from "../../src/lib/bot/shop-layout";

type Btn = { text: string; callback_data?: string; url?: string; style?: BotButtonStyle };

/** The profile keyboard exactly as the bot draws it: 2 top buttons, 2 middle rows, 1 bottom button. */
const PROFILE_ROWS: Btn[][] = [
  [
    { text: "📦 Orders", callback_data: "orders" },
    { text: "📣 Refer & Earn", callback_data: "refstore" },
  ],
  [{ text: "📨 Share Referral Link", url: "https://t.me/share/url?url=x" }],
  [{ text: "🏆 View Tiers", callback_data: "tiers" }],
  [{ text: "◀️ Back", callback_data: "home", style: "danger" }],
];

describe("profile screen button colours", () => {
  it("the two buttons at the top are blue", () => {
    const [top] = styleProfileRows(PROFILE_ROWS);
    expect(top.map((b) => b.style)).toEqual(["primary", "primary"]);
    expect([PROFILE_BUTTON_COLORS.orders, PROFILE_BUTTON_COLORS.refer]).toEqual(["primary", "primary"]);
  });

  it("the single Back button at the bottom is blue, not the red it would get by default", () => {
    const kb = styleProfileRows(PROFILE_ROWS);
    expect(kb[kb.length - 1]![0]!.style).toBe("primary");
  });

  it("the two middle rows keep the green menu colour", () => {
    const kb = styleProfileRows(PROFILE_ROWS);
    expect(kb[1]![0]!.style).toBe("success");
    expect(kb[2]![0]!.style).toBe("success");
  });

  it("only colours change — labels, links and row layout stay the same", () => {
    const kb = styleProfileRows(PROFILE_ROWS);
    expect(kb.map((r) => r.map((b) => b.text))).toEqual(PROFILE_ROWS.map((r) => r.map((b) => b.text)));
    expect(kb[1]![0]!.url).toBe("https://t.me/share/url?url=x");
    expect(kb[0]![0]!.callback_data).toBe("orders");
  });

  it("an unexpected layout is left alone instead of mis-colouring buttons", () => {
    const short: Btn[][] = [[{ text: "📦 Orders", callback_data: "orders" }]];
    expect(styleProfileRows(short)).toBe(short);
  });
});
