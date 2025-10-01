import { useState, useEffect } from "react";
import NavbarPag from "../components/NavbarPag";
import { Loader2 } from "lucide-react";

interface Curso {
  id_deuda: number;
  nombre_curso: string;
  deudaPendiente: boolean;
  deudaCurso: number;
  deudaMatricula: number;
}

interface Alumno {
  rut: string;
  nombre_completo: string;
  correo: string;
  cursos: Curso[];
}

const BACKEND_URL = "https://backend-postgresql-mptb.onrender.com"; //

export default function FinanzasAdmin() {
  const [filtro, setFiltro] = useState("");
  const [alumnos, setAlumnos] = useState<Alumno[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Estados para modal de pago
  const [modalAbierto, setModalAbierto] = useState(false);
  const [alumnoSeleccionado, setAlumnoSeleccionado] = useState<Alumno | null>(null);
  const [cursoSeleccionado, setCursoSeleccionado] = useState<Curso | null>(null);
  const [tipoPago, setTipoPago] = useState<"total" | "abono">("total");
  const [conceptoPago, setConceptoPago] = useState<"matricula" | "cursos" | "matricula + curso">("matricula + curso");
  const [montoPago, setMontoPago] = useState(0);
  const [pagando, setPagando] = useState(false);

  useEffect(() => {
    fetch(`${BACKEND_URL}/deuda/con-deuda`)
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          const agrupados: Record<string, Alumno> = {};
          data.alumnos.forEach((a: any) => {
            if (!agrupados[a.rut]) {
              agrupados[a.rut] = {
                rut: a.rut,
                nombre_completo: a.nombre_completo,
                correo: a.correo,
                cursos: [],
              };
            }
            agrupados[a.rut].cursos.push({
              id_deuda: a.id_deuda,
              nombre_curso: a.cursopendiente, // CORREGIDO
              deudaPendiente: parseFloat(a.deuda_total) > 0,
              deudaCurso: parseFloat(a.deudacursos) ?? 0, // CORREGIDO
              deudaMatricula: parseFloat(a.deudamatricula) ?? 0, // CORREGIDO
            });
          });
          setAlumnos(Object.values(agrupados));
        } else {
          setError("No se pudieron cargar los alumnos");
        }
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const alumnosFiltrados = alumnos
    .map((a) => {
      const cursosFiltrados = a.cursos.filter((c) =>
        (c.nombre_curso || "").toLowerCase().includes(filtro.toLowerCase())
      );

      if (
        a.nombre_completo?.toLowerCase().includes(filtro.toLowerCase()) ||
        a.rut.includes(filtro) ||
        cursosFiltrados.length > 0
      ) {
        return {
          ...a,
          cursos: cursosFiltrados.length > 0 ? cursosFiltrados : a.cursos,
        };
      }
      return null;
    })
    .filter(Boolean) as Alumno[];

  const abrirModal = (alumno: Alumno, curso: Curso) => {
    setAlumnoSeleccionado(alumno);
    setCursoSeleccionado(curso);
    setTipoPago("total");
    setConceptoPago("matricula + curso");
    setMontoPago((curso.deudaCurso ?? 0) + (curso.deudaMatricula ?? 0));
    setModalAbierto(true);
  };

  const cerrarModal = () => {
    setModalAbierto(false);
    setAlumnoSeleccionado(null);
    setCursoSeleccionado(null);
    setMontoPago(0);
  };

  const handlePago = async () => {
    if (!cursoSeleccionado) return;
    setPagando(true);

    try {
      const res = await fetch(`${BACKEND_URL}/pago`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id_deuda: cursoSeleccionado.id_deuda,
          monto: montoPago,
          tipoPago,
          conceptoPago,
        }),
      });

      const data = await res.json();
      if (data.success) {
        alert(data.message);

        setAlumnos((prev) =>
          prev.map((alumno) => {
            if (alumno.rut === alumnoSeleccionado?.rut) {
              return {
                ...alumno,
                cursos: alumno.cursos.map((c) =>
                  c.id_deuda === cursoSeleccionado.id_deuda
                    ? {
                        ...c,
                        deudaCurso:
                          conceptoPago === "cursos"
                            ? Math.max((c.deudaCurso ?? 0) - montoPago, 0)
                            : c.deudaCurso,
                        deudaMatricula:
                          conceptoPago === "matricula"
                            ? Math.max((c.deudaMatricula ?? 0) - montoPago, 0)
                            : c.deudaMatricula,
                      }
                    : c
                ),
              };
            }
            return alumno;
          })
        );

        cerrarModal();
      } else {
        alert(data.error || "Error al procesar el pago");
      }
    } catch (err: any) {
      alert(err.message);
    } finally {
      setPagando(false);
    }
  };

  if (loading)
    return <p className="text-center mt-10 text-gray-600">Cargando...</p>;
  if (error)
    return <p className="text-center mt-10 text-red-500 font-semibold">{error}</p>;

  return (
    <>
      <NavbarPag />
      <div className="min-h-screen py-10 px-4">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-blue-900 mb-6">
            Panel de Finanzas - Administrador
          </h2>

          <input
            type="text"
            placeholder="Buscar por nombre, RUT o curso"
            value={filtro}
            onChange={(e) => setFiltro(e.target.value)}
            className="w-full px-4 py-2 mb-8 border rounded-lg focus:outline-none focus:ring-2 focus:ring-fuchsia-600 border-gray-300"
          />

          <div className="space-y-8">
            {alumnosFiltrados.map((alumno) => (
              <div key={alumno.rut} className="space-y-4">
                <div className="bg-white p-6 rounded-2xl shadow-lg border border-gray-200 hover:shadow-xl transition">
                  <p className="text-2xl font-semibold text-gray-800">
                    {alumno.nombre_completo}
                  </p>
                  <p className="text-gray-500 text-sm">RUT: {alumno.rut}</p>
                  <p className="text-gray-500 text-sm">Correo: {alumno.correo}</p>
                </div>

                <div className="space-y-3 ml-6">
                  {alumno.cursos.map((curso) => (
                    <div
                      key={curso.id_deuda}
                      className="flex justify-between items-center bg-white p-4 rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition"
                    >
                      <div className="space-y-1">
                        <p className="font-medium text-gray-800">{curso.nombre_curso}</p>
                        <p className="text-sm text-gray-700 font-semibold">
                          Deuda curso: ${(curso.deudaCurso ?? 0).toLocaleString()}
                        </p>
                        {(curso.deudaMatricula ?? 0) > 0 && (
                          <p className="text-sm text-gray-600 font-semibold">
                            Matrícula: ${(curso.deudaMatricula ?? 0).toLocaleString()}
                          </p>
                        )}
                        <p className="text-sm font-medium text-gray-800">Estado: Pendiente</p>
                      </div>
                      <button
                        className="px-4 py-2 text-white font-semibold bg-fuchsia-600 rounded-lg shadow-md hover:bg-fuchsia-700 transition"
                        onClick={() => abrirModal(alumno, curso)}
                      >
                        Pagar
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ))}

            {alumnosFiltrados.length === 0 && (
              <p className="text-center text-gray-500 text-lg">
                No hay alumnos que coincidan con la búsqueda.
              </p>
            )}
          </div>
        </div>
      </div>

      {modalAbierto && cursoSeleccionado && alumnoSeleccionado && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/50" onClick={cerrarModal}></div>

          <div className="relative bg-white rounded-xl shadow-lg w-full max-w-md p-6 z-10">
            <div className="flex justify-between items-center mb-4">
              <h5 className="text-xl font-semibold">Pagar deuda</h5>
              <button
                className="text-gray-500 hover:text-gray-700"
                onClick={cerrarModal}
                disabled={pagando}
              >
                ✕
              </button>
            </div>

            <p className="mb-2">
              Alumno: <strong>{alumnoSeleccionado.nombre_completo}</strong>
            </p>
            <p className="mb-4">
              Deuda total del curso: ${(cursoSeleccionado.deudaCurso ?? 0).toLocaleString()}
            </p>
            {(cursoSeleccionado.deudaMatricula ?? 0) > 0 && (
              <p className="mb-4">
                Matrícula pendiente: ${(cursoSeleccionado.deudaMatricula ?? 0).toLocaleString()}
              </p>
            )}

            <div className="mb-4">
              <label className="block mb-1 text-gray-700">Tipo de pago</label>
              <select
                value={tipoPago}
                onChange={(e) => setTipoPago(e.target.value as "total" | "abono")}
                className="w-full border rounded-xl px-3 py-2"
                disabled={pagando}
              >
                <option value="total">Total</option>
                <option value="abono">Abono</option>
              </select>
            </div>

            {tipoPago === "abono" && (
              <div className="mb-4">
                <label className="block mb-1 text-gray-700">Concepto de pago</label>
                <select
                  value={conceptoPago}
                  onChange={(e) => setConceptoPago(e.target.value as "matricula" | "cursos")}
                  className="w-full border rounded-xl px-3 py-2 mb-2"
                  disabled={pagando}
                >
                  <option value="matricula">Matrícula</option>
                  <option value="cursos">Cursos</option>
                </select>

                <label className="block mb-1 text-gray-700">Monto a pagar</label>
                <input
                  type="number"
                  value={montoPago}
                  onChange={(e) => setMontoPago(Number(e.target.value))}
                  min={1}
                  className="w-full border rounded-xl px-3 py-2"
                  disabled={pagando}
                />
              </div>
            )}

            {tipoPago === "total" && (
              <p className="mb-4">
                <strong>Concepto de pago:</strong> matrícula + curso
              </p>
            )}

            <div className="flex justify-end gap-3">
              <button
                className="px-4 py-2 rounded-xl bg-gray-300 hover:bg-gray-400 disabled:opacity-50"
                onClick={cerrarModal}
                disabled={pagando}
              >
                Cancelar
              </button>
              <button
                className="px-4 py-2 rounded-xl bg-green-600 text-white hover:bg-green-700 flex items-center justify-center disabled:opacity-50"
                onClick={handlePago}
                disabled={pagando}
              >
                {pagando && <Loader2 className="animate-spin mr-2" size={18} />}
                {pagando ? "Procesando..." : "Confirmar pago"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
