import { existsSync, mkdtempSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  absoluteMediaUrl,
  checkUpload,
  detectImage,
  INVALID_IMAGE_MESSAGE,
  MAX_UPLOAD_BYTES,
  mediaRoot,
  mediaUrl,
  resolveMediaPath,
  sanitizeFileName,
  saveUpload,
  TOO_LARGE_MESSAGE,
} from "@/lib/media";
import { bigPng, file, GIF_BYTES, HTML_BYTES, JPEG_BYTES, PNG_BYTES, WEBP_BYTES } from "../helpers/images";

let root: string;

beforeEach(() => {
  root = mkdtempSync(path.join(tmpdir(), "fauna-media-"));
  process.env.MEDIA_ROOT = root;
});

afterEach(() => {
  rmSync(root, { recursive: true, force: true });
  delete process.env.MEDIA_ROOT;
});

describe("lib/media — firma de bytes (D-003-02)", () => {
  it("reconoce PNG, JPEG, GIF y WEBP por el contenido", () => {
    expect(detectImage(PNG_BYTES)?.ext).toBe("png");
    expect(detectImage(JPEG_BYTES)?.ext).toBe("jpg");
    expect(detectImage(GIF_BYTES)?.ext).toBe("gif");
    expect(detectImage(WEBP_BYTES)?.ext).toBe("webp");
  });

  it("rechaza HTML, SVG y archivos vacíos aunque el nombre diga .png", async () => {
    expect(detectImage(HTML_BYTES)).toBeNull();
    expect(detectImage(Buffer.from("<svg xmlns='http://www.w3.org/2000/svg'/>"))).toBeNull();
    await expect(checkUpload(file(HTML_BYTES, "icono.png"))).rejects.toThrow(INVALID_IMAGE_MESSAGE);
    await expect(checkUpload(file(new Uint8Array(), "vacio.png"))).rejects.toThrow(INVALID_IMAGE_MESSAGE);
  });

  it("tamaño máximo de 5 242 880 bytes", async () => {
    expect(MAX_UPLOAD_BYTES).toBe(5_242_880);
    await expect(checkUpload(bigPng(MAX_UPLOAD_BYTES))).resolves.toMatchObject({ kind: { ext: "png" } });
    await expect(checkUpload(bigPng(MAX_UPLOAD_BYTES + 1))).rejects.toThrow(TOO_LARGE_MESSAGE);
  });
});

describe("lib/media — nombre y ruta (D-003-01)", () => {
  it("sanea el nombre y usa la extensión del tipo detectado", () => {
    const png = { ext: "png" as const, mime: "image/png" };
    const jpg = { ext: "jpg" as const, mime: "image/jpeg" };
    expect(sanitizeFileName("derrame.png", png)).toBe("derrame.png");
    expect(sanitizeFileName("Fauna atropellada (1).PNG", png)).toBe("Fauna_atropellada__1_.png");
    expect(sanitizeFileName("../../etc/ícono.gif", png)).toBe("_cono.png");
    expect(sanitizeFileName("foto.jpeg", jpg)).toBe("foto.jpeg");
    expect(sanitizeFileName("foto.png", jpg)).toBe("foto.jpg");
    expect(sanitizeFileName("...", png)).toBe("archivo.png");
    expect(sanitizeFileName("", png)).toBe("archivo.png");
  });

  it("guarda en <dir>/<nombre> y no sobrescribe: añade _ + 7 caracteres", async () => {
    const first = await saveUpload(file(PNG_BYTES, "derrame.png"), "emergencies/7");
    expect(first).toBe("emergencies/7/derrame.png");
    expect(existsSync(path.join(root, first))).toBe(true);
    const second = await saveUpload(file(PNG_BYTES, "derrame.png"), "emergencies/7");
    expect(second).toMatch(/^emergencies\/7\/derrame_[A-Za-z0-9]{7}\.png$/);
    expect(readdirSync(path.join(root, "emergencies/7"))).toHaveLength(2);
  });

  it("rechaza rutas con .., absolutas o vacías", () => {
    expect(resolveMediaPath("../.env")).toBeNull();
    expect(resolveMediaPath("emergencies/../../.env")).toBeNull();
    expect(resolveMediaPath("/etc/passwd")).toBeNull();
    expect(resolveMediaPath("emergencies//x.png")).toBeNull();
    expect(resolveMediaPath("a\\..\\b")).toBeNull();
    expect(resolveMediaPath("emergencies/7/derrame.png")).toBe(path.join(root, "emergencies/7/derrame.png"));
  });

  it("MEDIA_ROOT por defecto ./data/media; URLs relativa y absoluta", () => {
    expect(mediaRoot({})).toBe(path.resolve("./data/media"));
    expect(mediaUrl("emergencies/7/derrame.png")).toBe("/media/emergencies/7/derrame.png");
    expect(mediaUrl("")).toBeNull();
    process.env.APP_BASE_URL = "http://localhost:3000";
    expect(absoluteMediaUrl("emergencies/7/derrame.png")).toBe("http://localhost:3000/media/emergencies/7/derrame.png");
    expect(absoluteMediaUrl("")).toBeNull();
  });
});
