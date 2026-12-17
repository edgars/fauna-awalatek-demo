// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ResourceTable, type Column } from "@/components/data/data-table";
import { ForbiddenState } from "@/components/states/forbidden-state";

type Row = { id: number; name: string };
const columns: Column<Row>[] = [{ id: "name", header: "Nombre", cell: (r) => r.name }];

function respond(status: number, body: unknown) {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
}

afterEach(() => vi.unstubAllGlobals());

describe("Requirement: Estados de pantalla", () => {
  it("Scenario: Lista vacía", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => respond(200, { items: [], total: 0, page: 1, size: 100 })));
    render(<ResourceTable endpoint="/api/test_items" columns={columns} getRowKey={(r) => r.id} />);
    expect(await screen.findByTestId("empty-state")).toBeInTheDocument();
    expect(screen.queryByTestId("data-table")).not.toBeInTheDocument();
    expect(screen.queryByRole("table")).not.toBeInTheDocument();
  });

  it("Scenario: Error al cargar", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(respond(500, { detail: "Error interno." }))
      .mockResolvedValueOnce(respond(200, { items: [{ id: 1, name: "Colombia" }], total: 1, page: 1, size: 100 }));
    vi.stubGlobal("fetch", fetchMock);
    render(<ResourceTable endpoint="/api/test_items" columns={columns} getRowKey={(r) => r.id} />);
    expect(await screen.findByTestId("error-state")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Reintentar" }));
    expect(await screen.findByText("Colombia")).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("sin permiso muestra el texto del legado (RK-44f00407de5a)", async () => {
    render(<ForbiddenState />);
    expect(screen.getByText("No tienes acceso a esta sección.")).toBeInTheDocument();
  });

  it("403 de la API muestra el estado sin permiso", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => respond(403, { detail: "x" })));
    render(<ResourceTable endpoint="/api/test_items" columns={columns} getRowKey={(r) => r.id} />);
    expect(await screen.findByTestId("forbidden-state")).toBeInTheDocument();
  });
});

describe("DataTable", () => {
  it("paginación: 'Página X de Y', total y página siguiente", async () => {
    const fetchMock = vi.fn(async (url: string) => {
      const page = Number(new URL(url, "http://localhost").searchParams.get("page"));
      const items = page === 1 ? [{ id: 1, name: "Uno" }] : [{ id: 2, name: "Dos" }];
      return respond(200, { items, total: 101, page, size: 100 });
    });
    vi.stubGlobal("fetch", fetchMock);
    render(<ResourceTable endpoint="/api/test_items" columns={columns} getRowKey={(r) => r.id} />);
    expect(await screen.findByText("Página 1 de 2")).toBeInTheDocument();
    expect(screen.getByText("101")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Página anterior" })).toBeDisabled();
    await userEvent.click(screen.getByRole("button", { name: "Página siguiente" }));
    expect(await screen.findByText("Dos")).toBeInTheDocument();
    expect(screen.getByText("Página 2 de 2")).toBeInTheDocument();
    expect(String(fetchMock.mock.calls.at(-1)?.[0])).toContain("page=2&size=100");
  });
});
