import { useState, useEffect } from "react";
import NavbarPag from "../components/NavbarPag";

const BACKEND_URL = "https://backend-postgresql-mptb.onrender.com";

export default function NuevoTipoUsuario() {
  const [correo, setCorreo] = useState("");
  const [password, setPassword] = useState("");
  const [tipoUsuario, setTipoUsuario] = useState<"admi" | "subAdmi">("subAdmi");
  const [cargando, setCargando] = useState(false);
  const [mensaje, setMensaje] = useState<string | null>(null);
  const [admiExiste, setAdmiExiste] = useState(false);

  useEffect(() => {
    const checkAdmi = async () => {
      try {
        const res = await fetch(`${BACKEND_URL}/usuarios/check-admi`);
        const data = await res.json();
        setAdmiExiste(data.admiExiste);
        if (data.admiExiste && tipoUsuario === "admi") {
          setTipoUsuario("subAdmi");
        }
      } catch (err) {
        console.error("Error al verificar admi existente:", err);
      }
    };
    checkAdmi();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!correo.trim() || !password.trim()) {
      setMensaje("Correo y contraseña son obligatorios.");
      return;
    }
    const correoRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!correoRegex.test(correo)) {
      setMensaje("Ingrese un correo válido.");
      return;
    }
    if (password.length < 6) {
      setMensaje("La contraseña debe tener al menos 6 caracteres.");
      return;
    }
    if (tipoUsuario === "admi" && admiExiste) {
      setMensaje("Ya existe un Administrador, no se puede crear otro.");
      return;
    }

    setCargando(true);
    setMensaje(null);

    try {
      const res = await fetch(`${BACKEND_URL}/usuarios/crear-usuario`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          correo: correo.trim(),
          password: password.trim(),
          tipo_usuario: tipoUsuario,
        }),
      });

      const data = await res.json();
      if (!data.success) throw new Error(data.error || "Error desconocido");

      setMensaje(`Usuario ${tipoUsuario} creado correctamente ✅`);
      setCorreo("");
      setPassword("");
      setTipoUsuario("subAdmi");
      setAdmiExiste(tipoUsuario === "admi");
    } catch (err: any) {
      setMensaje(err.message || "Error al crear el usuario");
    } finally {
      setCargando(false);
    }
  };

  return (
    <>
      <NavbarPag />
      <div className="max-w-xl mx-auto mt-8 p-6 bg-white rounded-xl shadow-lg">
        <h1 className="text-2xl font-bold text-center mb-6">
          Añadir Nuevo Usuario Administrativo
        </h1>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="correo"
              className="block mb-1 font-medium text-gray-700"
            >
              Correo
            </label>
            <input
              type="email"
              id="correo"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-fuchsia-600 focus:border-fuchsia-600"
              value={correo}
              onChange={(e) => setCorreo(e.target.value)}
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="block mb-1 font-medium text-gray-700"
            >
              Contraseña
            </label>
            <input
              type="password"
              id="password"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-fuchsia-600 focus:border-fuchsia-600"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <div>
            <label
              htmlFor="tipoUsuario"
              className="block mb-1 font-medium text-gray-700"
            >
              Tipo de Usuario
            </label>
            <select
              id="tipoUsuario"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-fuchsia-600 focus:border-fuchsia-600"
              value={tipoUsuario}
              onChange={(e) =>
                setTipoUsuario(e.target.value as "admi" | "subAdmi")
              }
            >
              <option value="admi" disabled={admiExiste}>
                Administrador (solo 1 permitido)
              </option>
              <option value="subAdmi">Sub-Administrador</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={cargando}
            className={`w-full py-2 text-white font-semibold rounded-lg shadow-md transition ${
              cargando
                ? "bg-gray-400 cursor-not-allowed"
                : "bg-fuchsia-600 hover:bg-fuchsia-700"
            }`}
          >
            {cargando ? "Creando..." : "Crear Usuario"}
          </button>
        </form>

        {mensaje && <p className="mt-4 text-center text-gray-700">{mensaje}</p>}
      </div>
    </>
  );
}
