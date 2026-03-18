export async function onRequest(context: any) {
  const { request } = context;
  const url = new URL(request.url);
  const pair = url.searchParams.get("pair") || "";

  if (!pair) {
    return new Response(JSON.stringify({ error: "Missing pair" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  const bithumbUrl = `https://api.bithumb.com/public/ticker/${pair}`;

  try {
    const res = await fetch(bithumbUrl, {
      method: "GET",
      headers: {
        "Accept": "application/json",
      },
    });

    if (!res.ok) {
      return new Response(JSON.stringify({ error: `Bithumb API error: ${res.status}` }), {
        status: res.status,
        headers: { "Content-Type": "application/json" },
      });
    }

    const data = await res.json();
    return new Response(JSON.stringify(data), {
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type",
      },
    });
  } catch (error: any) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}
