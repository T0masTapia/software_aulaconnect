import { useNavigate } from "react-router-dom";
import { useAdmin } from "../context/AdminContext";
import { LogOut } from "lucide-react";

export default function Header() {
  const navigate = useNavigate();
  const { tipoUsuario, logout } = useAdmin();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <header className="w-full bg-white px-6 py-3 flex items-center justify-between sticky top-0 z-50 shadow-sm">
      {/* Izquierda */}
      <div className="flex items-center gap-3">
        <img
          src="/miapp/image/educamadrid.2.png"
          alt="Logo EduControl"
          className="h-10 w-auto"
        />
        <span className="text-xl font-semibold text-gray-800">AulaConnect</span>
      </div>

      {/* Derecha */}
      <div className="flex items-center gap-4">
        <span className="text-gray-600 hidden sm:inline">
          Sistema de Gestión Académica
        </span>

        {tipoUsuario ? (
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-red-500 to-pink-500 text-white rounded-xl shadow-md hover:from-red-600 hover:to-pink-600 transition transform hover:-translate-y-0.5"
          >
            <LogOut size={18} />
            Cerrar sesión
          </button>
        ) : (
          <button
            onClick={() => navigate("/login")}
            className="px-4 py-2 bg-blue-500 text-white rounded-xl shadow-md hover:bg-blue-600 transition"
          >
            Acceder
          </button>
        )}
      </div>
    </header>
  );
}
