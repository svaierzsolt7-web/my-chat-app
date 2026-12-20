// Retired endpoint. Old tabs get a permanent response without reading the
// body, contacting any provider or accessing user data.
Deno.serve((request: Request) => {
  const headers = {
    "Access-Control-Allow-Origin": "https://svaierzsolt7-web.github.io",
    "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Cache-Control": "no-store",
  };
  if (request.method === "OPTIONS") return new Response(null, {status: 204, headers});
  return Response.json({error: "The website assistant has been retired."}, {status: 410, headers});
});
