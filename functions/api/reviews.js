const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff"
    }
  });

async function hashIp(ip, salt) {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(ip + "|" + salt)
  );
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

export async function onRequestGet({ env }) {
  if (!env.REVIEWS_DB) {
    return json({ error: "Review storage is not configured yet." }, 503);
  }

  try {
    const { results = [] } = await env.REVIEWS_DB.prepare(
      "SELECT id, name, service, rating, message, created_at FROM reviews WHERE status = 'approved' ORDER BY created_at DESC LIMIT 50"
    ).all();

    return json({ items: results });
  } catch (error) {
    return json({ error: "Reviews are temporarily unavailable." }, 503);
  }
}

export async function onRequestPost({ request, env }) {
  if (!env.REVIEWS_DB || !env.REVIEWS_RATE_SALT) {
    return json({ error: "Review storage is not configured yet." }, 503);
  }

  const origin = request.headers.get("Origin");
  if (origin && origin !== new URL(request.url).origin) {
    return json({ error: "Request origin is not allowed." }, 403);
  }

  const contentLength = Number(request.headers.get("Content-Length") || 0);
  if (contentLength > 6000) {
    return json({ error: "Review is too large." }, 413);
  }

  let payload;
  try {
    payload = await request.json();
  } catch {
    return json({ error: "Invalid request body." }, 400);
  }

  // Honeypot: bots that fill this field receive a neutral success response.
  if (typeof payload.website === "string" && payload.website.trim()) {
    return json({ ok: true }, 202);
  }

  const name = typeof payload.name === "string" ? payload.name.trim().slice(0, 60) : "";
  const service = typeof payload.service === "string" ? payload.service.trim() : "";
  const message = typeof payload.review === "string" ? payload.review.trim() : "";
  const rating = Number(payload.rating);
  const allowedServices = ["Маникюр", "Педикюр", "Брови", "Ресницы", "Другое"];

  if (!allowedServices.includes(service)) {
    return json({ error: "Выберите услугу из списка." }, 400);
  }
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return json({ error: "Оценка должна быть от 1 до 5." }, 400);
  }
  if (message.length < 10 || message.length > 1200) {
    return json({ error: "Отзыв должен содержать от 10 до 1 200 символов." }, 400);
  }

  const ip = request.headers.get("CF-Connecting-IP");
  if (ip) {
    const ipHash = await hashIp(ip, env.REVIEWS_RATE_SALT);
    try {
      await env.REVIEWS_DB.prepare(
        "DELETE FROM review_rate_limits WHERE julianday(updated_at) < julianday('now', '-2 days')"
      ).run();

      const previous = await env.REVIEWS_DB.prepare(
        "SELECT attempts, window_started_at FROM review_rate_limits WHERE ip_hash = ?"
      ).bind(ipHash).first();

      const windowStart = previous?.window_started_at
        ? Date.parse(previous.window_started_at)
        : 0;
      const windowIsActive = Number.isFinite(windowStart) && windowStart > Date.now() - 60 * 60 * 1000;

      if (windowIsActive && Number(previous.attempts) >= 3) {
        return json({ error: "С этого соединения уже отправлено несколько отзывов. Попробуйте позже." }, 429);
      }

      if (windowIsActive) {
        await env.REVIEWS_DB.prepare(
          "UPDATE review_rate_limits SET attempts = attempts + 1, updated_at = datetime('now') WHERE ip_hash = ?"
        ).bind(ipHash).run();
      } else {
        await env.REVIEWS_DB.prepare(
          "INSERT INTO review_rate_limits (ip_hash, attempts, window_started_at, updated_at) VALUES (?, 1, datetime('now'), datetime('now')) ON CONFLICT(ip_hash) DO UPDATE SET attempts = 1, window_started_at = datetime('now'), updated_at = datetime('now')"
        ).bind(ipHash).run();
      }
    } catch (error) {
      return json({ error: "Не удалось проверить ограничение отправки. Попробуйте ещё раз." }, 503);
    }
  }

  const id = crypto.randomUUID();
  try {
    await env.REVIEWS_DB.prepare(
      "INSERT INTO reviews (id, name, service, rating, message, status) VALUES (?, ?, ?, ?, ?, 'pending')"
    ).bind(id, name || "Гость", service, rating, message).run();

    return json({ ok: true, id, status: "pending" }, 201);
  } catch (error) {
    return json({ error: "Не удалось сохранить отзыв. Попробуйте позже." }, 503);
  }
}
