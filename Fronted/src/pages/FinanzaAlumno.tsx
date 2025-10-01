import { useState, useEffect } from "react";
import NavbarPag from "../components/NavbarPag";
import { useAdmin } from "../context/AdminContext";
import { format, parseISO } from "date-fns";
import { Loader2 } from "lucide-react";

// URL de tu backend en Render
const API_URL = "https://backend-postgresql-mptb.onrender.com";

interface Transaccion {
  fecha: string; 
  tipo: string;
  descripcion: string;
  monto: number;
  id_deuda?: number;
}

const FinanzasAlumno = () => {
  const { rut } = useAdmin();
  const [filtro, setFiltro] = useState({ desde: "", hasta: "" });
  const [transacciones, setTransacciones] = useState<Transaccion[]>([]);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [montoPago, setMontoPago] = useState<number>(0);
  const [tipoPago, setTipoPago] = useState<"total" | "abono">("total");
  const [conceptoPago, setConceptoPago] = useState<"matricula" | "cursos" | "matricula + curso">(
    "matricula + curso"
  );
  const [pagosSesion, setPagosSesion] = useState(0);

  const [pagando, setPagando] = useState(false);

  const cargarTransacciones = async () => {
    if (!rut) return;
    setCargando(true);
    setError(null);
    try {
      let url = `${API_URL}/deuda/alumno/${rut}`;
      const params = new URLSearchParams();
      if (filtro.desde) params.append("desde", filtro.desde);
      if (filtro.hasta) params.append("hasta", filtro.hasta);
      if (params.toString()) url += `?${params.toString()}`;
      
      const res = await fetch(url);
      if (!res.ok) throw new Error("Error al obtener las transacciones");
      const data = await res.json();
      if (data.success) {
        setTransacciones(data.transacciones);
      } else {
        setError("No se encontraron transacciones");
        setTransacciones([]);
      }
    } catch (err: any) {
      setError(err.message || "Error desconocido");
      setTransacciones([]);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarTransacciones();
  }, [rut]);

  const ingresos = transacciones
    .filter((t) => t.monto > 0)
    .reduce((acc, t) => acc + t.monto, 0);

  const gastos = transacciones
    .filter((t) => t.monto < 0)
    .reduce((acc, t) => acc + t.monto, 0);

  const handlePago = async () => {
    if (montoPago <= 0) return alert("Ingrese un monto válido");
    if (!transacciones.length) return alert("No hay deudas registradas");

    try {
      setPagando(true);

      const id_deuda = (transacciones.find((t) => t.monto > 0) as any)?.id_deuda;
      if (!id_deuda) {
        setPagando(false);
        return alert("No se encontró deuda para pagar");
      }

      const res = await fetch(`${API_URL}/pago`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id_deuda,
          monto: montoPago,
          tipoPago,
          conceptoPago,
        }),
      });

      const data = await res.json();
      if (!data.success) throw new Error(data.error || "Error registrando pago");

      const nuevaTransaccion: Transaccion = {
        fecha: new Date().toISOString(),
        tipo: "pago",
        descripcion:
          tipoPago === "total"
            ? `Pago total (${conceptoPago})`
            : `Abono (${conceptoPago})`,
        monto: -montoPago,
        id_deuda,
      };

      setTransacciones((prev) => [nuevaTransaccion, ...prev]);
      setPagosSesion((prev) => prev + montoPago);
      setMontoPago(0);
    } catch (err: any) {
      alert(err.message || "Error al registrar pago");
    } finally {
      setPagando(false);
    }
  };

  return (
    <>
      <NavbarPag />
      <div className="max-w-6xl mx-auto p-6">
        <h1 className="text-3xl font-bold mb-6 text-gray-800">
          Panel de Finanzas
        </h1>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div className="bg-blue-100 p-6 rounded-xl shadow flex flex-col items-center">
            <h3 className="text-lg font-semibold mb-2">Deuda</h3>
            <p className="text-2xl font-bold text-blue-700">
              ${Math.abs(ingresos - pagosSesion).toLocaleString()}
            </p>
          </div>
          <div className="bg-red-100 p-6 rounded-xl shadow flex flex-col items-center">
            <h3 className="text-lg font-semibold mb-2">Gastos</h3>
            <p className="text-2xl font-bold text-red-600">
              ${Math.abs(gastos).toLocaleString()}
            </p>
          </div>
        </div>

        <div className="flex flex-col md:flex-row md:items-end justify-between mb-6 gap-4">
          <div className="flex flex-col md:flex-row items-center gap-3">
            <div className="flex flex-col">
              <label htmlFor="desde" className="text-gray-700 mb-1">
                Desde:
              </label>
              <input
                type="date"
                id="desde"
                value={filtro.desde}
                onChange={(e) => setFiltro({ ...filtro, desde: e.target.value })}
                className="border rounded-xl px-3 py-2"
              />
            </div>
            <div className="flex flex-col">
              <label htmlFor="hasta" className="text-gray-700 mb-1">
                Hasta:
              </label>
              <input
                type="date"
                id="hasta"
                value={filtro.hasta}
                onChange={(e) => setFiltro({ ...filtro, hasta: e.target.value })}
                className="border rounded-xl px-3 py-2"
              />
            </div>
            <button
              onClick={cargarTransacciones}
              disabled={cargando}
              className="bg-blue-600 text-white px-4 py-2 rounded-xl hover:bg-blue-700 disabled:opacity-50"
            >
              {cargando ? "Cargando..." : "Filtrar"}
            </button>
          </div>
          <button
            className="bg-green-600 text-white px-5 py-2 rounded-xl hover:bg-green-700"
            onClick={() => setMontoPago(ingresos - pagosSesion)}
          >
            Pagar deuda
          </button>
        </div>

        {error && <p className="text-red-600 mb-4">{error}</p>}

        <div className="overflow-x-auto bg-white shadow rounded-xl">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Fecha
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Tipo
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Descripción
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                  Monto
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {transacciones.length === 0 && !cargando ? (
                <tr>
                  <td colSpan={4} className="px-6 py-4 text-center text-gray-500">
                    No hay transacciones para mostrar
                  </td>
                </tr>
              ) : (
                transacciones.map((t, i) => (
                  <tr key={i}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {t.fecha ? format(parseISO(t.fecha), "dd-MM-yyyy") : "-"}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">{t.tipo}</td>
                    <td className="px-6 py-4 whitespace-nowrap">{t.descripcion}</td>
                    <td
                      className={`px-6 py-4 whitespace-nowrap text-right font-semibold ${
                        t.monto < 0 ? "text-green-600" : "text-red-600"
                      }`}
                    >
                      {t.monto < 0 ? "-" : ""}${Math.abs(t.monto).toLocaleString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Modal de pago */}
        {montoPago > 0 && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
            <div className="bg-white rounded-xl shadow-lg w-full max-w-md p-6">
              <div className="flex justify-between items-center mb-4">
                <h5 className="text-xl font-semibold">Pagar deuda</h5>
                <button
                  className="text-gray-500 hover:text-gray-700 disabled:opacity-50"
                  onClick={() => setMontoPago(0)}
                  disabled={pagando}
                >
                  ✕
                </button>
              </div>

              <p className="mb-2">
                Alumno: <strong>{rut}</strong>
              </p>
              <p className="mb-4">
                Deuda total: ${Math.abs(ingresos - pagosSesion).toLocaleString()}
              </p>

              <div className="mb-4">
                <label htmlFor="tipoPago" className="block mb-1 text-gray-700">
                  Tipo de pago
                </label>
                <select
                  id="tipoPago"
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
                  <label htmlFor="conceptoPago" className="block mb-1 text-gray-700">
                    Concepto de pago
                  </label>
                  <select
                    id="conceptoPago"
                    value={conceptoPago}
                    onChange={(e) =>
                      setConceptoPago(e.target.value as "matricula" | "cursos")
                    }
                    className="w-full border rounded-xl px-3 py-2 mb-2"
                    disabled={pagando}
                  >
                    <option value="matricula">Matrícula</option>
                    <option value="cursos">Cursos</option>
                  </select>

                  <label htmlFor="montoAbono" className="block mb-1 text-gray-700">
                    Monto abono
                  </label>
                  <input
                    type="number"
                    id="montoAbono"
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
                  <strong>Concepto de pago:</strong> matrícula + cursos
                </p>
              )}

              <div className="flex justify-end gap-3">
                <button
                  className="px-4 py-2 rounded-xl bg-gray-300 hover:bg-gray-400 disabled:opacity-50"
                  onClick={() => setMontoPago(0)}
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
      </div>
    </>
  );
};

export default FinanzasAlumno;
