export default async (request, context) => {
  if (request.method !== "POST") {
    return new Response("Method not allowed", { status: 405 });
  }

  const apiKey = Deno.env.get("ANTHROPIC_API_KEY");
  if (!apiKey) {
    return new Response(
      JSON.stringify({ error: "Сервер не настроен: отсутствует ANTHROPIC_API_KEY в переменных окружения." }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }

  const body = await request.text();

  let upstream;
  try {
    upstream = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01"
      },
      body
    });
  } catch (err) {
    return new Response(
      JSON.stringify({ error: "Не удалось связаться с Anthropic: " + err.message }),
      { status: 502, headers: { "Content-Type": "application/json" } }
    );
  }

  return new Response(upstream.body, {
    status: upstream.status,
    headers: {
      "Content-Type": upstream.headers.get("Content-Type") || "application/json"
    }
  });
};

export const config = {
  path: "/api/chat"
};
