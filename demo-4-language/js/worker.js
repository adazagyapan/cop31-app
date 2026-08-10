const ALLOWED_ORIGIN = "*";

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") {
      return new Response(null, { headers: corsHeaders() });
    }

    if (request.method !== "POST") {
      return json({ error: "Use POST." }, 405);
    }

    let body;
    try {
      body = await request.json();
    } catch (err) {
      return json({ error: "Expected JSON." }, 400);
    }

    const text = (body.text || "").toString().slice(0, 2000);   
    const source = (body.source || "").toString();
    const target = (body.target || "").toString();

    if (!text || !target) {
      return json({ error: "text and target are required." }, 400);
    }
    if (source === target) {
      return json({ translation: text });
    }

    try {
      const translation = await translate(text, source, target, env);
      return json({ translation: translation });
    } catch (err) {
      return json({ error: "Translation failed." }, 502);
    }
  }
};

async function translate(text, source, target, env) {
  const res = await fetch("https://api-free.deepl.com/v2/translate", {
    method: "POST",
    headers: {
      "Authorization": "DeepL-Auth-Key " + env.DEEPL_KEY,
      "Content-Type": "application/x-www-form-urlencoded"
    },
    body: new URLSearchParams({
      text: text,
      target_lang: target.toUpperCase(),
      source_lang: source ? source.toUpperCase() : ""
    })
  });

  if (!res.ok) throw new Error("provider error " + res.status);

  const data = await res.json();
  return data.translations[0].text;
}

function corsHeaders() {
  return {
    "Access-Control-Allow-Origin": ALLOWED_ORIGIN,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type"
  };
}

function json(obj, status) {
  return new Response(JSON.stringify(obj), {
    status: status || 200,
    headers: Object.assign({ "Content-Type": "application/json" }, corsHeaders())
  });
}
