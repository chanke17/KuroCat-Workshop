export async function onRequest(context) {
  const url = new URL(context.request.url);
  if (url.pathname === "/community-plugins/README.md") {
    return new Response(null, {
      status: 301,
      headers: { Location: "/plugins/" },
    });
  }
  if (url.pathname === "/mcp/README.md") {
    return new Response(null, {
      status: 301,
      headers: { Location: "https://kurocat.cc/skins-and-plugins/" },
    });
  }
  return context.next();
}
