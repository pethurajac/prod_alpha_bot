export async function onRequest(context: any) {
  const { request } = context;

  if (request.method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Accept",
      },
    });
  }

  if (request.method !== "GET" && request.method !== "POST") {
    return new Response("Method Not Allowed", {
      status: 405,
      headers: { "Access-Control-Allow-Origin": "*" },
    });
  }

  // Server-side proxy to avoid browser CORS when requesting KuCoin WS bullet token.
  const kucoinRes = await fetch("https://api.kucoin.com/api/v1/bullet-public", {
    method: "POST",
    headers: { Accept: "application/json" },
  });

  const body = await kucoinRes.text();

  return new Response(body, {
    status: kucoinRes.status,
    headers: {
      "Content-Type": kucoinRes.headers.get("content-type") || "application/json",
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "no-store",
    },
  });
}

