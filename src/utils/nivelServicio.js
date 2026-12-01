// Nivel de servicio en plata (2026-11-30): $ entregado ÷ $ pedido. Lo calcula el backend
// (GET /ventas-dashboard/nivel-servicio); acá sólo se decide cómo mostrarlo.

/** Verde desde 95 %, ámbar desde 90 %, rojo bajo 90 %. */
export function tonoNivel(nivel) {
  if (nivel == null) return "gris";
  if (nivel >= 0.95) return "ok";
  if (nivel >= 0.9) return "ambar";
  return "malo";
}

export const CLASES_TONO = {
  ok: { texto: "text-emerald-700", fondo: "bg-emerald-50", barra: "bg-emerald-500", acento: "green" },
  ambar: { texto: "text-amber-700", fondo: "bg-amber-50", barra: "bg-amber-500", acento: "yellow" },
  malo: { texto: "text-red-700", fondo: "bg-red-50", barra: "bg-red-500", acento: "red" },
  gris: { texto: "text-gray-500", fondo: "bg-gray-100", barra: "bg-gray-300", acento: "blue" },
};

/** «85,0 %». */
export const pct = (nivel) =>
  nivel == null ? "—" : `${(nivel * 100).toLocaleString("es-CL", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} %`;

/** Diferencia contra el mes anterior en puntos: «▼ 5,3 pts», «▲ 1,2 pts» o null si falta un mes. */
export function variacion(actual, anterior) {
  if (actual == null || anterior == null) return null;
  const pts = Math.round((actual - anterior) * 1000) / 10;
  if (pts === 0) return { texto: "= mes anterior", baja: false };
  const n = Math.abs(pts).toLocaleString("es-CL", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  return { texto: `${pts < 0 ? "▼" : "▲"} ${n} pts`, baja: pts < 0 };
}

const MESES = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];
const MESES_LARGOS = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];

/** «2026-11» → «Nov 26». */
export const mesCorto = (mes) => {
  const [a, m] = String(mes).split("-");
  return `${MESES[Number(m) - 1] ?? m} ${String(a).slice(2)}`;
};

/** «2026-11» → «noviembre». */
export const mesLargo = (mes) => MESES_LARGOS[Number(String(mes).split("-")[1]) - 1] ?? mes;
