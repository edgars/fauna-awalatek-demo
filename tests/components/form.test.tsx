// @vitest-environment jsdom
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { DateField, validateDate } from "@/components/form/date-field";
import { EntityForm, useEntityForm } from "@/components/form/entity-form";
import { Lookup } from "@/components/form/lookup";
import { Field } from "@/components/form/field";
import { Input } from "@/components/ui/input";

vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn(), info: vi.fn() } }));

afterEach(() => vi.unstubAllGlobals());

function DateForm({ onSubmit }: { onSubmit: (values: unknown) => Promise<void> }) {
  const form = useEntityForm({
    initialValues: { fecha: "" },
    validators: { fecha: (v) => validateDate(v, true) },
    onSubmit,
  });
  return (
    <EntityForm form={form}>
      <DateField
        id="fecha"
        label="Fecha"
        required
        value={form.values.fecha}
        error={form.errors.fecha}
        onChange={(v) => form.setValue("fecha", v)}
      />
    </EntityForm>
  );
}

describe("Requirement: Campo de fecha", () => {
  it("Scenario: Fecha inexistente", async () => {
    const onSubmit = vi.fn(async () => undefined);
    render(<DateForm onSubmit={onSubmit} />);
    await userEvent.type(screen.getByLabelText(/Fecha/), "31022026");
    await userEvent.click(screen.getByRole("button", { name: "Guardar" }));
    expect(await screen.findByText("Fecha inválida. Use DD/MM/YYYY.")).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("Scenario: Máscara al escribir", async () => {
    render(<DateForm onSubmit={async () => undefined} />);
    const input = screen.getByLabelText(/Fecha/);
    await userEvent.type(input, "14032026");
    expect(input).toHaveValue("14/03/2026");
  });
});

describe("Formulario base", () => {
  function EditForm({ onSubmit }: { onSubmit: (values: unknown) => Promise<void> }) {
    const form = useEntityForm({
      mode: "edit",
      initialValues: { name: "Viejo", description: "Se conserva" },
      onSubmit,
    });
    return (
      <EntityForm form={form}>
        <Field id="name" label="Nombre" required error={form.errors.name}>
          {(control) => (
            <Input {...control} value={form.values.name} onChange={(e) => form.setValue("name", e.target.value)} />
          )}
        </Field>
      </EntityForm>
    );
  }

  it("envía solo los campos cambiados y deshabilita Guardar mientras envía", async () => {
    let resolve!: () => void;
    const onSubmit = vi.fn(() => new Promise<void>((r) => (resolve = r)));
    render(<EditForm onSubmit={onSubmit} />);
    const input = screen.getByLabelText(/Nombre/);
    await userEvent.clear(input);
    await userEvent.type(input, "Nuevo");
    await userEvent.click(screen.getByRole("button", { name: "Guardar" }));
    expect(onSubmit).toHaveBeenCalledWith({ name: "Nuevo" }, { name: "Nuevo", description: "Se conserva" });
    const busy = screen.getByRole("button", { name: /Guardando/ });
    expect(busy).toBeDisabled();
    await userEvent.click(busy);
    expect(onSubmit).toHaveBeenCalledTimes(1);
    resolve();
    expect(await screen.findByRole("button", { name: "Guardar" })).toBeEnabled();
  });
});

describe("Lookup", () => {
  it("muestra el nombre y envía el id", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string) => {
        if (url.startsWith("/api/main_countries/1")) {
          return new Response(JSON.stringify({ id: 1, name: "Colombia" }), { status: 200 });
        }
        return new Response(
          JSON.stringify({ items: [{ id: 1, name: "Colombia" }, { id: 2, name: "Ecuador" }], total: 2, page: 1, size: 20 }),
          { status: 200 },
        );
      }),
    );
    const changes: Array<string | number | null> = [];
    function Harness() {
      const [value, setValue] = useState<string | number | null>(1);
      return (
        <Lookup
          id="country"
          label="País"
          endpoint="/api/main_countries"
          value={value}
          onChange={(id) => {
            changes.push(id);
            setValue(id);
          }}
        />
      );
    }
    render(<Harness />);
    const trigger = screen.getByRole("combobox", { name: /País/ });
    await waitFor(() => expect(trigger).toHaveTextContent("Colombia"));
    expect(trigger).not.toHaveTextContent(/^1$/);
    await userEvent.click(trigger);
    await userEvent.click(await screen.findByText("Ecuador"));
    expect(changes).toEqual([2]);
    await waitFor(() => expect(trigger).toHaveTextContent("Ecuador"));
  });
});

describe("Lookup sin nombre resoluble (revisión 1, ítem 2)", () => {
  function stubRows() {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string) => {
        if (url.startsWith("/api/companies_excelconfigs/42")) {
          return new Response(JSON.stringify({ id: 42, header_title: "Columna" }), { status: 200 });
        }
        return new Response(
          JSON.stringify({ items: [{ id: 42, header_title: "Columna" }], total: 1, page: 1, size: 20 }),
          { status: 200 },
        );
      }),
    );
  }

  it("nunca muestra el id como nombre", async () => {
    stubRows();
    render(<Lookup id="col" label="Columna" endpoint="/api/companies_excelconfigs" value={42} onChange={() => undefined} />);
    const trigger = screen.getByRole("combobox", { name: /Columna/ });
    await waitFor(() => expect(trigger).toHaveTextContent("Sin nombre"));
    expect(trigger).not.toHaveTextContent("42");
    await userEvent.click(trigger);
    const option = await screen.findByRole("option");
    expect(option).toHaveTextContent("Sin nombre");
    expect(option).not.toHaveTextContent("42");
  });

  it("muestra el rótulo del legado con getLabel y envía el id", async () => {
    stubRows();
    const changes: Array<string | number | null> = [];
    render(
      <Lookup
        id="col"
        label="Columna"
        endpoint="/api/companies_excelconfigs"
        value={null}
        getLabel={(row) => String(row.header_title)}
        onChange={(id) => changes.push(id)}
      />,
    );
    await userEvent.click(screen.getByRole("combobox", { name: /Columna/ }));
    await userEvent.click(await screen.findByText("Columna", { selector: "[role=option], [role=option] *" }));
    expect(changes).toEqual([42]);
  });
});

describe("Lookup con cambio de valor (revisión 2, ítem 2)", () => {
  function stubCountries() {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string) => {
        const byId: Record<string, string> = { "1": "Colombia", "2": "Ecuador" };
        const match = /\/api\/main_countries\/(\d+)/.exec(url);
        if (match) return new Response(JSON.stringify({ id: Number(match[1]), name: byId[match[1]] }), { status: 200 });
        return new Response(
          JSON.stringify({ items: [{ id: 1, name: "Colombia" }, { id: 2, name: "Ecuador" }], total: 2, page: 1, size: 20 }),
          { status: 200 },
        );
      }),
    );
  }

  it("muestra el rótulo del valor actual cuando cambian value y selectedLabel", () => {
    stubCountries();
    const { rerender } = render(
      <Lookup id="country" label="País" endpoint="/api/main_countries" value={1} selectedLabel="Colombia" onChange={() => undefined} />,
    );
    const trigger = screen.getByRole("combobox", { name: /País/ });
    expect(trigger).toHaveTextContent("Colombia");
    rerender(
      <Lookup id="country" label="País" endpoint="/api/main_countries" value={2} selectedLabel="Ecuador" onChange={() => undefined} />,
    );
    expect(trigger).toHaveTextContent("Ecuador");
    expect(trigger).not.toHaveTextContent("Colombia");
  });

  it("tras elegir una opción, un nuevo valor externo muestra su propio nombre", async () => {
    stubCountries();
    function Harness() {
      const [value, setValue] = useState<string | number | null>(null);
      return (
        <>
          <Lookup id="country" label="País" endpoint="/api/main_countries" value={value} onChange={(id) => setValue(id)} />
          <button type="button" onClick={() => setValue(2)}>
            Restablecer
          </button>
        </>
      );
    }
    render(<Harness />);
    const trigger = screen.getByRole("combobox", { name: /País/ });
    await userEvent.click(trigger);
    await userEvent.click(await screen.findByText("Colombia"));
    await waitFor(() => expect(trigger).toHaveTextContent("Colombia"));
    await userEvent.click(screen.getByRole("button", { name: "Restablecer" }));
    await waitFor(() => expect(trigger).toHaveTextContent("Ecuador"));
    expect(trigger).not.toHaveTextContent("Colombia");
  });
});
