const backend = process.env.ZAVLEA_API_PROXY?.trim();
let origin;
try {
  origin = new URL(backend);
} catch {
  throw new Error(
    "Set ZAVLEA_API_PROXY in Vercel to the public HTTPS URL of your ZAVLEA backend.",
  );
}

if (
  origin.protocol !== "https:" ||
  origin.pathname !== "/" ||
  origin.username ||
  origin.password ||
  origin.search ||
  origin.hash ||
  origin.hostname === "localhost" ||
  origin.hostname.endsWith(".localhost") ||
  origin.hostname === "[::1]" ||
  origin.hostname.startsWith("127.")
) {
  throw new Error(
    "ZAVLEA_API_PROXY must be the backend's public HTTPS base URL, without /api.",
  );
}

export const config = {
  rewrites: [
    { source: "/api/:path*", destination: `${origin.origin}/api/:path*` },
    { source: "/(.*)", destination: "/index.html" },
  ],
};
