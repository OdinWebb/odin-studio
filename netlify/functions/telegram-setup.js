exports.handler = async (event) => {
  const headers = { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" };
  if (event.httpMethod !== "GET") return { statusCode: 405, headers, body: JSON.stringify({ error: "Method not allowed" }) };
  const expected = process.env.TELEGRAM_SETUP_KEY;
  const supplied = event.headers["x-setup-key"] || event.headers["X-Setup-Key"];
  if (!expected || !supplied || supplied !== expected) return { statusCode: 401, headers, body: JSON.stringify({ error: "Unauthorized" }) };
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) return { statusCode: 500, headers, body: JSON.stringify({ error: "Bot token is not configured" }) };
  try {
    const response = await fetch("https://api.telegram.org/bot" + token + "/getUpdates?limit=100&allowed_updates=%5B%22message%22%2C%22my_chat_member%22%5D");
    const data = await response.json();
    if (!response.ok || !data.ok) return { statusCode: 502, headers, body: JSON.stringify({ error: "Telegram API request failed" }) };
    const chats = new Map();
    for (const update of data.result || []) {
      const chat = update.message?.chat || update.my_chat_member?.chat;
      if (chat && (chat.type === "group" || chat.type === "supergroup")) {
        chats.set(String(chat.id), { chat_id: String(chat.id), title: chat.title || "Telegram group", type: chat.type });
      }
    }
    return { statusCode: 200, headers, body: JSON.stringify({ groups: [...chats.values()], hint: chats.size ? undefined : "Send a new message in the group after adding the bot, then try again." }) };
  } catch (_) {
    return { statusCode: 502, headers, body: JSON.stringify({ error: "Could not contact Telegram" }) };
  }
};