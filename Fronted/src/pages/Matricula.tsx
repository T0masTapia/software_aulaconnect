import { useState, useEffect } from "react";
import NavbarPag from "../components/NavbarPag";

const BACKEND_URL = "https://backend-postgresql-mptb.onrender.com";

export default function Matricula() {
  const [rut, setRut] = useState("");
  const [nombreCompleto, setNombreCompleto] = useState("");
  const [cursoSeleccionado, setCursoSeleccionado] = useState("");
  const [cursos, setCursos] = useState<any[]>([]);
  const [alumnos, setAlumnos] = useState<any[]>([]);
  const [filtroRut, setFiltroRut] = useState("");
  const [errores, setErrores] = useState<{ [key: string]: string }>({});
  const [sugerenciasRut, setSugerenciasRut] = useState<any[]>([]);
  const [mostrarSugerencias, setMostrarSugerencias] = useState(false);

  useEffect(() => {
    fetch(`${BACKEND_URL}/cursos`)
      .then((res) => res.json())
      .then((data) => setCursos(data.cursos))
      .catch((err) => console.error("Error al cargar cursos:", err));
  }, []);

  useEffect(() => {
    fetch(`${BACKEND_URL}/alumnoCurso`)
      .then((res) => res.json())
      .then((data) => {
        if (data.success) setAlumnos(data.matriculas);
        else console.error("Error al cargar alumnos matriculados:", data.error);
      })
      .catch((err) =>
        console.error("Error al cargar alumnos matriculados:", err)
      );
  }, []);

  useEffect(() => {
    if (rut.length >= 3) {
      fetch(`${BACKEND_URL}/alumnos/buscar?rut=${rut}`)
        .then((res) => res.json())
        .then((data) => {
          setSugerenciasRut(data.alumnos || []);
          setMostrarSugerencias(true);
        })
        .catch(() => {
          setSugerenciasRut([]);
          setMostrarSugerencias(false);
        });
    } else {
      setSugerenciasRut([]);
      setMostrarSugerencias(false);
    }
  }, [rut]);

  const seleccionarSugerencia = (alumno: any) => {
    setRut(alumno.rut);
    setNombreCompleto(alumno.nombre_completo);
    setSugerenciasRut([]);
    setMostrarSugerencias(false);
  };

  const validar = () => {
    const nuevosErrores: { [key: string]: string } = {};
    if (!rut || rut.length < 9)
      nuevosErrores.rut = "RUT inválido (mínimo 9 caracteres)";
    if (!cursoSeleccionado) nuevosErrores.curso = "Debe seleccionar un curso";
    setErrores(nuevosErrores);
    return Object.keys(nuevosErrores).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validar()) return;

    const nombreCurso =
      cursos.find((c) => c.id_curso === parseInt(cursoSeleccionado))
        ?.nombre_curso || "";
    const yaMatriculado = alumnos.some(
      (a) => a.rut === rut && a.curso === nombreCurso
    );
    if (yaMatriculado) {
      setErrores({ rut: "El alumno ya está matriculado en este curso" });
      return;
    }

    try {
      const response = await fetch(
        `${BACKEND_URL}/alumnoCurso/matricular`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            rut_alumno: rut,
            nombre_completo: nombreCompleto,
            id_curso: parseInt(cursoSeleccionado),
          }),
        }
      );

      const data = await response.json();
      if (data.success) {
        setAlumnos([
          ...alumnos,
          {
            id: data.id,
            rut,
            nombre_completo: nombreCompleto,
            curso: nombreCurso,
            estado: "activo",
          },
        ]);
        setRut("");
        setNombreCompleto("");
        setCursoSeleccionado("");
        setErrores({});
      } else setErrores({ rut: data.error || "Error al matricular alumno" });
    } catch (error) {
      console.error("Error al enviar la matrícula:", error);
      setErrores({ rut: "Error en la conexión con el servidor" });
    }
  };

  const handleToggleEstado = async (id: number, estadoActual: string) => {
    try {
      const res = await fetch(
        `${BACKEND_URL}/alumnoCurso/retirar/${id}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ estadoActual }), // enviamos el estado
        }
      );
      const data = await res.json();
      if (data.success) {
        setAlumnos(
          alumnos.map((a) =>
            a.id === id ? { ...a, estado: data.nuevoEstado } : a
          )
        );
      } else {
        console.error(data.error);
      }
    } catch (err) {
      console.error("Error al cambiar estado:", err);
    }
  };

  const alumnosFiltrados = alumnos.filter((alumno) =>
    alumno.rut.toLowerCase().includes(filtroRut.toLowerCase())
  );

  return (
    <>
      <NavbarPag />
      <div className="max-w-4xl mx-auto mt-8 p-6 bg-white rounded-xl shadow-lg space-y-6">
        <h2 className="text-2xl font-bold text-center">Matricular Alumno</h2>

        <form onSubmit={handleSubmit} className="space-y-4 relative" noValidate>
          <div className="relative">
            <label className="block mb-1 font-medium text-gray-700">RUT:</label>
            <input
              type="text"
              placeholder="Ej: 21.465.XXX-X"
              value={rut}
              onChange={(e) => {
                setRut(e.target.value);
                setNombreCompleto("");
              }}
              onFocus={() => setMostrarSugerencias(true)}
              className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-fuchsia-600 ${
                errores.rut ? "border-red-500" : "border-gray-300"
              }`}
              autoComplete="off"
            />
            {errores.rut && (
              <p className="text-red-500 mt-1 text-sm">{errores.rut}</p>
            )}

            {mostrarSugerencias && sugerenciasRut.length > 0 && (
              <ul className="absolute z-50 w-full bg-white border border-gray-300 rounded-b-lg shadow-md mt-1 max-h-40 overflow-auto">
                {sugerenciasRut.map((alumno, index) => (
                  <li
                    key={index}
                    onClick={() => seleccionarSugerencia(alumno)}
                    className="px-4 py-2 hover:bg-fuchsia-100 cursor-pointer"
                  >
                    {alumno.rut} - {alumno.nombre_completo}
                  </li>
                ))}
              </ul>
            )}
          </div>

          {nombreCompleto && (
            <p className="font-medium">Nombre: {nombreCompleto}</p>
          )}

          <div>
            <label className="block mb-1 font-medium text-gray-700">
              Curso:
            </label>
            <select
              value={cursoSeleccionado}
              onChange={(e) => setCursoSeleccionado(e.target.value)}
              className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-fuchsia-600 ${
                errores.curso ? "border-red-500" : "border-gray-300"
              }`}
            >
              <option value="">Seleccione un curso</option>
              {cursos.map((curso) => (
                <option key={curso.id_curso} value={curso.id_curso}>
                  {curso.nombre_curso}
                </option>
              ))}
            </select>
            {errores.curso && (
              <p className="text-red-500 mt-1 text-sm">{errores.curso}</p>
            )}
          </div>

          <button
            type="submit"
            className="w-full py-2 text-white font-semibold bg-fuchsia-600 rounded-lg shadow-md hover:bg-fuchsia-700 transition"
          >
            Matricular Alumno
          </button>
        </form>

        <div className="space-y-4">
          <h3 className="text-xl font-bold">Alumnos Matriculados</h3>
          <input
            type="text"
            placeholder="Buscar por RUT..."
            value={filtroRut}
            onChange={(e) => setFiltroRut(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-fuchsia-600"
          />

          <div className="overflow-x-auto bg-white shadow rounded-lg">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-indigo-50">
                <tr>
                  <th className="px-4 py-2 text-left text-sm font-medium text-indigo-700 uppercase tracking-wider">
                    RUT
                  </th>
                  <th className="px-4 py-2 text-left text-sm font-medium text-indigo-700 uppercase tracking-wider">
                    Nombre
                  </th>
                  <th className="px-4 py-2 text-left text-sm font-medium text-indigo-700 uppercase tracking-wider">
                    Curso
                  </th>
                  <th className="px-4 py-2 text-left text-sm font-medium text-indigo-700 uppercase tracking-wider">
                    Estado
                  </th>
                  <th className="px-4 py-2 text-left text-sm font-medium text-indigo-700 uppercase tracking-wider">
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody>
                {alumnosFiltrados.map((alumno, index) => (
                  <tr key={index} className="text-left">
                    <td className="px-4 py-2 text-sm text-gray-700">
                      {alumno.rut}
                    </td>
                    <td className="px-4 py-2 text-sm text-gray-700">
                      {alumno.nombre_completo}
                    </td>
                    <td className="px-4 py-2 text-sm text-gray-700">
                      {alumno.curso}
                    </td>
                    <td className="px-4 py-2 text-sm text-gray-700">
                      {alumno.estado}
                    </td>
                    <td className="px-1 py-2 text-sm text-gray-700">
                      <button
                        type="button"
                        className={`px-3 py-1 text-white rounded transition ${
                          alumno.estado === "activo"
                            ? "bg-red-500 hover:bg-red-600" // Si está activo → desmatricular
                            : "bg-green-500 hover:bg-green-600" // Si está retirado → reactivar
                        }`}
                        onClick={() =>
                          handleToggleEstado(alumno.id, alumno.estado)
                        }
                      >
                        {alumno.estado === "activo"
                          ? "Desmatricular"
                          : "Reactivar"}
                      </button>
                    </td>
                  </tr>
                ))}
                {alumnosFiltrados.length === 0 && (
                  <tr>
                    <td colSpan={5} className="text-center px-4 py-2 border">
                      No se encontraron alumnos
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
}
