import { describe, expect, it } from "vitest";
import {
  DATE_ERROR,
  formatDate,
  formatDateTime,
  formatMoney,
  formatNumber,
  maskDateInput,
  parseDateInput,
  parseDateTimeInput,
} from "@/lib/format";

describe("Requirement: Locale y formatos", () => {
  it("Scenario: Se muestran una fecha y un importe", () => {
    expect(formatDate("2026-03-14")).toBe("14/03/2026");
    expect(formatMoney(1234.5)).toBe("COL 1,234.50");
  });

  it("Scenario: Instante cerca de medianoche", () => {
    expect(formatDateTime("2026-03-15T04:30:00Z")).toBe("14/03/2026 23:30");
  });

  it("Scenario: Fecha guardada a medianoche UTC", () => {
    expect(formatDate(new Date("2026-03-15T00:00:00Z"))).toBe("15/03/2026");
    expect(formatDate("2026-03-15T00:00:00Z")).not.toBe("14/03/2026");
  });

  it("números con separadores es-MX y vacíos", () => {
    expect(formatNumber(1234.5)).toBe("1,234.5");
    expect(formatDate(null)).toBe("");
    expect(formatDateTime(undefined)).toBe("");
    expect(formatMoney(null)).toBe("");
  });

  it("parseDateInput: fecha válida a medianoche UTC e inexistente con mensaje", () => {
    const ok = parseDateInput("14/03/2026");
    expect(ok).toEqual({ ok: true, value: new Date("2026-03-14T00:00:00Z") });
    expect(parseDateInput("31/02/2026")).toEqual({ ok: false, error: DATE_ERROR });
    expect(parseDateInput("2026-03-14")).toEqual({ ok: false, error: DATE_ERROR });
    expect(DATE_ERROR).toBe("Fecha inválida. Use DD/MM/YYYY.");
  });

  it("parseDateTimeInput interpreta en America/Bogota", () => {
    const parsed = parseDateTimeInput("14/03/2026", "23:30");
    expect(parsed).toEqual({ ok: true, value: new Date("2026-03-15T04:30:00Z") });
    expect(parseDateTimeInput("14/03/2026", "24:00").ok).toBe(false);
  });

  it("máscara DD/MM/YYYY", () => {
    expect(maskDateInput("14032026")).toBe("14/03/2026");
    expect(maskDateInput("1403")).toBe("14/03");
    expect(maskDateInput("14a03b2026999")).toBe("14/03/2026");
  });
});
