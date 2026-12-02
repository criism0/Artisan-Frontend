// Roles por áreas (2026-12-01). La definición vive en el backend (`permisos/areas.ts`); acá sólo
// cómo se muestra.

export const NIVELES = ["Sin acceso", "Ver", "Operar", "Administrar"];
export const CORTO = ["·", "V", "O", "A"];

/** Clases de cada nivel: el punto de la matriz y el botón elegido del editor. */
export const CLASE_NIVEL = [
  "bg-gray-100 text-gray-300",
  "bg-blue-100 text-blue-700",
  "bg-emerald-100 text-emerald-700",
  "bg-violet-100 text-violet-700",
];

/** Áreas que suben o bajan entre dos conjuntos de niveles. */
export function diferencias(areas, antes = {}, despues = {}) {
  return areas
    .filter((a) => (antes[a.id] ?? 0) !== (despues[a.id] ?? 0))
    .map((a) => ({
      id: a.id,
      nombre: a.nombre,
      antes: antes[a.id] ?? 0,
      despues: despues[a.id] ?? 0,
      sube: (despues[a.id] ?? 0) > (antes[a.id] ?? 0),
    }));
}

/**
 * Qué cambia para una persona al pasar de un rol a otro, en una línea:
 * «deja de ver Ventas · pasa a operar Inventario».
 */
export function resumenCambioDeRol(areas, antes = {}, despues = {}) {
  const verbo = ["sin acceso a", "ver", "operar", "administrar"];
  const partes = diferencias(areas, antes, despues).map((d) =>
    d.despues === 0 ? `deja de ver ${d.nombre}` : `pasa a ${verbo[d.despues]} ${d.nombre}`
  );
  return partes.length ? partes.join(" · ") : "mismos accesos";
}

/** ¿Los niveles son exactamente los de la plantilla? */
export const igualAPlantilla = (niveles, plantilla) =>
  !!plantilla && Object.keys(plantilla).every((k) => (niveles?.[k] ?? 0) === plantilla[k]);
