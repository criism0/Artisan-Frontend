import { describe, expect, it } from "vitest";
import { mesCorto, mesLargo, pct, tonoNivel, variacion } from "../nivelServicio.js";

describe("nivel de servicio", () => {
  it("color por umbral", () => {
    expect(tonoNivel(0.96)).toBe("ok");
    expect(tonoNivel(0.95)).toBe("ok");
    expect(tonoNivel(0.903)).toBe("ambar");
    expect(tonoNivel(0.85)).toBe("malo");
    expect(tonoNivel(null)).toBe("gris");
  });

  it("porcentaje con coma y un decimal", () => {
    expect(pct(0.85)).toBe("85,0 %");
    expect(pct(0.9034)).toBe("90,3 %");
    expect(pct(null)).toBe("—");
  });

  it("variación contra el mes anterior en puntos", () => {
    expect(variacion(0.85, 0.903)).toEqual({ texto: "▼ 5,3 pts", baja: true });
    expect(variacion(0.912, 0.9)).toEqual({ texto: "▲ 1,2 pts", baja: false });
    expect(variacion(0.9, null)).toBeNull();
  });

  it("nombres de mes", () => {
    expect(mesCorto("2026-11")).toBe("Nov 26");
    expect(mesLargo("2026-09")).toBe("septiembre");
  });
});
