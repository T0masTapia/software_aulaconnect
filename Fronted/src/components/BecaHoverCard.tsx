import { useState } from "react";
import { motion } from "framer-motion";
import BecaCard from "./BecaCard";
import BecaDetalle from "./BecaDetalle";
import { Trash2, GripVertical, Edit2 } from "lucide-react";

type Beca = {
  id_beca: number;
  nombre_beca: string;
  monto_descuento: number;
  fecha_inicio: string;
  fecha_fin: string;
  criterios: string;
  image: string;
};

type Props = {
  beca: Beca;
  editable?: boolean;
  setBecas?: React.Dispatch<React.SetStateAction<Beca[]>>;
  index?: number;
};

const BACKEND_URL = "https://backend-postgresql-mptb.onrender.com";


export default function BecaHoverCard({ beca, editable = false, setBecas }: Props) {
  const [hovered, setHovered] = useState(false);
  const [showForm, setShowForm] = useState(false);

  // Convertimos las fechas ISO a yyyy-MM-dd para los inputs
  const [formData, setFormData] = useState<Beca>({
    ...beca,
    fecha_inicio: beca.fecha_inicio
      ? new Date(beca.fecha_inicio).toISOString().split("T")[0]
      : "",
    fecha_fin: beca.fecha_fin
      ? new Date(beca.fecha_fin).toISOString().split("T")[0]
      : "",
  });

  const handleEliminar = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (!setBecas) return;

    const confirmDelete = window.confirm(`¿Eliminar la beca "${beca.nombre_beca}"?`);
    if (!confirmDelete) return;

    fetch(`${BACKEND_URL}/becas/${beca.id_beca}`, { method: "DELETE" })
      .then((res) => res.json())
      .then((data) => {
        if (data.success) setBecas((prev) => prev.filter((b) => b.id_beca !== beca.id_beca));
      });
  };

  const handleEditar = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const res = await fetch(`${BACKEND_URL}/becas/${beca.id_beca}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData), // ahora fecha_inicio y fecha_fin van en yyyy-MM-dd
      });
      const data = await res.json();

      if (data.success && setBecas) {
        setBecas((prev) =>
          prev.map((b) => (b.id_beca === beca.id_beca ? { ...b, ...formData } : b))
        );
        setShowForm(false);
      }
    } catch (err) {
      console.error("Error al editar beca", err);
    }
  };

  return (
    <div
      className="relative w-full h-80"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Contenido normal */}
      <motion.div
        className="absolute inset-0"
        initial={false}
        animate={{ opacity: hovered ? 0 : 1 }}
        transition={{ duration: 0.4, ease: "easeInOut" }}
      >
        <BecaCard beca={beca} />
      </motion.div>

      {/* Contenido detalle */}
      <motion.div
        className="absolute inset-0"
        initial={false}
        animate={{ opacity: hovered ? 1 : 0 }}
        transition={{ duration: 0.4, ease: "easeInOut" }}
      >
        <div className="w-full h-full bg-white rounded-xl shadow-lg p-4 relative">
          {editable && setBecas && (
            <div className="absolute top-2 right-2 flex space-x-2 z-10">
              <button
                type="button"
                onClick={handleEliminar}
                className="p-2 bg-red-100 rounded-full hover:bg-red-200 transition"
              >
                <Trash2 className="w-4 h-4 text-red-600" />
              </button>
              <button
                type="button"
                className="p-2 bg-gray-100 rounded-full cursor-move"
              >
                <GripVertical className="w-4 h-4 text-gray-600" />
              </button>
              <button
                type="button"
                onClick={() => setShowForm(true)}
                className="p-2 bg-yellow-100 rounded-full hover:bg-yellow-200 transition"
              >
                <Edit2 className="w-4 h-4 text-yellow-600" />
              </button>
            </div>
          )}
          <BecaDetalle beca={beca} />
        </div>
      </motion.div>

      {/* Modal de edición */}
      {showForm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl p-6 w-96">
            <h2 className="text-lg font-bold mb-4">Editar Beca</h2>
            <form onSubmit={handleEditar} className="space-y-3">
              <input
                type="text"
                value={formData.nombre_beca}
                onChange={(e) => setFormData({ ...formData, nombre_beca: e.target.value })}
                placeholder="Nombre de la beca"
                className="w-full border rounded p-2"
              />
              <input
                type="number"
                value={formData.monto_descuento}
                onChange={(e) =>
                  setFormData({ ...formData, monto_descuento: Number(e.target.value) })
                }
                placeholder="Monto descuento"
                className="w-full border rounded p-2"
              />
              <input
                type="date"
                value={formData.fecha_inicio}
                onChange={(e) => setFormData({ ...formData, fecha_inicio: e.target.value })}
                className="w-full border rounded p-2"
              />
              <input
                type="date"
                value={formData.fecha_fin}
                onChange={(e) => setFormData({ ...formData, fecha_fin: e.target.value })}
                className="w-full border rounded p-2"
              />
              <textarea
                value={formData.criterios}
                onChange={(e) => setFormData({ ...formData, criterios: e.target.value })}
                placeholder="Criterios"
                className="w-full border rounded p-2"
              />
              <div className="flex justify-end space-x-2 mt-4">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-yellow-500 text-white rounded hover:bg-yellow-600"
                >
                  Guardar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
