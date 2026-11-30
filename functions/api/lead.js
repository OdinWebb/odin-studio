const json = (body, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" }
});

export async function onRequestPost({ request, env }) {
  if (!env.TELEGRAM_BOT_TOKEN || !env.TELEGRAM_CHAT_ID) {
    return json({ ok: false, error: "telegram_not_configured" }, 503);
  }

  const contentType = request.headers.get("content-type") || "";
  if (!contentType.includes("application/json")) {
    return json({ ok: false, error: "invalid_content_type" }, 415);
  }

  let data;
  try {
    const raw = await request.text();
    if (raw.length > 12000) return json({ ok: false, error: "too_large" }, 413);
    data = JSON.parse(raw);
  } catch {
    return json({ ok: false, error: "invalid_json" }, 400);
  }

  // Honeypot field for basic bot filtering.
  if (typeof data.website === "string" && data.website.trim()) {
    return json({ ok: true });
  }

  const name = String(data.name || "").trim().slice(0, 120);
  const contact = String(data.contact || "").trim().slice(0, 180);
  const type = String(data.type || "").trim().slice(0, 160);
  const brief = String(data.brief || "").trim().slice(0, 3000);
  const consent = data.privacyConsent === true;

  if (name.length < 2 || !contact || !type || !consent) {
    return json({ ok: false, error: "validation_failed" }, 400);
  }

  const message = [
    "Новая заявка с сайта ODIN STUDIO",
    "",
    "Имя: " + name,
    "Контакт: " + contact,
    "Тип сайта: " + type,
    "Задача: " + (brief || "Не указана"),
    "",
    "Согласие на обработку данных отмечено в форме."
  ].join("\n");

  try {
    const telegramResponse = await fetch("https://api.telegram.org/bot" + env.TELEGRAM_BOT_TOKEN + "/sendMessage", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        chat_id: env.TELEGRAM_CHAT_ID,
        text: message,
        disable_web_page_preview: true
      })
    });

    const result = await telegramResponse.json().catch(() => ({}));
    if (!telegramResponse.ok || !result.ok) {
      return json({ ok: false, error: "telegram_delivery_failed" }, 502);
    }
    return json({ ok: true });
  } catch {
    return json({ ok: false, error: "delivery_unavailable" }, 502);
  }
}

export async function onRequest({ request }) {
  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: { "allow": "POST, OPTIONS" } });
  }
  return json({ ok: false, error: "method_not_allowed" }, 405);
}
