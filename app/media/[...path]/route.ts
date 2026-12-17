import { jsonResponse } from "@/lib/api/errors";
import { readMedia } from "@/lib/media";

// D-003-01: archivos subidos servidos sin login (`MEDIA_URL = '/media/'` del legado). Cualquier
// segmento `..`, ruta absoluta o archivo inexistente → 404. Tipo por extensión y `nosniff`
// (D-003-02) para que nada se interprete como HTML.
const NOT_FOUND = { detail: "No encontrado." };

export async function GET(_request: Request, { params }: RouteContext<"/media/[...path]">) {
  const { path: segments } = await params;
  let decoded: string[];
  try {
    decoded = segments.map((segment) => decodeURIComponent(segment));
  } catch {
    return jsonResponse(NOT_FOUND, 404);
  }
  if (decoded.some((segment) => segment.includes("/") || segment.includes("\\"))) {
    return jsonResponse(NOT_FOUND, 404);
  }
  const file = await readMedia(decoded.join("/"));
  if (!file) return jsonResponse(NOT_FOUND, 404);
  return new Response(new Uint8Array(file.body), {
    status: 200,
    headers: {
      "Content-Type": file.contentType,
      "Content-Length": String(file.body.length),
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
