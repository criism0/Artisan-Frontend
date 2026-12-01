// Nivel de servicio del dashboard de ventas (2026-11-30): $ entregado ÷ $ pedido, por mes y
// por cliente. Los números vienen del backend; respeta los filtros de cliente y canal.
import { useEffect, useState } from "react";
import { Gauge, PackageCheck, ShoppingBag } from "lucide-react";
import KpiCard from "../UI/KpiCard";
import Ayuda from "../UI/Ayuda.jsx";
import { formatCLPCompact } from "../../services/formatHelpers";
import { CLASES_TONO, mesCorto, mesLargo, pct, tonoNivel, variacion } from "../../utils/nivelServicio.js";

/** Pide el nivel de servicio cada vez que cambian los filtros. null mientras carga. */
export function useNivelServicio(api, { idCliente, idCanal }) {
  const [datos, setDatos] = useState(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    let vivo = true;
    const params = new URLSearchParams();
    if (idCliente) params.set("id_cliente", idCliente);
    if (idCanal) params.set("id_canal", idCanal);
    api(`/ventas-dashboard/nivel-servicio${params.toString() ? `?${params}` : ""}`)
      .then((r) => vivo && (setDatos(r?.data ?? null), setError(false)))
      .catch(() => vivo && setError(true));
    return () => {
      vivo = false;
    };
  }, [api, idCliente, idCanal]);
  return { datos, error };
}

const QUE_ES = (
  <div className="space-y-1.5 normal-case tracking-normal font-normal">
    <p>
      <b>$ entregado ÷ $ pedido</b>, en las órdenes que ya salieron de bodega (lista para facturar, guía
      emitida, facturada o entregada), por mes de salida.
    </p>
    <p>Lo entregado es lo pickeado; si una línea no se pickeó, cuenta lo pedido. Precios netos, con descuento.</p>
    <p>Verde desde 95 %, ámbar desde 90 %, rojo bajo 90 %.</p>
  </div>
);

/** Las tres tarjetas de la primera fila: nivel de servicio, $ pedido y $ entregado. */
export function KpisNivelServicio({ datos }) {
  const a = datos?.actual;
  const tono = CLASES_TONO[tonoNivel(a?.nivel)];
  const delta = variacion(a?.nivel, datos?.anterior?.nivel);
  const sinEntregar = a ? Math.max(0, a.pedido - a.entregado) : 0;
  const mes = a?.mes ? mesLargo(a.mes) : "";

  return (
    <>
      <KpiCard
        icon={<Gauge className={tono.texto} size={22} />}
        label={
          <span className="inline-flex items-center gap-1">
            Nivel de servicio <Ayuda titulo="Nivel de servicio">{QUE_ES}</Ayuda>
          </span>
        }
        value={
          <span className="flex items-baseline gap-2 flex-wrap">
            <span className={tono.texto}>{datos ? pct(a?.nivel) : "…"}</span>
            {delta && (
              <span className={`text-xs font-semibold px-1.5 py-0.5 rounded-md ${delta.baja ? "bg-red-50 text-red-700" : "bg-emerald-50 text-emerald-700"}`}>
                {delta.texto}
              </span>
            )}
          </span>
        }
        subtitle={
          datos ? (
            <span className="block">
              <span className="block h-2 rounded-full bg-gray-100 overflow-hidden my-1.5">
                <span className={`block h-full ${tono.barra}`} style={{ width: `${Math.min(100, (a?.nivel ?? 0) * 100)}%` }} />
              </span>
              {mes}
              {datos.anterior?.nivel != null && ` · ${mesLargo(datos.anterior.mes)} fue ${pct(datos.anterior.nivel)}`}
            </span>
          ) : (
            "Calculando…"
          )
        }
        accent={tono.acento}
      />
      <KpiCard
        icon={<ShoppingBag className="text-gray-500" size={22} />}
        label="$ pedido"
        value={datos ? formatCLPCompact(a?.pedido) : "…"}
        subtitle={datos ? `${a?.ordenes ?? 0} órdenes que salieron en ${mes}` : null}
        accent="blue"
      />
      <KpiCard
        icon={<PackageCheck className="text-green-600" size={22} />}
        label="$ entregado"
        value={datos ? formatCLPCompact(a?.entregado) : "…"}
        subtitle={
          datos && sinEntregar > 0 ? (
            <span className="font-semibold text-red-700">{formatCLPCompact(sinEntregar)} sin entregar</span>
          ) : null
        }
        accent="green"
      />
    </>
  );
}

/** Por mes (barra clara = pedido, oscura = entregado) y por cliente, lo que quedó sin entregar. */
export function PanelNivelServicio({ datos, error }) {
  if (error) return null;
  const meses = datos?.meses ?? [];
  const maximo = Math.max(1, ...meses.map((m) => m.pedido));
  const clientes = (datos?.clientes ?? []).filter((c) => c.sin_entregar > 0).slice(0, 6);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
      <div className="bg-white p-5 rounded-lg shadow">
        <h2 className="text-lg font-semibold text-text">Nivel de servicio por mes</h2>
        {!datos ? (
          <p className="text-sm text-gray-500 mt-3">Cargando…</p>
        ) : (
          <>
            <div className="mt-4 space-y-2.5">
              {meses.map((m) => {
                const t = CLASES_TONO[tonoNivel(m.nivel)];
                return (
                  <div key={m.mes} className="grid grid-cols-[4.5rem_1fr_4.5rem] items-center gap-3 text-sm">
                    <span className="text-gray-600">{mesCorto(m.mes)}</span>
                    <div
                      className="relative h-6 rounded-md bg-gray-50 overflow-hidden"
                      title={`Pedido ${formatCLPCompact(m.pedido)} · entregado ${formatCLPCompact(m.entregado)}`}
                    >
                      <span className="absolute inset-y-0 left-0 bg-violet-200" style={{ width: `${(m.pedido / maximo) * 100}%` }} />
                      <span className="absolute inset-y-0 left-0 bg-primary" style={{ width: `${(m.entregado / maximo) * 100}%` }} />
                    </div>
                    <span className={`text-right font-semibold tabular-nums ${t.texto}`}>{pct(m.nivel)}</span>
                  </div>
                );
              })}
            </div>
            <div className="flex gap-4 text-xs text-gray-500 mt-3">
              <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-violet-200" />$ pedido</span>
              <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-primary" />$ entregado</span>
            </div>
          </>
        )}
      </div>

      <div className="bg-white p-5 rounded-lg shadow">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-lg font-semibold text-text">Dónde se queda la plata</h2>
          <span className="text-xs uppercase tracking-wide text-gray-500">últimos 3 meses</span>
        </div>
        {!datos ? (
          <p className="text-sm text-gray-500 mt-3">Cargando…</p>
        ) : clientes.length === 0 ? (
          <p className="text-sm text-gray-500 mt-3">Todo lo pedido se entregó.</p>
        ) : (
          <div className="overflow-x-auto mt-3">
            <table className="w-full min-w-[460px] text-sm">
              <thead>
                <tr className="text-left text-[11px] uppercase tracking-wide text-gray-500 border-b border-gray-200">
                  <th className="py-2 pr-2 font-semibold">Cliente</th>
                  <th className="py-2 px-2 font-semibold text-right">Pedido</th>
                  <th className="py-2 px-2 font-semibold text-right">Entregado</th>
                  <th className="py-2 px-2 font-semibold text-right">Servicio</th>
                  <th className="py-2 pl-2 font-semibold text-right">Sin entregar</th>
                </tr>
              </thead>
              <tbody className="tabular-nums">
                {clientes.map((c) => {
                  const t = CLASES_TONO[tonoNivel(c.nivel)];
                  return (
                    <tr key={c.id_cliente ?? c.cliente} className="border-b border-gray-50">
                      <td className="py-2 pr-2 text-gray-800">{c.cliente}</td>
                      <td className="py-2 px-2 text-right">{formatCLPCompact(c.pedido)}</td>
                      <td className="py-2 px-2 text-right">{formatCLPCompact(c.entregado)}</td>
                      <td className="py-2 px-2 text-right">
                        <span className={`text-xs font-semibold px-1.5 py-0.5 rounded-md ${t.fondo} ${t.texto}`}>{pct(c.nivel)}</span>
                      </td>
                      <td className="py-2 pl-2 text-right font-semibold">{formatCLPCompact(c.sin_entregar)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
