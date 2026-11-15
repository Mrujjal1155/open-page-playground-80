import { afterEach, beforeEach, expect, mock, test } from "bun:test";
import { uiBtn, uiUrlBtn } from "../../src/lib/bot/ui.server";
import { styleProfileRows } from "../../src/lib/bot/profile-layout";
import { sendMessage } from "../../src/lib/telegram.server";

const originalFetch = globalThis.fetch;
const originalToken = process.env["TELEGRAM_BOT_TOKEN"];
let calls: Array<{ method: string; body: Record<string, any> }> = [];

beforeEach(() => {
  calls = [];
  process.env["TELEGRAM_BOT_TOKEN"] = "mock-token-no-real-network";
  globalThis.fetch = mock(async (url: unknown, init?: RequestInit) => {
    calls.push({ method: String(url).split("/").pop() ?? "", body: JSON.parse(String(init?.body)) });
    return Response.json({ ok: true, result: { message_id: 7 } });
  }) as unknown as typeof fetch;
});
afterEach(() => {
  globalThis.fetch = originalFetch;
  if (originalToken === undefined) delete process.env["TELEGRAM_BOT_TOKEN"];
  else process.env["TELEGRAM_BOT_TOKEN"] = originalToken;
});

test("the profile keyboard reaches Telegram with the top two and bottom Back buttons blue", async () => {
  const s: Record<string, string> = { bot_username: "Resellio_bot", bot_name: "RESELLIO" };
  // Same rows the profile screen builds, same order.
  const kb = styleProfileRows([
    [uiBtn(s, "prof_orders_btn", "orders"), uiBtn(s, "prof_refer_btn", "refstore")],
    [uiUrlBtn(s, "prof_share_btn", "https://t.me/share/url?url=x")],
    [uiBtn(s, "prof_tiers_btn", "tiers")],
    [uiBtn(s, "prof_back_btn", "home")],
  ]);

  await sendMessage(6597840789, "<b>PROFILE</b>", kb);

  const rows = calls[0]?.body.reply_markup.inline_keyboard as Array<Array<Record<string, any>>>;
  const flat = rows.flat();
  expect(flat.map((b) => `${b.text}=${b.style ?? "plain"}`)).toEqual([
    "📦 Orders=primary",
    "📣 Refer & Earn=primary",
    "📨 Share Referral Link=success",
    "🏆 View Tiers=success",
    "◀️ Back=primary",
  ]);
});
