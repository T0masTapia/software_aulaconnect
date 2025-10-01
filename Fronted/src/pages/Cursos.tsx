import { useState, useEffect, type FormEvent } from "react";
import NavbarPag from "../components/NavbarPag";
import { useAdmin } from "../context/AdminContext";
import { Trash2, SquarePen } from "lucide-react";

type Curso = {
  id_curso: number;
  nombre_curso: string;
  codigo_curso: string;
  duracion_curso: string;
  costo_curso: number;
  descripcion: string;
  url_aula?: string | null;
};

const BACKEND_URL = "https://backend-postgresql-mptb.onrender.com"; // Cambia por tu URL real

export default function CursosCrear() {
  const { tipoUsuario } = useAdmin();
  const [cursos, setCursos] = useState<Curso[]>([]);

  const [nombreCurso, setNombreCurso] = useState("");
  const [codigoCurso, setCodigoCurso] = useState("");
  const [duracionCurso, setDuracionCurso] = useState("");
  const [costoCurso, setCostoCurso] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [urlAula, setUrlAula] = useState("");

  useEffect(() => {
    fetch(`${BACKEND_URL}/cursos`)
      .then((res) => res.json())
      .then((data) => {
        if (data.success) setCursos(data.cursos);
      })
      .catch((err) => console.error(err));
  }, []);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (tipoUsuario === "subAdmi") return;
    if (
      !nombreCurso.trim() ||
      !codigoCurso.trim() ||
      !duracionCurso.trim() ||
      !descripcion.trim() ||
      !urlAula.trim()
    ) {
      alert("Todos los campos son obligatorios.");
      return;
    }

    const nuevoCurso = {
      nombre_curso: nombreCurso.trim(),
      codigo_curso: codigoCurso.toUpperCase(),
      duracion_curso: duracionCurso.trim(),
      costo_curso: parseFloat(costoCurso.replace(/[^0-9.]/g, "")) || 0,
      descripcion: descripcion.trim(),
      url_aula: urlAula.trim(),
    };

    fetch(`${BACKEND_URL}/cursos/crear-curso`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(nuevoCurso),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setCursos((prev) => [...prev, { id_curso: data.id, ...nuevoCurso }]);
          setNombreCurso("");
          setCodigoCurso("");
          setDuracionCurso("");
          setCostoCurso("");
          setDescripcion("");
          setUrlAula("");
        } else {
          alert("Error al crear el curso");
        }
      })
      .catch((err) => console.error(err));
  };

  const handleEliminar = (id: number) => {
    if (tipoUsuario === "subAdmi") return;
    if (!confirm("¿Seguro que quieres eliminar este curso?")) return;

    fetch(`${BACKEND_URL}/cursos/${id}`, { method: "DELETE" })
      .then((res) => res.json())
      .then((data) => {
        if (data.success)
          setCursos((prev) => prev.filter((c) => c.id_curso !== id));
        else alert(data.error || "Error al eliminar curso");
      })
      .catch((err) => console.error(err));
  };

  const handleEditar = (curso: Curso) => {
    if (tipoUsuario === "subAdmi") return;

    const nuevoNombre =
      prompt("Nombre del curso:", curso.nombre_curso) ?? curso.nombre_curso;
    const nuevoCodigo =
      prompt("Código del curso:", curso.codigo_curso) ?? curso.codigo_curso;
    const nuevaDuracion =
      prompt("Duración:", curso.duracion_curso) ?? curso.duracion_curso;
    const nuevoCostoStr =
      prompt("Costo:", curso.costo_curso.toString()) ??
      curso.costo_curso.toString();
    const nuevaDescripcion =
      prompt("Descripción:", curso.descripcion) ?? curso.descripcion;
    const nuevaUrlPrompt = prompt("URL Aula:", curso.url_aula ?? "");
    const nuevaUrl =
      nuevaUrlPrompt !== null ? nuevaUrlPrompt.trim() || null : curso.url_aula;
    const nuevoCosto =
      parseFloat(nuevoCostoStr.replace(/[^0-9.]/g, "")) || curso.costo_curso;

    const datosActualizados = {
      nombre_curso: nuevoNombre.trim(),
      codigo_curso: nuevoCodigo.trim(),
      duracion_curso: nuevaDuracion.trim(),
      costo_curso: nuevoCosto,
      descripcion: nuevaDescripcion.trim(),
      url_aula: nuevaUrl,
    };

    fetch(`${BACKEND_URL}/cursos/${curso.id_curso}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(datosActualizados),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setCursos((prev) =>
            prev.map((c) =>
              c.id_curso === curso.id_curso ? { ...c, ...datosActualizados } : c
            )
          );
        } else {
          alert("Error al actualizar curso");
        }
      })
      .catch((err) => console.error(err));
  };

  return (
    <>
      <NavbarPag />
      <div className="max-w-6xl mx-auto p-6">
        <h2 className="text-3xl font-bold mb-6 text-gray-800">
          Gestionar Cursos
        </h2>

        {tipoUsuario !== "subAdmi" && (
          <form
            className="bg-white shadow rounded-lg p-6 mb-8 space-y-4"
            onSubmit={handleSubmit}
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input
                type="text"
                placeholder="Nombre del Curso"
                value={nombreCurso}
                onChange={(e) => setNombreCurso(e.target.value)}
                className="w-full px-4 py-2 mb-8 border rounded-lg focus:outline-none focus:ring-2 focus:ring-fuchsia-600 border-gray-300"
              />
              <input
                type="text"
                placeholder="Código del Curso"
                value={codigoCurso}
                onChange={(e) => setCodigoCurso(e.target.value.toUpperCase())}
                maxLength={6}
                className="w-full px-4 py-2 mb-8 border rounded-lg focus:outline-none focus:ring-2 focus:ring-fuchsia-600 border-gray-300"
              />
              <input
                type="text"
                placeholder="Duración del Curso"
                value={duracionCurso}
                onChange={(e) => setDuracionCurso(e.target.value)}
                className="w-full px-4 py-2 mb-8 border rounded-lg focus:outline-none focus:ring-2 focus:ring-fuchsia-600 border-gray-300"
              />
              <input
                type="text"
                placeholder="Costo del Curso"
                value={costoCurso}
                onChange={(e) => setCostoCurso(e.target.value)}
                className="w-full px-4 py-2 mb-8 border rounded-lg focus:outline-none focus:ring-2 focus:ring-fuchsia-600 border-gray-300"
              />
            </div>
            <textarea
              placeholder="Descripción breve del curso..."
              rows={4}
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              className="w-full px-4 py-2 mb-8 border rounded-lg focus:outline-none focus:ring-2 focus:ring-fuchsia-600 border-gray-300"
            />
            <input
              type="text"
              placeholder="URL Aula"
              value={urlAula}
              onChange={(e) => setUrlAula(e.target.value)}
              className="w-full px-4 py-2 mb-8 border rounded-lg focus:outline-none focus:ring-2 focus:ring-fuchsia-600 border-gray-300"
            />
            <button
              type="submit"
              className="w-full py-2 text-white font-semibold bg-fuchsia-600 rounded-xl shadow-md hover:bg-fuchsia-700 transition"
            >
              Crear Curso
            </button>
          </form>
        )}

        <div className="w-full bg-white shadow-lg rounded-xl p-6">
          <h3 className="text-lg font-semibold mb-3">Cursos Disponibles</h3>

          <div className="overflow-x-auto bg-white shadow rounded-lg">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-indigo-50">
                <tr>
                  <th className="px-4 py-2 text-left text-sm font-medium text-indigo-700 uppercase tracking-wider">
                    Nombre
                  </th>
                  <th className="px-4 py-2 text-left text-sm font-medium text-indigo-700 uppercase tracking-wider">
                    Código
                  </th>
                  <th className="px-4 py-2 text-left text-sm font-medium text-indigo-700 uppercase tracking-wider">
                    Duración
                  </th>
                  <th className="px-4 py-2 text-left text-sm font-medium text-indigo-700 uppercase tracking-wider">
                    Costo
                  </th>
                  <th className="px-4 py-2 text-center text-sm font-medium text-indigo-700 uppercase tracking-wider">
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {cursos.map((curso, index) => (
                  <tr
                    key={curso.id_curso}
                    className={
                      index % 2 === 0
                        ? "bg-white hover:bg-indigo-50"
                        : "bg-gray-50 hover:bg-indigo-50"
                    }
                  >
                    <td className="px-4 py-2 text-sm text-gray-700">
                      {curso.nombre_curso}
                    </td>
                    <td className="px-4 py-2 text-sm text-gray-700">
                      {curso.codigo_curso}
                    </td>
                    <td className="px-4 py-2 text-sm text-gray-700">
                      {curso.duracion_curso} HRS
                    </td>
                    <td className="px-4 py-2 text-sm text-gray-700">
                      ${curso.costo_curso.toLocaleString()}
                    </td>
                    <td className="px-4 py-2 flex justify-center gap-2">
                      <button
                        className="px-2 py-2 text-indigo-600 border border-indigo-600 rounded-lg hover:bg-indigo-600 hover:text-white transition"
                        onClick={() => handleEditar(curso)}
                      >
                        <SquarePen size={16} />
                      </button>

                      <button
                        className="px-2 py-2 text-red-600 border border-red-600 rounded-lg hover:bg-red-600 hover:text-white transition"
                        onClick={() => handleEliminar(curso.id_curso)}
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
}
