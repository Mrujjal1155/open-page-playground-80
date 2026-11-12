export type HomeMessageContent = {
  header: string;
  greeting: string;
  welcome: string;
  choose: string;
  account: Array<[string, string]>;
  wallet: Array<[string, string]>;
  referrals: Array<[string, string]>;
  menu?: Array<[string, string]>;
};

/** Cells contain already-escaped inline HTML, including configured custom emojis. */
export function buildHomeMessage(content: HomeMessageContent): string {
  const menu = content.menu ?? [];
  return `${content.header}\n\n${content.greeting}\n\n` +
    (content.welcome ? `${content.welcome}\n\n` : "") +
    (menu.length ? `<blockquote>${menu.map(([label, description]) =>
      `${label} — ${description}`).join("\n")}</blockquote>\n\n` : "") +
    `📢 <b>Channel:</b> <a href="https://t.me/qorixlab">Official Channel</a>\n` +
    `👥 <b>Group:</b> <a href="https://t.me/QORIXCHAT">Community Group</a>\n\n` +
    content.choose;
}

/** Native theme colours: blue edges, unhighlighted middle; preserve every action and emoji. */
export function homeKeyboardStyle<T extends { style?: string }>(rows: T[][]): Array<Array<T & { style: "primary" | "default" }>> {
  return rows.map((row, index) => row.map((button) => ({
    ...button, style: index === 0 || index === rows.length - 1 ? "primary" : "default",
  })));
}

/** Older Bot API servers get readable sections, never unsupported table tags. */
export function homeMessageFallback(html: string): string {
  return html.replace(/<h[1-6]>([\s\S]*?)<\/h[1-6]>/gi, "\n<b>$1</b>\n")
    .replace(/<tr><td>([\s\S]*?)<\/td><td[^>]*>([\s\S]*?)<\/td><\/tr>/gi, "$1: $2\n")
    .replace(/<\/?table\b[^>]*>/gi, "")
    .replace(/<p>/gi, "").replace(/<\/p>/gi, "\n")
    .trim();
}

/** Referral row link: opens Telegram's share sheet, never the bot's own /start. */
export function referralShareAnchor(link: string, shareText: string, label: string): string {
  const href = `https://t.me/share/url?url=${encodeURIComponent(link)}&text=${encodeURIComponent(shareText)}`;
  return `<a href="${href}">${label}</a>`;
}

/** One-tap copy button for the home screen — copies the user's referral link. */
export function referralCopyButton(link: string): { text: string; copy_text: { text: string }; style: "primary" } {
  return { text: "🔗 Copy Referral Link", copy_text: { text: link.slice(0, 256) }, style: "primary" };
}