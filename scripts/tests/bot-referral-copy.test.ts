import { expect, test } from "bun:test";
import { homeKeyboardStyle, referralCopyButton, referralShareAnchor } from "../../src/lib/bot/home-message";

const LINK = "https://t.me/QORIX3_bot?start=ref_6597840789";

test("referral row link opens the share sheet, never the bot's own /start", () => {
  const anchor = referralShareAnchor(LINK, "Join our shop", "Invite & earn");
  expect(anchor).toContain('href="https://t.me/share/url?url=');
  expect(anchor).toContain(encodeURIComponent(LINK));
  expect(anchor).not.toMatch(/href="https:\/\/t\.me\/[^"]*start=ref_/);
});

test("home design preserves callback, URL, premium emoji and clipboard actions", () => {
  const rows = [
    [{ text: "SHOP", callback_data: "shop:0", icon_custom_emoji_id: "5204116184986844054" }],
    [{ text: "Emails & Trials", url: "https://mailreader.click/" }],
    [referralCopyButton(LINK)],
    [{ text: "Clear Chat", callback_data: "clear" }],
  ];
  const result = homeKeyboardStyle(rows);
  result.forEach((row, index) => row.forEach(({ style: _style, ...action }, column) => {
    const { style: _oldStyle, ...original } = rows[index]?.[column] ?? {};
    expect(action).toEqual(original);
  }));
});

test("copy button copies the exact referral link in one tap", () => {
  expect(referralCopyButton(LINK)).toEqual({
    text: "🔗 Copy Referral Link",
    copy_text: { text: LINK },
    style: "primary",
  });
});
