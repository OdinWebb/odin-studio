const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff"
    }
  });

export async function onRequestGet({ env }) {
  if (!env.REVIEWS_DB) {
    return json({ error: "Review storage is not configured yet." }, 503);
  }

  try {
    const { results = [] } = await env.REVIEWS_DB.prepare(
      "SELECT id, name, service, rating, message, created_at FROM reviews WHERE status = 'approved' ORDER BY created_at DESC LIMIT 50"
    ).all();
    return json({ items: results });
  } catch {
    return json({ error: "Reviews are temporarily unavailable." }, 503);
  }
}

export async function onRequestPost({ request, env }) {
  if (!env.REVIEWS_DB) {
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

  // Honeypot: automated submissions are discarded without exposing moderation.
  if (typeof payload.website === "string" && payload.website.trim()) {
    return json({ ok: true }, 202);
  }

  if (payload.consent !== true) {
    return json({ error: "Подтвердите согласие на отправку отзыва." }, 400);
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

  try {
    const id = crypto.randomUUID();
    await env.REVIEWS_DB.prepare(
      "INSERT INTO reviews (id, name, service, rating, message, status) VALUES (?, ?, ?, ?, ?, 'pending')"
    ).bind(id, name || "Гость", service, rating, message).run();

    return json({ ok: true, id, status: "pending" }, 201);
  } catch {
    return json({ error: "Не удалось сохранить отзыв. Попробуйте позже." }, 503);
  }
}
