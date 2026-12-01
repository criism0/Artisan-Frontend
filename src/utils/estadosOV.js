// Los estados de una orden de venta, iguales a los del backend (`src/types/OVEstados.ts`).
// El dashboard de ventas usaba nombres de una versión vieja («Pendiente», «Asignado»,
// «Entregado»…) y por eso contaba 0 pendientes y 0 entregadas (revisión del 2026-12-01).
export const OV = {
  PENDIENTE_IA: "PendienteIA",
  CREADA: "Creada",
  VALIDADA: "Validada",
  EN_PICKING: "En picking",
  LISTA_FACTURACION: "Lista para facturación",
  GUIA_EMITIDA: "Guía emitida",
  FACTURADA_PARCIAL: "Facturada parcial",
  FACTURADA: "Facturada",
  ENTREGADA: "Entregada",
  CANCELADA: "Cancelada",
};

/** En el orden del flujo. */
export const ESTADOS_OV = Object.values(OV);

/** Todavía no se pickea: lo que espera a ventas o a bodega. */
export const ESTADOS_ANTES_DEL_PICKING = [OV.PENDIENTE_IA, OV.CREADA, OV.VALIDADA];

/** El punto de color de cada estado, el mismo tono que su etiqueta (`EstadoOVBadge`). */
export const PUNTO_ESTADO_OV = {
  [OV.PENDIENTE_IA]: "bg-slate-400",
  [OV.CREADA]: "bg-gray-400",
  [OV.VALIDADA]: "bg-blue-500",
  [OV.EN_PICKING]: "bg-purple-500",
  [OV.LISTA_FACTURACION]: "bg-cyan-500",
  [OV.GUIA_EMITIDA]: "bg-teal-500",
  [OV.FACTURADA_PARCIAL]: "bg-orange-500",
  [OV.FACTURADA]: "bg-yellow-500",
  [OV.ENTREGADA]: "bg-green-500",
  [OV.CANCELADA]: "bg-red-400",
};

/** Qué falta hacer con una orden abierta, para «Pendientes y alertas». null si no falta nada. */
export const QUE_FALTA_OV = {
  [OV.PENDIENTE_IA]: "Revisar en la Cola IA",
  [OV.CREADA]: "Por validar",
  [OV.VALIDADA]: "Por pickear",
  [OV.EN_PICKING]: "En picking",
  [OV.LISTA_FACTURACION]: "Por facturar",
  [OV.GUIA_EMITIDA]: "Falta la factura",
  [OV.FACTURADA_PARCIAL]: "Saldo por facturar",
};
