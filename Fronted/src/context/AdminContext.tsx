import React, { createContext, useContext, useState } from "react";

const API_URL = "https://backend-postgresql-mptb.onrender.com";


interface AdminContextType {
  idUsuario: string | null;
  tipoUsuario: string | null;
  nombreUsuario: string | null;
  rut: string | null;
  lastLogin: string | null;
  login: (
    email: string,
    password: string
  ) => Promise<{ success: boolean; message?: string }>;
  logout: () => void;
}

const AdminContext = createContext<AdminContextType | null>(null);

export function AdminProvider({ children }: { children: React.ReactNode }) {
  const [idUsuario, setIdUsuario] = useState<string | null>(() =>
    localStorage.getItem("idUsuario")
  );
  const [tipoUsuario, setTipoUsuario] = useState<string | null>(() =>
    localStorage.getItem("tipoUsuario")
  );
  const [nombreUsuario, setNombreUsuario] = useState<string | null>(() =>
    localStorage.getItem("nombreUsuario")
  );
  const [rut, setRut] = useState<string | null>(() =>
    localStorage.getItem("rut")
  );
  const [lastLogin, setLastLogin] = useState<string | null>(() =>
    localStorage.getItem("lastLogin")
  );

  const login = async (
    email: string,
    password: string
  ): Promise<{ success: boolean; message?: string }> => {
    try {
      const res = await fetch(`${API_URL}/usuarios/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ correo: email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        return { success: false, message: data.message || "Acceso denegado" };
      }

      if (data.success && data.tipo_usuario) {
        setIdUsuario(data.id_usuario);
        setTipoUsuario(data.tipo_usuario);
        setNombreUsuario(data.nombre || null);
        setRut(data.rut || null);
        setLastLogin(data.last_login || null);

        localStorage.setItem("idUsuario", data.id_usuario);
        localStorage.setItem("tipoUsuario", data.tipo_usuario);
        localStorage.setItem("nombreUsuario", data.nombre || "");
        localStorage.setItem("rut", data.rut || "");
        localStorage.setItem("lastLogin", data.last_login || "");

        return { success: true };
      }

      return { success: false, message: "Credenciales incorrectas" };
    } catch (error) {
      console.error("Error de login:", error);
      return { success: false, message: "Error en el servidor" };
    }
  };

  const logout = () => {
    setIdUsuario(null);
    setTipoUsuario(null);
    setNombreUsuario(null);
    setRut(null);
    setLastLogin(null);

    localStorage.removeItem("idUsuario");
    localStorage.removeItem("tipoUsuario");
    localStorage.removeItem("nombreUsuario");
    localStorage.removeItem("rut");
    localStorage.removeItem("lastLogin");
  };

  return (
    <AdminContext.Provider
      value={{
        idUsuario,
        tipoUsuario,
        nombreUsuario,
        rut,
        lastLogin,
        login,
        logout,
      }}
    >
      {children}
    </AdminContext.Provider>
  );
}

export function useAdmin() {
  const context = useContext(AdminContext);
  if (!context) throw new Error("useAdmin debe usarse dentro de AdminProvider");
  return context;
}
