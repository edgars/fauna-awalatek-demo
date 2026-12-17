// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { createTestDb, type TestDb } from "../helpers/db";
import { routeFetch, seedConfigurations } from "../helpers/main-configurations";

// D-002-05 con la guarda real (sin mock): sin identidad verificada, las pantallas niegan.
vi.mock("next/navigation", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/navigation")>()),
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
  usePathname: () => "/main_configurations",
}));
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn(), info: vi.fn() } }));

import MainConfigurationsPage from "@/app/(app)/(admin)/main_configurations/page";
import { EditConfiguration, NewConfiguration } from "@/app/(app)/(admin)/main_configurations/_components/guarded-forms";

let db: TestDb;
beforeEach(() => {
  db = createTestDb();
  vi.stubGlobal("fetch", vi.fn(routeFetch));
});
afterEach(async () => {
  vi.unstubAllGlobals();
  await db.cleanup();
});

describe("Requirement: Acceso de administración a la API de pantalla", () => {
  it("D-002-05: lista, alta y edición muestran «No tienes acceso a esta sección.»", async () => {
    await seedConfigurations([{ id: 1, key: "PROXIMITY_DISTANCE", value: "50" }]);
    render(<MainConfigurationsPage />);
    expect(await screen.findByTestId("forbidden-state")).toHaveTextContent("No tienes acceso a esta sección.");
    expect(screen.queryByText("PROXIMITY_DISTANCE")).not.toBeInTheDocument();
    document.body.innerHTML = "";

    render(await NewConfiguration());
    expect(screen.getByTestId("forbidden-state")).toBeInTheDocument();
    expect(screen.queryByLabelText(/Clave/)).not.toBeInTheDocument();
    document.body.innerHTML = "";

    render(await EditConfiguration({ params: Promise.resolve({ id: "1" }) }));
    expect(screen.getByTestId("forbidden-state")).toBeInTheDocument();
    expect(screen.queryByDisplayValue("PROXIMITY_DISTANCE")).not.toBeInTheDocument();
  });
});
