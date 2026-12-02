import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import PageHeader from "../../components/UI/PageHeader.jsx";
import Ayuda from "../../components/UI/Ayuda.jsx";
import { PageLoader } from "../../components/UI/PageLoader.jsx";
import { api } from "../../lib/api";
import { toast } from "../../lib/toast";
import { checkScope, ModelType, ScopeType } from "../../services/scopeCheck";
import { mensajeDelBackend } from "../../utils/mensajeError.js";
import { CLASE_NIVEL, NIVELES, diferencias } from "../../utils/rolesVista.js";

// Editar o crear un rol por niveles de área (2026-12-01). «Si guardas» muestra lo que gana y
// pierde el rol antes de guardar; los permisos técnicos se arman solos.
export default function RolEditor() {
  const { id } = useParams();
  const nuevo = !id;
  const navigate = useNavigate();
  const puedeEditar = checkScope(ModelType.ROLE, ScopeType.WRITE);
  const [areas, setAreas] = useState(null);
  const [rol, setRol] = useState(null);
  const [nombre, setNombre] = useState("");
  const [niveles, setNiveles] = useState({});
  const [previa, setPrevia] = useState(null);
  const [guardando, setGuardando] = useState(false);
  const [verPermisos, setVerPermisos] = useState(false);

  useEffect(() => {
    Promise.all([api("/roles/areas"), api("/roles/resumen")])
      .then(([a, r]) => {
        const lista = a?.data?.areas ?? [];
        setAreas(lista);
        const encontrado = (r?.data ?? []).find((x) => String(x.id) === String(id));
        if (encontrado) {
          setRol(encontrado);
          setNombre(encontrado.nombre);
          setNiveles(encontrado.niveles);
        } else {
          setNiveles(Object.fromEntries(lista.map((x) => [x.id, 0])));
        }
      })
      .catch((err) => toast.error(mensajeDelBackend(err) || "No se pudo cargar el rol"));
  }, [id]);

  // Lo que cambia, calculado en el servidor (cuántos permisos entran y salen).
  useEffect(() => {
    if (nuevo || !rol) return;
    const t = setTimeout(() => {
      api(`/roles/${rol.id}/niveles/vista-previa`, { method: "POST", body: { niveles } })
        .then((r) => setPrevia(r?.data ?? null))
        .catch(() => setPrevia(null));
    }, 250);
    return () => clearTimeout(t);
  }, [niveles, rol, nuevo]);

  const cambios = useMemo(() => (areas && rol ? diferencias(areas, rol.niveles, niveles) : []), [areas, rol, niveles]);

  if (!areas || (!nuevo && !rol)) return <PageLoader />;

  const guardar = async () => {
    setGuardando(true);
    try {
      if (nuevo) {
        await api("/roles/con-niveles", { method: "POST", body: { nombre, niveles } });
        toast.success(`Rol «${nombre}» creado`);
      } else {
        await api(`/roles/${rol.id}/niveles`, { method: "PUT", body: { niveles } });
        toast.success(`Rol «${rol.nombre}» guardado`);
      }
      navigate("/admin/roles");
    } catch (err) {
      toast.error(mensajeDelBackend(err) || "No se pudo guardar el rol");
    } finally {
      setGuardando(false);
    }
  };

  const soloLectura = !puedeEditar;
  const hayCambios = nuevo ? !!nombre.trim() : cambios.length > 0 || rol.derivados;

  return (
    <div>
      <PageHeader
        volverA="/admin/roles"
        titulo={nuevo ? "Nuevo rol" : rol.nombre}
        subtitulo={nuevo ? null : `${rol.usuarios.length} ${rol.usuarios.length === 1 ? "usuario" : "usuarios"}`}
      />

      <div className="grid gap-6 lg:grid-cols-[1.35fr_1fr]">
        <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
          {nuevo && (
            <label className="mb-4 block space-y-1">
              <span className="text-xs font-medium text-gray-600">Nombre</span>
              <input value={nombre} onChange={(e) => setNombre(e.target.value)} autoFocus
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" placeholder="Ej.: Jefe de Planta" />
            </label>
          )}
          {!nuevo && rol.plantilla && !soloLectura && (
            <div className="mb-2 flex justify-end">
              <button className="text-sm font-medium text-primary hover:underline" onClick={() => setNiveles(rol.plantilla)}>
                Volver a la plantilla
              </button>
            </div>
          )}
          <div className="divide-y divide-gray-100">
            {areas.map((a) => (
              <div key={a.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                <span className="flex items-center gap-1.5 font-medium text-text">
                  {a.nombre}
                  <Ayuda titulo={a.nombre}>
                    <p>{a.descripcion}</p>
                    {a.sensible && <p className="mt-1">Administrar incluye borrar y anular.</p>}
                  </Ayuda>
                </span>
                <div className="inline-flex flex-wrap gap-0.5 rounded-lg bg-gray-100 p-0.5" role="group" aria-label={a.nombre}>
                  {NIVELES.map((n, k) => {
                    const on = (niveles[a.id] ?? 0) === k;
                    return (
                      <button key={k} type="button" disabled={soloLectura} aria-pressed={on}
                        onClick={() => setNiveles((v) => ({ ...v, [a.id]: k }))}
                        className={`min-h-[32px] rounded-md px-2.5 text-xs font-medium ${on ? (k === 0 ? "bg-white text-text shadow-sm" : CLASE_NIVEL[k]) : "text-gray-500 hover:text-text"}`}>
                        {n}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-6">
          {!soloLectura && (
            <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
              <h2 className="text-base font-semibold text-text">Si guardas</h2>
              <div className="mt-2 space-y-1 text-sm">
                {nuevo ? (
                  <p className="text-gray-500">Se crea con los niveles elegidos.</p>
                ) : cambios.length === 0 && !rol.derivados ? (
                  <p className="text-gray-400">Sin cambios.</p>
                ) : (
                  <>
                    {cambios.map((c) => (
                      <p key={c.id} className={c.sube ? "text-emerald-700" : "text-red-700"}>
                        {c.sube ? "＋" : "－"} {c.nombre}: {NIVELES[c.antes]} → {NIVELES[c.despues]}
                      </p>
                    ))}
                    {rol.derivados && <p className="text-amber-700">El rol se armó a mano: sus permisos pasan a ser exactamente los de estos niveles.</p>}
                    {previa && (
                      <p className="text-gray-500">
                        {previa.agrega.length} permisos entran · {previa.quita.length} salen · afecta a {previa.usuarios}{" "}
                        {previa.usuarios === 1 ? "usuario" : "usuarios"}
                      </p>
                    )}
                  </>
                )}
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <button className="btn btn-primario" disabled={guardando || !hayCambios} onClick={guardar}>
                  {guardando ? "Guardando…" : nuevo ? "Crear rol" : "Guardar"}
                </button>
                <button className="btn btn-secundario" onClick={() => navigate("/admin/roles")}>Cancelar</button>
              </div>
            </div>
          )}

          {!nuevo && (
            <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
              <h2 className="text-base font-semibold text-text">Usuarios con este rol</h2>
              <div className="mt-2 space-y-1 text-sm">
                {rol.usuarios.length ? rol.usuarios.map((u) => (
                  <p key={u.id}>{u.nombre} <span className="text-xs text-gray-500">{u.email}</span></p>
                )) : <p className="text-gray-400">Nadie todavía.</p>}
              </div>
            </div>
          )}

          {!nuevo && (rol.sueltos.length > 0 || previa) && (
            <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
              <h2 className="flex items-center gap-1.5 text-base font-semibold text-text">
                Permisos detallados
                <Ayuda titulo="Permisos detallados">
                  <p>Lo que el sistema guarda por debajo. Se arma solo con los niveles; no se edita a mano para que no falte ninguno.</p>
                </Ayuda>
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                {rol.permisos} permisos hoy
                {rol.sueltos.length > 0 && ` · ${rol.sueltos.length} fuera de los niveles`}
                {" · "}
                <button className="text-primary hover:underline" onClick={() => setVerPermisos((v) => !v)}>{verPermisos ? "ocultar" : "ver cambios"}</button>
              </p>
              {verPermisos && previa && (
                <div className="mt-2 max-h-64 space-y-0.5 overflow-auto text-xs">
                  {previa.agrega.map((k) => <p key={`+${k}`} className="text-emerald-700">＋ {k}</p>)}
                  {previa.quita.map((k) => <p key={`-${k}`} className="text-red-700">－ {k}</p>)}
                  {!previa.agrega.length && !previa.quita.length && <p className="text-gray-400">Sin cambios.</p>}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
