import { useState, useEffect } from "react";
import NavbarPag from "../components/NavbarPag";
import { Trash2, SquarePen, Eye, EyeClosed } from "lucide-react";

const API_URL = "https://backend-postgresql-mptb.onrender.com";

export default function CrearU() {
  const [rut, setRut] = useState("");
  const [nombre, setNombre] = useState("");
  const [fono, setFono] = useState("");
  const [direccion, setDireccion] = useState("");
  const [correo, setCorreo] = useState("");
  const [password, setPassword] = useState("");
  const [mostrarPassword, setMostrarPassword] = useState(false);
  const [alumnos, setAlumnos] = useState<any[]>([]);
  const [filtroNombre, setFiltroNombre] = useState("");
  const [errores, setErrores] = useState<{ [key: string]: string }>({});

  useEffect(() => {
    const cargarAlumnos = async () => {
      try {
        const res = await fetch(`${API_URL}/alumnos`);
        const data = await res.json();
        if (data.success && Array.isArray(data.alumnos)) {
          const alumnosFormateados = data.alumnos.map((a: any) => ({
            rut: a.rut ?? "",
            nombre: a.nombre_completo ?? "",
            fono: a.fono ?? "",
            direccion: a.direccion ?? "",
            correo: a.correo ?? "",
          }));
          setAlumnos(alumnosFormateados);
        } else {
          alert("Error al obtener alumnos del servidor");
        }
      } catch (error) {
        alert("Error de conexión con el backend");
        console.error(error);
      }
    };
    cargarAlumnos();
  }, []);

  const validar = () => {
    const nuevosErrores: { [key: string]: string } = {};
    const rutRegex = /^[0-9]+-[0-9kK]$/;

    if (!rut || rut.length < 9) {
      nuevosErrores.rut = "RUT inválido (mínimo 9 caracteres)";
    } else if (!rutRegex.test(rut)) {
      nuevosErrores.rut = "RUT debe tener formato válido (ej: 12345678-9)";
    }

    if (!nombre || nombre.trim().length < 3) {
      nuevosErrores.nombre = "Nombre debe tener al menos 3 caracteres";
    }
    if (!/^\d{8,}$/.test(fono)) {
      nuevosErrores.fono = "Contacto debe tener al menos 8 números";
    }
    if (!direccion || direccion.trim() === "") {
      nuevosErrores.direccion = "Dirección es requerida";
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(correo)) {
      nuevosErrores.correo = "Correo electrónico inválido";
    }
    if (!password || password.length < 6) {
      nuevosErrores.password = "La contraseña debe tener al menos 6 caracteres";
    }

    setErrores(nuevosErrores);
    return Object.keys(nuevosErrores).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validar()) return;

    const nuevoAlumno = {
      rut,
      nombre_completo: nombre,
      fono,
      direccion,
      correo,
      password,
    };

    try {
      const res = await fetch(`${API_URL}/alumnos/crear`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(nuevoAlumno),
      });
      const data = await res.json();

      if (data.success) {
        setAlumnos([...alumnos, { rut, nombre, fono, direccion, correo }]);
        setRut("");
        setNombre("");
        setFono("");
        setDireccion("");
        setCorreo("");
        setPassword("");
        setMostrarPassword(false);
        setErrores({});
        alert("Alumno registrado correctamente");
      } else {
        alert("Error: " + data.error);
      }
    } catch (error) {
      alert("Error de conexión con el backend");
      console.error(error);
    }
  };

  const alumnosFiltrados = alumnos.filter(
    (alumno) =>
      (alumno.nombre ?? "")
        .toLowerCase()
        .includes(filtroNombre.toLowerCase()) ||
      (alumno.rut ?? "").toLowerCase().includes(filtroNombre.toLowerCase())
  );


  return (
    <>
      <NavbarPag />
      <div className="p-6 flex flex-col md:flex-row gap-8 min-h-screen">
        {/* Formulario */}
        <div className="w-full md:w-1/3 bg-white shadow-lg rounded-xl p-6">
          <h2 className="text-xl font-bold mb-4">Ingresar Alumno</h2>
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            {/* RUT */}
            <div>
              <label className="block font-medium mb-1">RUT:</label>
              <input
                type="text"
                placeholder="12345678-9"
                value={rut}
                onChange={(e) => setRut(e.target.value)}
                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-fuchsia-600 ${
                  errores.rut ? "border-red-500" : "border-gray-300"
                }`}
              />
              {errores.rut && (
                <small className="text-red-500">{errores.rut}</small>
              )}
            </div>

            {/* Nombre */}
            <div>
              <label className="block font-medium mb-1">Nombre Completo:</label>
              <input
                type="text"
                placeholder="Ingresar Nombre Completo"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-fuchsia-600 ${
                  errores.nombre ? "border-red-500" : "border-gray-300"
                }`}
              />
              {errores.nombre && (
                <small className="text-red-500">{errores.nombre}</small>
              )}
            </div>

            {/* Fono */}
            <div>
              <label className="block font-medium mb-1">Contacto:</label>
              <input
                type="text"
                placeholder="912345678"
                value={fono}
                onChange={(e) => setFono(e.target.value)}
                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-fuchsia-600 ${
                  errores.fono ? "border-red-500" : "border-gray-300"
                }`}
              />
              {errores.fono && (
                <small className="text-red-500">{errores.fono}</small>
              )}
            </div>

            {/* Dirección */}
            <div>
              <label className="block font-medium mb-1">Región:</label>
              <input
                type="text"
                value={direccion}
                onChange={(e) => setDireccion(e.target.value)}
                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-fuchsia-600 ${
                  errores.direccion ? "border-red-500" : "border-gray-300"
                }`}
              />
              {errores.direccion && (
                <small className="text-red-500">{errores.direccion}</small>
              )}
            </div>

            {/* Correo */}
            <div>
              <label className="block font-medium mb-1">
                Correo electrónico:
              </label>
              <input
                type="email"
                placeholder="pepito123@gmail.com"
                value={correo}
                onChange={(e) => setCorreo(e.target.value)}
                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-fuchsia-600 ${
                  errores.correo ? "border-red-500" : "border-gray-300"
                }`}
              />
              {errores.correo && (
                <small className="text-red-500">{errores.correo}</small>
              )}
            </div>

            {/* Password */}
            <div>
              <label className="block font-medium mb-1">Contraseña:</label>
              <div className="relative">
                <input
                  type={mostrarPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-fuchsia-600 ${
                    errores.password ? "border-red-500" : "border-gray-300"
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setMostrarPassword(!mostrarPassword)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-1"
                  aria-label={
                    mostrarPassword
                      ? "Ocultar contraseña"
                      : "Mostrar contraseña"
                  }
                >
                  {mostrarPassword ? (
                    <Eye
                      style={{
                        color: "#4f46e5",
                        width: "20px",
                        height: "20px",
                      }}
                    />
                  ) : (
                    <EyeClosed
                      style={{
                        color: "#6b7280",
                        width: "20px",
                        height: "20px",
                      }}
                    />
                  )}
                </button>
              </div>
              {errores.password && (
                <small className="text-red-500">{errores.password}</small>
              )}
            </div>

            <button
              type="submit"
              className="w-full py-2 text-white font-semibold bg-fuchsia-600 rounded-lg shadow-md hover:bg-fuchsia-700 transition"
            >
              Matricular
            </button>
          </form>
        </div>

        {/* Tabla de alumnos */}
        <div className="w-full md:w-2/3 bg-white shadow-lg rounded-xl p-6">
          <h3 className="text-lg font-semibold mb-3">
            Alumnos Ingresados al Sistema
          </h3>

          <input
            type="text"
            placeholder="Buscar por nombre o RUT..."
            value={filtroNombre}
            onChange={(e) => setFiltroNombre(e.target.value)}
            className="w-full mb-4 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-fuchsia-600"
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
                    Contacto
                  </th>
                  <th className="px-4 py-2 text-left text-sm font-medium text-indigo-700 uppercase tracking-wider">
                    Región
                  </th>
                  <th className="px-4 py-2 text-left text-sm font-medium text-indigo-700 uppercase tracking-wider">
                    Correo
                  </th>
                  <th className="px-4 py-2 text-center text-sm font-medium text-indigo-700 uppercase tracking-wider">
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {alumnosFiltrados.map((alumno, index) => (
                  <tr
                    key={index}
                    className={
                      index % 2 === 0
                        ? "bg-white hover:bg-indigo-50"
                        : "bg-gray-50 hover:bg-indigo-50"
                    }
                  >
                    <td className="px-4 py-2 text-sm text-gray-700">
                      {alumno.rut}
                    </td>
                    <td className="px-4 py-2 text-sm text-gray-700">
                      {alumno.nombre}
                    </td>
                    <td className="px-4 py-2 text-sm text-gray-700">
                      {alumno.fono}
                    </td>
                    <td className="px-4 py-2 text-sm text-gray-700">
                      {alumno.direccion}
                    </td>
                    <td className="px-4 py-2 text-sm text-gray-700">
                      {alumno.correo}
                    </td>
                    <td className="px-4 py-2 flex justify-center gap-2">
                      {/* Botón Editar */}
                      <button
                        className="px-2 py-2 text-indigo-600 border border-indigo-600 rounded-lg hover:bg-indigo-600 hover:text-white transition"
                        onClick={async () => {
                          const nuevoNombre = prompt(
                            "Nuevo nombre:",
                            alumno.nombre
                          );
                          const nuevoFono = prompt("Nuevo fono:", alumno.fono);
                          const nuevaDireccion = prompt(
                            "Nueva dirección:",
                            alumno.direccion
                          );
                          const nuevoCorreo = prompt(
                            "Nuevo correo:",
                            alumno.correo
                          );

                          const body: any = {};
                          if (nuevoNombre && nuevoNombre !== alumno.nombre)
                            body.nombre = nuevoNombre;
                          if (nuevoFono && nuevoFono !== alumno.fono)
                            body.fono = nuevoFono;
                          if (
                            nuevaDireccion &&
                            nuevaDireccion !== alumno.direccion
                          )
                            body.direccion = nuevaDireccion;
                          if (nuevoCorreo && nuevoCorreo !== alumno.correo)
                            body.correo = nuevoCorreo;

                          if (Object.keys(body).length === 0)
                            return alert("No se hicieron cambios");

                          try {
                            const res = await fetch(
                              `http://localhost:3001/alumnos/${alumno.rut}`,
                              {
                                method: "PATCH",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify(body),
                              }
                            );
                            const data = await res.json();
                            if (data.success) {
                              alert("Alumno actualizado correctamente");
                              setAlumnos((prev) =>
                                prev.map((a) =>
                                  a.rut === alumno.rut ? { ...a, ...body } : a
                                )
                              );
                            } else {
                              alert("Error: " + data.error);
                            }
                          } catch (err) {
                            console.error(err);
                            alert("Error de conexión con el backend");
                          }
                        }}
                      >
                        <SquarePen size={16} />
                      </button>

                      {/* Botón Eliminar */}
                      <button
                        className="px-2 py-2 text-red-600 border border-red-600 rounded-lg hover:bg-red-600 hover:text-white transition"
                        onClick={async () => {
                          if (
                            !confirm("¿Seguro que deseas eliminar este alumno?")
                          )
                            return;
                          try {
                            const res = await fetch(
                              `http://localhost:3001/alumnos/${alumno.rut}`,
                              { method: "DELETE" }
                            );
                            const data = await res.json();
                            if (data.success) {
                              alert("Alumno eliminado");
                              setAlumnos((prev) =>
                                prev.filter((a) => a.rut !== alumno.rut)
                              );
                            } else {
                              alert("Error: " + data.error);
                            }
                          } catch (err) {
                            console.error(err);
                            alert("Error de conexión con el backend");
                          }
                        }}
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
