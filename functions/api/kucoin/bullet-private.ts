function b64(bytes: ArrayBuffer) {
  let binary = "";
  const arr = new Uint8Array(bytes);
  for (let i = 0; i < arr.length; i++) binary += String.fromCharCode(arr[i]);
  // btoa is available in Workers runtime
  return btoa(binary);
}

async function hmacSha256Base64(secret: string, message: string) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(message));
  return b64(sig);
}

export async function onRequest(context: any) {
  const { request, env } = context;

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

  const apiKey = env?.KUCOIN_KEY;
  const apiSecret = env?.KUCOIN_SECRET;
  const apiPassphrase = env?.KUCOIN_PASSPHRASE;

  if (!apiKey || !apiSecret || !apiPassphrase) {
    return new Response(
      JSON.stringify({
        code: "MISSING_ENV",
        msg: "Missing KUCOIN_KEY / KUCOIN_SECRET / KUCOIN_PASSPHRASE",
      }),
      {
        status: 500,
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*",
          "Cache-Control": "no-store",
        },
      }
    );
  }

  // KuCoin bullet-private signing
  const method = "POST";
  const endpointPath = "/api/v1/bullet-private";
  const body = ""; // empty body
  const ts = Date.now().toString();
  const strToSign = ts + method + endpointPath + body;

  const signature = await hmacSha256Base64(apiSecret, strToSign);
  const passphrase = await hmacSha256Base64(apiSecret, apiPassphrase);

  const kucoinRes = await fetch("https://api.kucoin.com/api/v1/bullet-private", {
    method,
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      "KC-API-KEY": apiKey,
      "KC-API-SIGN": signature,
      "KC-API-TIMESTAMP": ts,
      "KC-API-PASSPHRASE": passphrase,
      "KC-API-KEY-VERSION": "2",
    },
  });

  const text = await kucoinRes.text();

  return new Response(text, {
    status: kucoinRes.status,
    headers: {
      "Content-Type": kucoinRes.headers.get("content-type") || "application/json",
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "no-store",
    },
  });
}

