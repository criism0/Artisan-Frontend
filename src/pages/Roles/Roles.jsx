import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import PageHeader from "../../components/UI/PageHeader.jsx";
import { PageLoader } from "../../components/UI/PageLoader.jsx";
import { api } from "../../lib/api";
import { toast } from "../../lib/toast";
import { checkScope, ModelType, ScopeType } from "../../services/scopeCheck";
import { mensajeDelBackend } from "../../utils/mensajeError.js";
import { CLASE_NIVEL, CORTO, NIVELES, igualAPlantilla } from "../../utils/rolesVista.js";

// Roles (2026-12-01): una matriz rol × área con el nivel de cada uno. Antes, una tabla de chips
// técnicos («RegistroPasoValorAgregado: Leer, Crear») y un modal de 156 casillas.
export default function Roles() {
  const navigate = useNavigate();
  const [areas, setAreas] = useState(null);
  const [roles, setRoles] = useState(null);
  const puedeEditar = checkScope(ModelType.ROLE, ScopeType.WRITE);

  useEffect(() => {
    Promise.all([api("/roles/areas"), api("/roles/resumen")])
      .then(([a, r]) => {
        setAreas(a?.data?.areas ?? []);
        setRoles(r?.data ?? []);
      })
      .catch((err) => toast.error(mensajeDelBackend(err) || "No se pudieron cargar los roles"));
  }, []);

  if (!areas || !roles) return <PageLoader />;

  return (
    <div>
      <PageHeader
        titulo="Roles"
        tituloAyuda="Cómo se arma un rol"
        ayuda={
          <div className="space-y-1.5">
            <p>Cada rol da un nivel por área: <b>Ver</b> (sólo mirar), <b>Operar</b> (el trabajo del día) o <b>Administrar</b> (además borrar, anular y configurar).</p>
            <p>Cada nivel trae todos los permisos que piden las pantallas del área, incluidas las lecturas de otras áreas que esas pantallas usan.</p>
          </div>
        }
        acciones={
          puedeEditar && (
            <button className="btn btn-primario" onClick={() => navigate("/admin/roles/nuevo")}>
              + Nuevo rol
            </button>
          )
        }
      />

      <div className="mb-3 flex flex-wrap items-center gap-3 text-xs text-gray-500">
        {[1, 2, 3, 0].map((n) => (
          <span key={n} className="inline-flex items-center gap-1.5">
            <span className={`inline-flex h-5 w-6 items-center justify-center rounded-md text-[11px] font-bold ${CLASE_NIVEL[n]}`}>{CORTO[n]}</span>
            {NIVELES[n]}
          </span>
        ))}
      </div>

      <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm">
        <table className="w-full min-w-[980px] text-sm">
          <thead className="bg-gray-50 text-[11px] uppercase tracking-wide text-gray-500">
            <tr>
              <th className="px-4 py-2.5 text-left font-semibold">Rol</th>
              <th className="px-2 py-2.5 text-right font-semibold">Usuarios</th>
              {areas.map((a) => (
                <th key={a.id} className="px-1.5 py-2.5 text-center font-semibold" title={a.descripcion}>{a.nombre}</th>
              ))}
              <th className="px-4 py-2.5" />
            </tr>
          </thead>
          <tbody>
            {roles.map((r) => (
              <tr key={r.id} className="border-t border-gray-100">
                <td className="px-4 py-2.5">
                  <div className="font-medium text-text">{r.nombre}</div>
                  {r.sueltos.length > 0 ? (
                    <div className="text-[11px] text-amber-700" title={r.sueltos.join(", ")}>
                      {r.sueltos.length} {r.sueltos.length === 1 ? "permiso" : "permisos"} fuera de los niveles
                    </div>
                  ) : r.plantilla && !igualAPlantilla(r.niveles, r.plantilla) ? (
                    <div className="text-[11px] text-gray-500">distinto de la plantilla</div>
                  ) : null}
                </td>
                <td className="px-2 py-2.5 text-right tabular-nums">{r.usuarios.length || <span className="text-gray-400">0</span>}</td>
                {areas.map((a) => {
                  const n = r.niveles[a.id] ?? 0;
                  return (
                    <td key={a.id} className="px-1.5 py-2.5 text-center">
                      <span className={`inline-flex h-6 w-7 items-center justify-center rounded-md text-[11px] font-bold ${CLASE_NIVEL[n]}`} title={`${a.nombre}: ${NIVELES[n]}`}>
                        {CORTO[n]}
                      </span>
                    </td>
                  );
                })}
                <td className="px-4 py-2.5 text-right">
                  <button className="btn btn-secundario" onClick={() => navigate(`/admin/roles/${r.id}${puedeEditar ? "/editar" : ""}`)}>
                    {puedeEditar ? "Editar" : "Ver"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
