// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { getDb } from "@/lib/db";
import { createTestDb, type TestDb } from "../helpers/db";
import { routeFetch, seedConfigurations } from "../helpers/main-configurations";

const push = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push, refresh: vi.fn() }),
  usePathname: () => "/main_configurations",
}));
const toast = vi.hoisted(() => ({ success: vi.fn(), error: vi.fn(), info: vi.fn() }));
vi.mock("sonner", () => ({ toast }));
// Camino autorizado: simula un administrador verificado (la guarda real niega todo hasta la 035,
// D-002-05; ver tests/api/main-configurations-access.test.ts).
vi.mock("@/lib/api/admin-guard", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/api/admin-guard")>()),
  hasAdminAccess: async () => true,
  assertAdminApi: vi.fn(async () => undefined),
}));


import MainConfigurationsPage from "@/app/(app)/(admin)/main_configurations/page";
import { ConfigurationForm } from "@/app/(app)/(admin)/main_configurations/_components/configuration-form";

let db: TestDb;
const fetchSpy = vi.fn(routeFetch);

beforeEach(() => {
  db = createTestDb();
  fetchSpy.mockClear();
  push.mockClear();
  Object.values(toast).forEach((fn) => fn.mockClear());
  vi.stubGlobal("fetch", fetchSpy);
});
afterEach(async () => {
  vi.unstubAllGlobals();
  await db.cleanup();
});

const rows = () => getDb().mainConfiguration.findMany({ orderBy: { id: "asc" } });

async function openList() {
  render(<MainConfigurationsPage />);
  return screen.findByTestId("data-table");
}

function bodyRows(table: HTMLElement) {
  return within(table).getAllByRole("row").slice(1);
}

async function loadEdit(id: number) {
  const configuration = await getDb().mainConfiguration.findUniqueOrThrow({
    where: { id },
    select: { id: true, key: true, value: true },
  });
  render(<ConfigurationForm configuration={configuration} />);
}

describe("Requirement: Listar configuraciones", () => {
  it("Scenario: Abrir la lista", async () => {
    await seedConfigurations([
      { id: 1, key: "PROXIMITY_DISTANCE", value: "50" },
      { id: 2, key: "ONLY_EMERGENCIES_WITHIN_ZONE", value: "ON" },
    ]);
    const table = await openList();
    expect(screen.getByRole("heading", { level: 1, name: "Configuraciones" })).toBeInTheDocument();
    expect(within(table).getAllByRole("columnheader").map((h) => h.textContent)).toEqual(["Clave", "Valor"]);
    const [first, second] = bodyRows(table);
    expect(first).toHaveTextContent("ONLY_EMERGENCIES_WITHIN_ZONE");
    expect(second).toHaveTextContent("PROXIMITY_DISTANCE");
    expect(screen.queryByRole("searchbox")).not.toBeInTheDocument();
    expect(screen.queryByPlaceholderText(/buscar/i)).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Nuevo" })).toHaveAttribute("href", "/main_configurations/new");
    expect(within(first).getByRole("link", { name: "ONLY_EMERGENCIES_WITHIN_ZONE" })).toHaveAttribute(
      "href",
      "/main_configurations/2/edit",
    );
  });

  it("lista vacía muestra el estado vacío", async () => {
    render(<MainConfigurationsPage />);
    expect(await screen.findByText("No hay configuraciones.")).toBeInTheDocument();
  });

  it("error de la API muestra el estado de error", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => Response.json({ detail: "Error interno." }, { status: 500 })));
    render(<MainConfigurationsPage />);
    expect(await screen.findByTestId("error-state")).toBeInTheDocument();
  });
});

describe("Requirement: Crear configuración", () => {
  it("Scenario: Guardar un registro válido", async () => {
    render(<ConfigurationForm />);
    await userEvent.type(screen.getByLabelText(/Clave/), "PROXIMITY_DISTANCE");
    await userEvent.type(screen.getByLabelText(/Valor/), "50");
    await userEvent.click(screen.getByRole("button", { name: "Guardar" }));
    await waitFor(() => expect(toast.success).toHaveBeenCalled());
    expect(await rows()).toEqual([{ id: 1, key: "PROXIMITY_DISTANCE", value: "50" }]);
    expect(push).toHaveBeenCalledWith("/main_configurations");

    const table = await openList();
    expect(bodyRows(table)[0]).toHaveTextContent("PROXIMITY_DISTANCE50");
  });
});

describe("Requirement: Validación de configuración", () => {
  it("Scenario: Guardar sin un campo obligatorio", async () => {
    render(<ConfigurationForm />);
    expect(screen.getByLabelText(/Clave/)).toHaveAttribute("maxLength", "200");
    expect(screen.getByLabelText(/Clave/)).toHaveAttribute("aria-required", "true");
    await userEvent.type(screen.getByLabelText(/Valor/), "50");
    await userEvent.click(screen.getByRole("button", { name: "Guardar" }));
    const key = screen.getByLabelText(/Clave/);
    expect(key).toHaveAttribute("aria-invalid", "true");
    expect(document.getElementById("key-error")).toHaveTextContent("Este campo es obligatorio.");
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(await rows()).toEqual([]);
  });

  it("error de la API se muestra junto al campo", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => Response.json({ value: ["Mensaje del servidor."] }, { status: 400 })),
    );
    render(<ConfigurationForm />);
    await userEvent.type(screen.getByLabelText(/Clave/), "K");
    await userEvent.type(screen.getByLabelText(/Valor/), "V");
    await userEvent.click(screen.getByRole("button", { name: "Guardar" }));
    expect(await screen.findByText("Mensaje del servidor.")).toBeInTheDocument();
    expect(push).not.toHaveBeenCalled();
  });
});

describe("Requirement: Editar configuración", () => {
  it("Scenario: Modificar un registro", async () => {
    await seedConfigurations([{ id: 1, key: "PROXIMITY_DISTANCE", value: "50" }]);
    const table = await openList();
    expect(within(bodyRows(table)[0]).getByRole("link", { name: "PROXIMITY_DISTANCE" })).toHaveAttribute(
      "href",
      "/main_configurations/1/edit",
    );
    document.body.innerHTML = "";

    await loadEdit(1);
    expect(screen.getByLabelText(/Clave/)).toHaveValue("PROXIMITY_DISTANCE");
    const value = screen.getByLabelText(/Valor/);
    expect(value).toHaveValue("50");
    await userEvent.clear(value);
    await userEvent.type(value, "80");
    await userEvent.click(screen.getByRole("button", { name: "Guardar" }));
    await waitFor(() => expect(toast.success).toHaveBeenCalled());

    const patch = fetchSpy.mock.calls.find(([, init]) => init?.method === "PATCH");
    expect(patch?.[0]).toBe("/api/main_configurations/1");
    expect(JSON.parse(String(patch?.[1]?.body))).toEqual({ value: "80" });
    expect(await rows()).toEqual([{ id: 1, key: "PROXIMITY_DISTANCE", value: "80" }]);
    expect(push).toHaveBeenCalledWith("/main_configurations");

    const after = await openList();
    expect(bodyRows(after)[0]).toHaveTextContent("80");
  });
});

describe("Requirement: Eliminar configuración", () => {
  it("Scenario: Eliminar con confirmación", async () => {
    await seedConfigurations([{ id: 1, key: "PROXIMITY_DISTANCE", value: "50" }]);
    await loadEdit(1);

    await userEvent.click(screen.getByRole("button", { name: "Eliminar" }));
    let dialog = await screen.findByRole("alertdialog");
    expect(dialog).toHaveTextContent("¿Eliminar la configuración «PROXIMITY_DISTANCE»?");
    await userEvent.click(within(dialog).getByRole("button", { name: "Cancelar" }));
    await waitFor(() => expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument());
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(await rows()).toHaveLength(1);

    await userEvent.click(screen.getByRole("button", { name: "Eliminar" }));
    dialog = await screen.findByRole("alertdialog");
    await userEvent.click(within(dialog).getByRole("button", { name: "Eliminar" }));
    await waitFor(() => expect(toast.success).toHaveBeenCalledWith("Configuración eliminada."));
    expect(await rows()).toEqual([]);
    expect(push).toHaveBeenCalledWith("/main_configurations");

    document.body.innerHTML = "";
    render(<MainConfigurationsPage />);
    expect(await screen.findByText("No hay configuraciones.")).toBeInTheDocument();
  });
});
