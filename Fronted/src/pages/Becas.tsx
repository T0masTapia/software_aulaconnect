import { useState, useEffect } from "react";
import NavbarPag from "../components/NavbarPag";
import BecaHoverCard from "../components/BecaHoverCard";
import { useAdmin } from "../context/AdminContext";
import { UploadCloud, Trash2, GripVertical } from "lucide-react";

type Beca = {
  id_beca: number;
  nombre_beca: string;
  monto_descuento: number;
  fecha_inicio: string;
  fecha_fin: string;
  criterios: string;
  image: string;
};

const API_URL = "https://backend-postgresql-mptb.onrender.com";

export default function Becas() {
  const [becas, setBecas] = useState<Beca[]>([]);
  const [modoEdicion, setModoEdicion] = useState(false);

  const [nombre, setNombre] = useState("");
  const [monto, setMonto] = useState("");
  const [fechaInicio, setFechaInicio] = useState("");
  const [fechaFin, setFechaFin] = useState("");
  const [criterios, setCriterios] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);

  const { tipoUsuario } = useAdmin();

  useEffect(() => {
    fetch(`${API_URL}/becas`)
      .then((res) => res.json())
      .then((data) => {
        if (data.success) setBecas(data.becas);
      })
      .catch((err) => console.error("Error al cargar becas:", err));
  }, []);

  const handleCrearBeca = (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append("nombre_beca", nombre);
    formData.append("monto_descuento", monto);
    formData.append("fecha_inicio", fechaInicio);
    formData.append("fecha_fin", fechaFin);
    formData.append("criterios", criterios);
    if (imageFile) formData.append("image", imageFile);

    fetch(`${API_URL}/becas`, {
      method: "POST",
      body: formData,
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setBecas([
            ...becas,
            {
              id_beca: data.id_beca,
              nombre_beca: nombre,
              monto_descuento: Number(monto),
              fecha_inicio: fechaInicio,
              fecha_fin: fechaFin,
              criterios,
              image: imageFile ? URL.createObjectURL(imageFile) : "",
            },
          ]);
          setNombre("");
          setMonto("");
          setFechaInicio("");
          setFechaFin("");
          setCriterios("");
          setImageFile(null);
        }
      })
      .catch((err) => console.error("Error al crear beca:", err));
  };

  const handleEliminarBeca = (id: number) => {
    fetch(`${API_URL}/becas/${id}`, { method: "DELETE" })
      .then((res) => res.json())
      .then((data) => {
        if (data.success) setBecas(becas.filter((b) => b.id_beca !== id));
      })
      .catch((err) => console.error("Error al eliminar beca:", err));
  };

  const toggleModoEdicion = () => setModoEdicion(!modoEdicion);

  return (
    <>
      <NavbarPag />
      <div className="min-h-screen flex flex-col">
        <div className="flex-1 max-w-6xl mx-auto py-10 px-4 w-full">
          <div className="flex justify-between items-center mb-8">
            <h1 className="text-3xl font-bold text-gray-800">
              Becas Disponibles
            </h1>
            {tipoUsuario === "admi" && (
              <button
                onClick={toggleModoEdicion}
                className={`py-2 px-4 rounded-lg text-white ${
                  modoEdicion
                    ? "bg-red-600 hover:bg-red-700"
                    : "bg-fuchsia-600 hover:bg-fuchsia-700"
                }`}
              >
                {modoEdicion ? "Salir Modo Edición" : "Entrar Modo Edición"}
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 mb-10">
            {becas.map((b, index) => (
              <div key={b.id_beca} className="relative">
                {modoEdicion && (
                  <div className="absolute top-2 right-2 flex space-x-2 z-10">
                    <button
                      onClick={() => {
                        const confirmDelete = window.confirm(
                          `¿Eliminar la beca "${b.nombre_beca}"?`
                        );
                        if (!confirmDelete) return;
                        handleEliminarBeca(b.id_beca);
                      }}
                      className="p-2 bg-red-100 rounded-full hover:bg-red-200 transition"
                    >
                      <Trash2 className="w-4 h-4 text-red-600" />
                    </button>

                    <button
                      onMouseDown={() => {}}
                      className="p-2 bg-gray-100 rounded-full cursor-move"
                    >
                      <GripVertical className="w-4 h-4 text-gray-600" />
                    </button>
                  </div>
                )}
                <BecaHoverCard
                  beca={b}
                  editable={modoEdicion}
                  setBecas={setBecas}
                  index={index}
                />
              </div>
            ))}
          </div>

          {tipoUsuario === "admi" && (
            <div className="bg-white rounded-xl shadow-lg p-8">
              <h3 className="text-2xl font-semibold mb-6 text-gray-700">
                Crear Nueva Beca
              </h3>
              <form onSubmit={handleCrearBeca} className="space-y-5">
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">
                    Nombre Beca
                  </label>
                  <input
                    type="text"
                    className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-fuchsia-600 border-gray-300"
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">
                    Monto Descuento
                  </label>
                  <input
                    type="number"
                    className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-fuchsia-600 border-gray-300"
                    value={monto}
                    onChange={(e) => setMonto(e.target.value)}
                    required
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-600 mb-1">
                      Fecha Inicio
                    </label>
                    <input
                      type="date"
                      className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-fuchsia-600 border-gray-300"
                      value={fechaInicio}
                      onChange={(e) => setFechaInicio(e.target.value)}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-600 mb-1">
                      Fecha Fin
                    </label>
                    <input
                      type="date"
                      className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-fuchsia-600 border-gray-300"
                      value={fechaFin}
                      onChange={(e) => setFechaFin(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">
                    Criterios
                  </label>
                  <textarea
                    className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-fuchsia-600 border-gray-300"
                    value={criterios}
                    onChange={(e) => setCriterios(e.target.value)}
                  />
                </div>

                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-600 mb-1">
                    Imagen
                  </label>
                  <div className="flex items-center space-x-4">
                    <label className="flex items-center px-4 py-2 border border-gray-300 rounded-lg cursor-pointer hover:bg-gray-200 transition">
                      <UploadCloud className="w-5 h-5 mr-2 text-gray-500" />
                      <span className="text-gray-700 text-sm">
                        Seleccionar archivo
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) =>
                          setImageFile(e.target.files?.[0] || null)
                        }
                      />
                    </label>

                    {imageFile && (
                      <div className="flex items-center space-x-2">
                        <span className="text-sm text-gray-600">
                          {imageFile.name}
                        </span>
                        <button
                          type="button"
                          onClick={() => setImageFile(null)}
                          className="p-2 bg-red-100 rounded-full hover:bg-red-200 transition"
                        >
                          <Trash2 className="w-4 h-4 text-red-600" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-2 text-white font-semibold bg-fuchsia-600 rounded-xl shadow-md hover:bg-fuchsia-700 transition"
                >
                  Crear Beca
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
