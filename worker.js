// Cloudflare Worker: дархостҳои сайтро ба Telegram мефиристад.
// Дар Settings → Variables ду "Secret" илова кунед: BOT_TOKEN ва CHAT_ID.

export default {
  async fetch(request, env) {
    const cors = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    };
    if (request.method === "OPTIONS") return new Response(null, { headers: cors });
    if (request.method !== "POST") return new Response("Method not allowed", { status: 405, headers: cors });

    let d;
    try { d = await request.json(); }
    catch { return new Response("Bad request", { status: 400, headers: cors }); }

    const c = (v, n = 300) => String(v ?? "").trim().slice(0, n);
    if (!c(d.name) || !c(d.phone)) return new Response("Missing fields", { status: 400, headers: cors });

    const text =
      "🆕 Фармоиши нав аз сайт\n\n" +
      `👤 Ном: ${c(d.name, 100)}\n` +
      `📞 Телефон: ${c(d.phone, 30)}\n` +
      `💧 Миқдор: ${c(d.qty, 10)} зарф\n` +
      `📍 Суроға: ${c(d.address)}\n` +
      `🏢 Ошёна: ${c(d.floor, 10)}\n` +
      `🚪 Хона: ${c(d.apt, 10)}\n` +
      `💬 Паём: ${c(d.message, 500) || "—"}`;

    // CHAT_ID метавонад якчанд рақам дошта бошад, бо вергул ҷудо карда шуда: 5095780198,123456789
    const ids = String(env.CHAT_ID).split(",").map((s) => s.trim()).filter(Boolean);
    const results = await Promise.all(
      ids.map((id) =>
        fetch(`https://api.telegram.org/bot${env.BOT_TOKEN}/sendMessage`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ chat_id: id, text }),
        }).catch(() => ({ ok: false }))
      )
    );
    const ok = results.some((r) => r.ok);

    return new Response(JSON.stringify({ ok }), {
      status: ok ? 200 : 502,
      headers: { ...cors, "Content-Type": "application/json" },
    });
  },
};