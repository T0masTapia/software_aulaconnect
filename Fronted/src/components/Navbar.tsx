import { useState } from "react";
import { Link } from "react-router-dom";
import { useAdmin } from "../context/AdminContext";

export default function Navbar() {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const { tipoUsuario } = useAdmin();

  const baseLink =
    "flex-1 flex items-center justify-center text-center py-3 text-white hover:bg-fuchsia-900 transition-colors duration-200 !no-underline";

  return (
    <nav className="w-full bg-fuchsia-950 flex">
      {/* Dropdown Matrícula (Admin/SubAdmin) */}
      {(tipoUsuario === "admi" || tipoUsuario === "subAdmi") && (
        <div
          className="relative flex-1"
          onMouseEnter={() => setDropdownOpen(true)}
          onMouseLeave={() => setDropdownOpen(false)}
        >
          <button className="w-full py-3 bg-fuchsia-950 text-white font-medium hover:bg-fuchsia-800 transition">
            Matrícula ▼
          </button>
          {dropdownOpen && (
            <div className="absolute top-full left-0 w-full bg-fuchsia-950 shadow-lg rounded-b-lg z-50">
              <Link
                to="/crear-usuario"
                className="block px-4 text-white py-2 hover:bg-fuchsia-900 transition !no-underline"
              >
                Crear Usuario
              </Link>
              <Link
                to="/matricula-alumno"
                className="block px-4 text-white py-2 hover:bg-fuchsia-900 transition !no-underline"
              >
                Matricular Alumno
              </Link>
              {tipoUsuario === "admi" && (
                <Link
                  to="/nuevo-tipo-usuario"
                  className="block px-4 text-white py-2 hover:bg-fuchsia-900 transition !no-underline"
                >
                  Añadir Tipo de Usuario
                </Link>
              )}
            </div>
          )}
        </div>
      )}

      {/* Finanzas y Becas (Admin, SubAdmin, Alumno) */}
      {(tipoUsuario === "admi" ||
        tipoUsuario === "subAdmi" ||
        tipoUsuario === "alumno") && (
        <>
          <Link to="/finanzas" className={baseLink}>
            Finanzas
          </Link>
          <Link to="/becas" className={baseLink}>
            Becas
          </Link>
        </>
      )}

      {/* Admin/SubAdmin */}
      {(tipoUsuario === "admi" || tipoUsuario === "subAdmi") && (
        <>
          <Link to="/asistencia" className={baseLink}>
            Asistencia
          </Link>
          <Link to="/cursos" className={baseLink}>
            Cursos
          </Link>
        </>
      )}

      {/* Solo Alumno */}
      {tipoUsuario === "alumno" && (
        <Link to="/perfilA" className={baseLink}>
          Perfil
        </Link>
      )}
    </nav>
  );
}
