import {
  ViewDetailButton,
  EditButton,
  TrashButton,
  WarehouseButton,
} from "../../components/Buttons/ActionButtons";
import DataTable from "../../components/Tables/DataTable";
import { KeyRound } from "lucide-react";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useApi } from "../../lib/api";
import { toast } from "../../lib/toast";
import { checkScope, ModelType, ScopeType } from "../../services/scopeCheck";
import { mensajeDelBackend } from "../../utils/mensajeError.js";
import { ModalConfirmacion } from "../../components/UI/PanelAcciones.jsx";
import { resumenCambioDeRol } from "../../utils/rolesVista.js";

export default function UsuariosPage() {
  const [usuarios, setUsuarios] = useState([]);
  const [roles, setRoles] = useState([]);
  const navigate = useNavigate();
  const api = useApi();

  const [loadingUsers, setLoadingUsers] = useState(true);
  const [loadingRoles, setLoadingRoles] = useState(true);
  const [areas, setAreas] = useState([]);
  const [porConfirmar, setPorConfirmar] = useState(null);

  const canReadRoles = checkScope(ModelType.ROLE, ScopeType.READ);
  // El rol se cambia en la misma fila (2026-12-01): antes era otra pantalla, «Asignar roles».
  const puedeCambiarRol = canReadRoles && checkScope(ModelType.USUARIO, ScopeType.WRITE);

  const roleName = (row) => {
    const role = roles?.find((r) => r.id === row.role_id);
    return role ? role.nombre : "Sin rol";
  };

  const fetchRoles = async () => {
    if (!canReadRoles) {
      toast.permissionError([ModelType.ROLE, ScopeType.READ]);
      setLoadingRoles(false);
      return;
    }
    try {
      const [r, a] = await Promise.all([api(`/roles/resumen`), api(`/roles/areas`)]);
      setRoles(r?.data ?? []);
      setAreas(a?.data?.areas ?? []);
    } catch (err) {
      toast.error(`Error cargando roles: ${mensajeDelBackend(err) ?? err.message}`);
    } finally {
      setLoadingRoles(false);
    }
  };

  const fetchUsuarios = async () => {
    try {
      const res = await api(`/usuarios`, { auth: true });
      setUsuarios(Array.isArray(res) ? res : []);
    } catch (err) {
      toast.error(
        `Error cargando usuarios: ${mensajeDelBackend(err) ?? err.message}`
      );
    } finally {
      setLoadingUsers(false);
    }
  };

  useEffect(() => {
    fetchUsuarios();
    fetchRoles();
  }, []);

  const cambiarRol = (row, valor) => {
    const nuevo = roles.find((r) => String(r.id) === String(valor)) ?? null;
    const actual = roles.find((r) => r.id === row.role_id) ?? null;
    setPorConfirmar({
      label: "Cambiar rol",
      confirmar: {
        titulo: `¿${row.nombre || row.email} pasa a ${nuevo ? nuevo.nombre : "Sin rol"}?`,
        mensaje: resumenCambioDeRol(areas, actual?.niveles ?? {}, nuevo?.niveles ?? {}),
        textoBoton: "Cambiar rol",
      },
      onClick: async () => {
        try {
          await api(`/usuarios/${row.id}`, { method: "PUT", body: { role_id: nuevo ? nuevo.id : null } });
          setUsuarios((us) => us.map((u) => (u.id === row.id ? { ...u, role_id: nuevo ? nuevo.id : null } : u)));
          toast.success(`${row.nombre || row.email}: ${nuevo ? nuevo.nombre : "sin rol"}`);
        } catch (err) {
          toast.error(mensajeDelBackend(err) || "No se pudo cambiar el rol");
        }
      },
    });
  };

  const handleDelete = async (id) => {
    try {
      await api(`/usuarios/${id}`, { method: "DELETE" });
      toast.success("Usuario eliminado con éxito.");
      fetchUsuarios();
    } catch (err) {
      toast.error(`Error al eliminar: ${mensajeDelBackend(err) ?? err.message}`);
    }
  };

  const columns = [
    {
      header: "Nombre",
      accessor: "nombre",
      sortable: true,
      Cell: ({ value }) => <span className="font-medium">{value || "—"}</span>,
    },
    { header: "Email", accessor: "email", sortable: true },
    {
      header: "Rol",
      accessor: "role_id",
      sortable: true,
      sortValue: (row) => roleName(row),
      Cell: ({ row }) => {
        const role = roles?.find((r) => r.id === row.role_id);
        if (puedeCambiarRol) {
          return (
            <select
              aria-label={`Rol de ${row.nombre || row.email}`}
              value={row.role_id ?? ""}
              onChange={(e) => cambiarRol(row, e.target.value)}
              className={`rounded-lg border px-2 py-1 text-xs ${role ? "border-gray-300 bg-white" : "border-amber-300 bg-amber-50 text-amber-800"}`}
            >
              <option value="">Sin rol</option>
              {roles.map((r) => (
                <option key={r.id} value={r.id}>{r.nombre}</option>
              ))}
            </select>
          );
        }
        return (
          <span
            className={`px-2 py-1 rounded-full text-xs font-medium ${
              role ? "bg-blue-100 text-blue-800" : "bg-gray-100 text-gray-800"
            }`}
          >
            {roleName(row)}
          </span>
        );
      },
    },
    {
      header: "Estado",
      accessor: "activo",
      sortable: true,
      align: "center",
      sortValue: (row) => (row.activo ? 1 : 0),
      Cell: ({ value }) => (
        <div className="flex justify-center">
          <span
            className={`px-2 py-1 rounded-full text-xs font-medium ${
              value ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
            }`}
          >
            {value ? "Activo" : "Inactivo"}
          </span>
        </div>
      ),
    },
  ];

  const actions = (row) => (
    <div className="flex gap-2">
      <ViewDetailButton
        onClick={() => navigate(`/admin/usuarios/${row.id}`)}
        tooltipText="Ver detalle"
      />
      <EditButton
        onClick={() => navigate(`/admin/usuarios/${row.id}/editar`)}
        tooltipText="Editar Usuario"
      />

      <WarehouseButton
        onClick={() => navigate(`/admin/usuarios/${row.id}/asignar-bodega`)}
        tooltipText="Asignar Bodega"
      />

      <button
        onClick={() => navigate(`/admin/usuarios/${row.id}/contrasena`)}
        className="text-gray-400 hover:text-blue-500"
        title="Cambiar contraseña"
      >
        <KeyRound className="w-5 h-5" />
      </button>

      <TrashButton
        onConfirmDelete={() => handleDelete(row.id)}
        tooltipText="Eliminar Usuario"
        entityName={row.nombre || "Usuario"}
      />
    </div>
  );

  const getSearchText = (row) =>
    [row?.nombre, row?.email, roleName(row), row?.activo ? "activo" : "inactivo"]
      .filter(Boolean)
      .join(" ");

  return (
    <>
    <DataTable
      title="Usuarios"
      data={usuarios}
      columns={columns}
      actions={actions}
      getSearchText={getSearchText}
      loading={loadingUsers || loadingRoles}
      loadingMessage="Cargando Usuarios"
      emptyMessage="No hay usuarios registrados."
      headerActions={
        <button
          onClick={() => navigate("/admin/usuarios/nuevo")}
          className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-hover"
        >
          Añadir Usuario
        </button>
      }
    />
    <ModalConfirmacion accion={porConfirmar} onCerrar={() => setPorConfirmar(null)} />
    </>
  );
}
