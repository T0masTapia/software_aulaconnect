import { NavLink } from "react-router-dom";
import { useAdmin } from "../context/AdminContext";
import { Home } from "lucide-react"; 

export default function NavbarPag() {
  const { tipoUsuario } = useAdmin();

  const baseLink =
    "flex items-center justify-center text-center px-4 py-3 text-white hover:bg-fuchsia-800 hover:text-white transition-colors duration-200 !no-underline";
  const activeLink = "bg-fuchsia-700";

  // Links que van a la derecha (no Inicio)
  const rightLinks: { to: string; label: string }[] = [];

  if (tipoUsuario === "admi" || tipoUsuario === "subAdmi") {
    rightLinks.push({ to: "/crear-usuario", label: "Crear Usuario" });
    rightLinks.push({ to: "/matricula-alumno", label: "Matricular Alumno" });
    if (tipoUsuario === "admi")
      rightLinks.push({ to: "/nuevo-tipo-usuario", label: "Añadir Tipo de Usuario" });
  }

  if (tipoUsuario === "admi" || tipoUsuario === "subAdmi" || tipoUsuario === "alumno") {
    rightLinks.push({ to: "/finanzas", label: "Finanzas" });
    rightLinks.push({ to: "/becas", label: "Becas" });
  }

  if (tipoUsuario === "admi" || tipoUsuario === "subAdmi") {
    rightLinks.push({ to: "/asistencia", label: "Asistencia" });
    rightLinks.push({ to: "/cursos", label: "Cursos" });
  }

  if (tipoUsuario === "alumno") {
    rightLinks.push({ to: "/perfilA", label: "Perfil" });
  }

  return (
    <nav className="w-full bg-fuchsia-950 flex justify-between shadow-md">
      {/* Inicio a la izquierda */}
      <NavLink
        to="/"
        end
        className={({ isActive }) => `${baseLink} ${isActive ? activeLink : ""}`}
      >
        <Home className="mr-2" size={18} />
        Inicio
      </NavLink>

      {/* Otros links a la derecha */}
      <div className="flex">
        {rightLinks.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) => `${baseLink} ${isActive ? activeLink : ""}`}
          >
            {link.label}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
