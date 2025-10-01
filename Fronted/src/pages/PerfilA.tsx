import { useEffect, useState } from "react";
/* import '../style/PerfilA.css'; */
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faUser,
  faKey,
  faClipboardList,
  faEnvelope,
  faIdCard,
  faCircleUser,
} from "@fortawesome/free-solid-svg-icons";
import NavbarPag from "../components/NavbarPag";
import { useAdmin } from "../context/AdminContext";

const BACKEND_URL = "https://backend-postgresql-mptb.onrender.com";

const COLORS = ["#4caf50", "#f44336", "#2196f3"]; // verde, rojo, azul

const AlumnoPortal = () => {
  const { rut, idUsuario, lastLogin } = useAdmin();

  const [alumno, setAlumno] = useState<{
    nombre_completo: string;
    rut: string;
    correo: string;
  } | null>(null);
  const [cursos, setCursos] = useState<
    Array<{
      nombre_curso: string;
      id_curso?: string | number;
      urlCeforlav?: string;
      deuda_pendiente?: boolean;
    }>
  >([]);
  const [_deuda, setDeuda] = useState(0);

  const [asistenciaData, setAsistenciaData] = useState<any[]>([]);
  const [pieData, setPieData] = useState<any[]>([]);
  const [pieDataCurso, setPieDataCurso] = useState<any[]>([]);
  const [dataAsistenciaGlobal, setDataAsistenciaGlobal] = useState<any[]>([]);

  const [cursoSeleccionado, setCursoSeleccionado] = useState<string | number>(
    ""
  );

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordSuccess, setPasswordSuccess] = useState<string | null>(null);

  // --- Obtener datos del alumno y cursos ---
  useEffect(() => {
    if (!rut) return;
    setLoading(true);

    fetch(`${BACKEND_URL}/alumnos/${rut}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.alumno) {
          setAlumno(data.alumno);
          if (data.deuda) setDeuda(data.deuda);
          setError(null);
        } else {
          setError("Alumno no encontrado");
        }
      })
      .catch(() => setError("Error al obtener datos"))
      .finally(() => setLoading(false));

    fetch(`${BACKEND_URL}/alumnoCurso/cursos/${rut}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.cursos) {
          setCursos(
            data.cursos.map((c: any) => ({
              ...c,
              urlCeforlav: c.url_aula || null,
              deuda_pendiente: c.deuda_pendiente || false,
            }))
          );
        } else {
          setCursos([]);
        }
      })
      .catch(() => setCursos([]));
  }, [rut]);

  // --- Obtener asistencia del alumno ---
  useEffect(() => {
    if (!rut) return;

    fetch(`${BACKEND_URL}/asistencia/toda`)
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.asistencia) {
          const alumnoAsistencia = data.asistencia.filter(
            (a: any) => a.rut === rut
          );
          setDataAsistenciaGlobal(alumnoAsistencia);

          if (alumnoAsistencia.length === 0) {
            setAsistenciaData([]);
            setPieData([]);
            setPieDataCurso([]);
            return;
          }

          const mapEstado = (estado: string) => {
            switch (estado) {
              case "Presente":
                return "A";
              case "Ausente":
                return "I";
              case "Justificado":
                return "J";
              default:
                return "S";
            }
          };

          const meses = [
            "Ene",
            "Feb",
            "Mar",
            "Abr",
            "May",
            "Jun",
            "Jul",
            "Ago",
            "Sep",
            "Oct",
            "Nov",
            "Dic",
          ];
          const asistenciaPorMes = meses.map((mes, idx) => {
            const filtrado = alumnoAsistencia.filter(
              (a: { fecha: string | number | Date }) => {
                const fecha = a.fecha ? new Date(a.fecha) : null;
                return fecha?.getMonth() === idx;
              }
            );
            const asistencia = filtrado.filter(
              (a: { estado: string }) => mapEstado(a.estado) === "A"
            ).length;
            const inasistencia = filtrado.filter(
              (a: { estado: string }) => mapEstado(a.estado) === "I"
            ).length;
            const justificado = filtrado.filter(
              (a: { estado: string }) => mapEstado(a.estado) === "J"
            ).length;
            return { mes, asistencia, inasistencia, justificado };
          });

          setAsistenciaData(asistenciaPorMes);

          const totalA = alumnoAsistencia.filter(
            (a: { estado: string }) => mapEstado(a.estado) === "A"
          ).length;
          const totalI = alumnoAsistencia.filter(
            (a: { estado: string }) => mapEstado(a.estado) === "I"
          ).length;
          const totalJ = alumnoAsistencia.filter(
            (a: { estado: string }) => mapEstado(a.estado) === "J"
          ).length;
          const total = totalA + totalI + totalJ || 1;

          const pieGlobal = [
            { name: "Asistencia", value: Math.round((totalA / total) * 100) },
            { name: "Inasistencia", value: Math.round((totalI / total) * 100) },
            { name: "Justificado", value: Math.round((totalJ / total) * 100) },
          ];

          setPieData(pieGlobal);
          setPieDataCurso(pieGlobal);
        }
      })
      .catch(() => {
        setAsistenciaData([]);
        setPieData([]);
        setPieDataCurso([]);
      });
  }, [rut]);

  // --- Filtrar por curso ---
  useEffect(() => {
    if (!cursoSeleccionado) {
      setPieDataCurso(pieData);
      return;
    }

    const idCursoNum = Number(cursoSeleccionado);
    const alumnoAsistenciaCurso = dataAsistenciaGlobal.filter(
      (a) => a.id_curso === idCursoNum
    );
    const mapEstado = (estado: string) => {
      switch (estado) {
        case "Presente":
          return "A";
        case "Ausente":
          return "I";
        case "Justificado":
          return "J";
        default:
          return "S";
      }
    };

    const totalA = alumnoAsistenciaCurso.filter(
      (a) => mapEstado(a.estado) === "A"
    ).length;
    const totalI = alumnoAsistenciaCurso.filter(
      (a) => mapEstado(a.estado) === "I"
    ).length;
    const totalJ = alumnoAsistenciaCurso.filter(
      (a) => mapEstado(a.estado) === "J"
    ).length;
    const total = totalA + totalI + totalJ || 1;

    setPieDataCurso([
      { name: "Asistencia", value: Math.round((totalA / total) * 100) },
      { name: "Inasistencia", value: Math.round((totalI / total) * 100) },
      { name: "Justificado", value: Math.round((totalJ / total) * 100) },
    ]);
  }, [cursoSeleccionado, dataAsistenciaGlobal, pieData]);

  // --- Cambiar contraseña ---
  const handleChangePassword = () => {
    setPasswordError(null);
    setPasswordSuccess(null);

    if (!currentPassword || !newPassword || !confirmPassword) {
      setPasswordError("Por favor, completa todos los campos.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError("La nueva contraseña y su confirmación no coinciden.");
      return;
    }

    fetch(`${BACKEND_URL}/usuarios/cambiar-clave/${idUsuario}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ currentPassword, nuevaContrasena: newPassword }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setPasswordSuccess("Contraseña cambiada con éxito.");
          setCurrentPassword("");
          setNewPassword("");
          setConfirmPassword("");
          setTimeout(() => setModalOpen(false), 1500);
        } else {
          setPasswordError(data.message || "Error al cambiar la contraseña.");
        }
      })
      .catch(() => setPasswordError("Error al comunicarse con el servidor."));
  };

  if (loading) return <p>Cargando datos...</p>;
  if (error) return <p>Error: {error}</p>;
  if (!alumno) return <p>No hay datos del alumno.</p>;

  return (
    <>
      <NavbarPag />
      <div className="flex flex-col lg:flex-row w-full gap-8 p-8 text-gray-800 font-sans">
        {/* Panel izquierdo */}
        <div className="flex-2 flex flex-col gap-5">
          {/* Datos personales */}
          <div className="bg-white p-6 rounded-xl shadow-md flex flex-col gap-4">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-bold text-blue-600 flex items-center gap-2">
                <FontAwesomeIcon icon={faUser} /> Datos del Alumno
              </h2>
              <span className="text-sm text-gray-500">
                Último inicio:{" "}
                {lastLogin
                  ? new Date(lastLogin).toLocaleString()
                  : "Primera vez"}
              </span>
            </div>

            <div className="flex justify-between border-b border-gray-200 py-2 text-base">
              <span className="font-semibold text-gray-600 flex items-center gap-2">
                <FontAwesomeIcon icon={faCircleUser} /> Nombre:
              </span>
              <span className="font-medium text-gray-800">
                {alumno.nombre_completo}
              </span>
            </div>
            <div className="flex justify-between border-b border-gray-200 py-2 text-base">
              <span className="font-semibold text-gray-600 flex items-center gap-2">
                <FontAwesomeIcon icon={faIdCard} /> RUT:
              </span>
              <span className="font-medium text-gray-800">{alumno.rut}</span>
            </div>
            <div className="flex justify-between border-b border-gray-200 py-2 text-base">
              <span className="font-semibold text-gray-600 flex items-center gap-2">
                <FontAwesomeIcon icon={faEnvelope} /> Correo:
              </span>
              <span className="font-medium text-gray-800">{alumno.correo}</span>
            </div>
            <div className="flex justify-between border-b border-gray-200 py-2 text-base">
              <span className="font-semibold text-gray-600 flex items-center gap-2">
                <FontAwesomeIcon icon={faKey} /> Contraseña:
              </span>
              <span className="font-medium text-gray-800">********</span>
            </div>
            <button
              className="mt-2 bg-green-500 hover:bg-green-600 text-white px-5 py-3 rounded-xl font-semibold flex items-center justify-center gap-2"
              onClick={() => setModalOpen(true)}
            >
              <FontAwesomeIcon icon={faKey} /> Cambiar Contraseña
            </button>
          </div>

          {/* Cursos */}
          <div className="bg-white p-6 rounded-xl shadow-md flex flex-col gap-4">
            <h3 className="text-lg font-bold text-blue-600 flex items-center gap-2">
              <FontAwesomeIcon icon={faClipboardList} /> Cursos Inscritos
            </h3>
            {cursos.length === 0 ? (
              <p>No estás inscrito en ningún curso.</p>
            ) : (
              <div className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-4 mt-2">
                {cursos.map((curso) => (
                  <div
                    key={curso.id_curso || curso.nombre_curso}
                    className={`bg-white p-5 rounded-xl shadow-md text-center cursor-pointer font-semibold transition-transform duration-200 hover:-translate-y-1 hover:shadow-lg ${
                      curso.deuda_pendiente
                        ? "text-gray-400 cursor-not-allowed"
                        : "text-blue-600"
                    }`}
                    onClick={() => {
                      if (curso.deuda_pendiente) {
                        alert(
                          "No puedes acceder a este curso porque tu matrícula tiene deuda pendiente."
                        );
                        return;
                      }
                      if (curso.urlCeforlav)
                        window.open(curso.urlCeforlav, "_blank");
                      else alert("Este curso aún no tiene un enlace en Aula.");
                    }}
                  >
                    {curso.nombre_curso}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Panel derecho */}
        <div className="flex-1 bg-white p-6 rounded-xl shadow-md flex flex-col items-center text-center">
          <h3 className="text-lg font-bold text-blue-600 flex items-center gap-2 mb-4">
            <FontAwesomeIcon icon={faClipboardList} /> Resumen de Asistencia
          </h3>
          {pieDataCurso.length === 0 ? (
            <p className="mt-5 text-center">
              Aún no se ha registrado la asistencia.
            </p>
          ) : (
            <>
              {/* Dropdown */}
              <div className="flex items-center gap-2 mb-2">
                <label>Selecciona un curso:</label>
                <select
                  value={cursoSeleccionado}
                  onChange={(e) => setCursoSeleccionado(e.target.value)}
                  className="border border-gray-300 rounded-xl px-3 py-1"
                >
                  <option value="">Todos</option>
                  {cursos.map((curso) => (
                    <option key={curso.id_curso} value={curso.id_curso}>
                      {curso.nombre_curso}
                    </option>
                  ))}
                </select>
              </div>

              {/* Gráfico de torta */}
              <div className="w-full mt-2">
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie
                      data={pieDataCurso}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      label
                    >
                      {pieDataCurso.map((_entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index]} />
                      ))}
                    </Pie>
                    <Legend />
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              {/* Gráfico de barras */}
              <h4 className="mt-8 text-lg font-bold text-blue-600 flex items-center gap-2">
                <FontAwesomeIcon icon={faClipboardList} /> Asistencia Mensual
              </h4>
              <div className="w-full mt-2">
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={asistenciaData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="mes" />
                    <YAxis />
                    <Tooltip />
                    <Bar
                      dataKey="asistencia"
                      stackId="a"
                      fill="#4caf50"
                      name="Asistencia"
                    />
                    <Bar
                      dataKey="inasistencia"
                      stackId="a"
                      fill="#f44336"
                      name="Inasistencia"
                    />
                    <Bar
                      dataKey="justificado"
                      stackId="a"
                      fill="#2196f3"
                      name="Justificado"
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Modal cambiar contraseña */}
      {modalOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-40 z-50">
          <div className="bg-white rounded-xl shadow-lg w-full max-w-md">
            <div className="flex justify-between items-center p-4 border-b border-gray-200">
              <h5 className="text-lg font-bold">Cambiar Contraseña</h5>
              <button
                onClick={() => setModalOpen(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                ✕
              </button>
            </div>
            <div className="p-4 flex flex-col gap-3">
              {passwordError && (
                <div className="bg-red-100 text-red-700 p-2 rounded-xl">
                  {passwordError}
                </div>
              )}
              {passwordSuccess && (
                <div className="bg-green-100 text-green-700 p-2 rounded-xl">
                  {passwordSuccess}
                </div>
              )}
              <div className="flex flex-col gap-2">
                <label>Contraseña Actual</label>
                <input
                  type="password"
                  className="border border-gray-300 rounded-xl px-3 py-2"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                />
              </div>
              <div className="flex flex-col gap-2">
                <label>Nueva Contraseña</label>
                <input
                  type="password"
                  className="border border-gray-300 rounded-xl px-3 py-2"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />
              </div>
              <div className="flex flex-col gap-2">
                <label>Confirmar Nueva Contraseña</label>
                <input
                  type="password"
                  className="border border-gray-300 rounded-xl px-3 py-2"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 p-4 border-t border-gray-200">
              <button
                className="bg-gray-300 hover:bg-gray-400 px-4 py-2 rounded-xl font-semibold"
                onClick={() => setModalOpen(false)}
              >
                Cancelar
              </button>
              <button
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl font-semibold"
                onClick={handleChangePassword}
              >
                Cambiar Contraseña
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default AlumnoPortal;
