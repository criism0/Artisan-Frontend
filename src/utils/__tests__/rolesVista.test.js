import { describe, expect, it } from "vitest";
import { diferencias, igualAPlantilla, resumenCambioDeRol } from "../rolesVista.js";

const AREAS = [
  { id: "ventas", nombre: "Ventas" },
  { id: "inventario", nombre: "Inventario" },
  { id: "produccion", nombre: "Producción" },
];

describe("rolesVista", () => {
  it("diferencias entre niveles", () => {
    expect(diferencias(AREAS, { ventas: 2, inventario: 1 }, { ventas: 0, inventario: 2 })).toEqual([
      { id: "ventas", nombre: "Ventas", antes: 2, despues: 0, sube: false },
      { id: "inventario", nombre: "Inventario", antes: 1, despues: 2, sube: true },
    ]);
  });

  it("dice en una línea qué cambia para la persona", () => {
    expect(resumenCambioDeRol(AREAS, { ventas: 2, inventario: 1 }, { ventas: 0, inventario: 2, produccion: 1 })).toBe(
      "deja de ver Ventas · pasa a operar Inventario · pasa a ver Producción"
    );
    expect(resumenCambioDeRol(AREAS, { ventas: 1 }, { ventas: 1 })).toBe("mismos accesos");
  });

  it("compara contra la plantilla", () => {
    expect(igualAPlantilla({ ventas: 2, inventario: 0 }, { ventas: 2, inventario: 0 })).toBe(true);
    expect(igualAPlantilla({ ventas: 1 }, { ventas: 2 })).toBe(false);
    expect(igualAPlantilla({ ventas: 1 }, null)).toBe(false);
  });
});
