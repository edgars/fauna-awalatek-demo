import { afterEach } from "vitest";

// Valores por defecto de entorno de las pruebas (cada prueba puede sobrescribirlos).
process.env.APP_BASE_URL ??= "http://localhost:3000";
process.env.PRISMA_HIDE_UPDATE_MESSAGE = "1";
process.env.AUTH_SECRET ??= "secreto-de-pruebas-con-mas-de-32-caracteres";

if (typeof window !== "undefined") {
  await import("@testing-library/jest-dom/vitest");
  const { cleanup } = await import("@testing-library/react");
  afterEach(() => cleanup());

  // jsdom no implementa matchMedia ni ResizeObserver, que usan la barra lateral y los popovers.
  window.matchMedia ??= ((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
    addListener: () => undefined,
    removeListener: () => undefined,
    dispatchEvent: () => false,
  })) as typeof window.matchMedia;
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
  Element.prototype.scrollIntoView ??= () => undefined;
}
