const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff"
    }
  });

async function tokenMatches(provided, expected) {
  if (!provided || !expected) return false;
  const encoder = new TextEncoder();
  const [a, b] = await Promise.all([
    crypto.subtle.digest("SHA-256", encoder.encode(provided)),
    crypto.subtle.digest("SHA-256", encoder.encode(expected))
  ]);
  const left = new Uint8Array(a);
  const right = new Uint8Array(b);
  let difference = 0;
  for (let i = 0; i < left.length; i++) difference |= left[i] ^ right[i];
  return difference === 0;
}

async function authorize(request, env) {
  const header = request.headers.get("Authorization") || "";
  const provided = header.startsWith("Bearer ") ? header.slice(7).trim() : "";
  return tokenMatches(provided, env.REVIEWS_ADMIN_TOKEN);
}

export async function onRequestGet({ request, env }) {
  if (!(await authorize(request, env))) {
    return json({ error: "Доступ запрещён." }, 401);
  }
  if (!env.REVIEWS_DB) {
    return json({ error: "База отзывов не подключена." }, 503);
  }

  const url = new URL(request.url);
  const status = url.searchParams.get("status") || "pending";
  if (!["pending", "approved", "rejected"].includes(status)) {
    return json({ error: "Неизвестный статус очереди." }, 400);
  }

  try {
    const { results = [] } = await env.REVIEWS_DB.prepare(
      "SELECT id, name, service, rating, message, created_at FROM reviews WHERE status = ? ORDER BY created_at DESC LIMIT 100"
    ).bind(status).all();
    return json({ items: results });
  } catch {
    return json({ error: "Не удалось получить список отзывов." }, 503);
  }
}

export async function onRequestPost({ request, env }) {
  if (!(await authorize(request, env))) {
    return json({ error: "Доступ запрещён." }, 401);
  }
  if (!env.REVIEWS_DB) {
    return json({ error: "База отзывов не подключена." }, 503);
  }

  let payload;
  try {
    payload = await request.json();
  } catch {
    return json({ error: "Некорректный запрос." }, 400);
  }

  const id = typeof payload.id === "string" ? payload.id : "";
  const action = payload.action;
  if (!id || !["approve", "reject", "delete"].includes(action)) {
    return json({ error: "Укажите отзыв и действие." }, 400);
  }

  try {
    if (action === "delete") {
      const result = await env.REVIEWS_DB.prepare(
        "DELETE FROM reviews WHERE id = ?"
      ).bind(id).run();
      if (!result.meta?.changes) return json({ error: "Отзыв не найден." }, 404);
      return json({ ok: true, status: "deleted" });
    }

    const status = action === "approve" ? "approved" : "rejected";
    const result = await env.REVIEWS_DB.prepare(
      "UPDATE reviews SET status = ? WHERE id = ? AND status = 'pending'"
    ).bind(status, id).run();

    if (!result.meta?.changes) {
      return json({ error: "Отзыв уже обработан или не найден." }, 404);
    }
    return json({ ok: true, status });
  } catch {
    return json({ error: "Не удалось обновить отзыв." }, 503);
  }
}
