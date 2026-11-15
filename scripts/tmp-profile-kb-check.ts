// Temporary live check: drive the real bot callback path for the profile screen
// and print the button colours Telegram would receive. Nothing is sent for real.
process.env["TELEGRAM_BOT_TOKEN"] = "mock-token-no-real-network";

const calls: Array<{ method: string; body: any }> = [];
globalThis.fetch = (async (url: unknown, init?: RequestInit) => {
  const method = String(url).split("/").pop() ?? "";
  let body: any = {};
  try {
    body = JSON.parse(String(init?.body));
  } catch {
    body = {};
  }
  calls.push({ method, body });
  return Response.json({ ok: true, result: { message_id: 7 } });
}) as unknown as typeof fetch;

const { handleUpdate } = await import("@/lib/bot/engine.server");

await handleUpdate({
  callback_query: {
    id: "q1",
    from: { id: 6597840789, username: "QORIXadmin", is_bot: false },
    message: { message_id: 1, chat: { id: 6597840789, type: "private" }, date: 1 },
    data: "profile",
  },
});

let shown = 0;
for (const c of calls) {
  const kb = c.body?.reply_markup?.inline_keyboard;
  if (!kb) continue;
  shown++;
  console.log(`--- ${c.method} ---`);
  for (const row of kb) {
    console.log(row.map((b: any) => `${b.text} => ${b.style ?? "(plain)"}`).join("  |  "));
  }
}
if (!shown) console.log("no keyboard captured", calls.map((c) => c.method).join(","));
