import { useState, useEffect } from "react";
import { useAdmin } from "../context/AdminContext";
import {
  FcConferenceCall,
  FcReading,
  FcCurrencyExchange,
} from "react-icons/fc";

const BACKEND_URL = "https://backend-postgresql-mptb.onrender.com";

export default function Dashboards() {
  const { nombreUsuario, tipoUsuario, rut } = useAdmin();

  const [totalAlumnos, setTotalAlumnos] = useState<number | null>(null);
  const [cursosActivos, setCursosActivos] = useState<number | null>(null);
  const [deudasPendientes, setDeudasPendientes] = useState<number | null>(null);
  const [cursosAlumno, setCursosAlumno] = useState<number | null>(null);

  useEffect(() => {
    if (tipoUsuario === "admi") {
      fetch(`${BACKEND_URL}/alumnos/total`)
        .then((res) => res.json())
        .then((data) => data.success && setTotalAlumnos(data.total))
        .catch((err) => console.error(err));

      fetch(`${BACKEND_URL}/cursos/total`)
        .then((res) => res.json())
        .then((data) => data.success && setCursosActivos(data.total))
        .catch((err) => console.error(err));

      fetch(`${BACKEND_URL}/deuda/total-pendientes`)
        .then((res) => res.json())
        .then((data) => data.success && setDeudasPendientes(data.total))
        .catch((err) => console.error(err));
    } else if (tipoUsuario === "alumno") {
      fetch(`${BACKEND_URL}/alumnos/${rut}/cursos`)
        .then((res) => res.json())
        .then((data) => data.success && setCursosAlumno(data.total))
        .catch((err) => console.error(err));

      fetch(`${BACKEND_URL}/deuda/alumno/${rut}/pendientes`)
        .then((res) => res.json())
        .then((data) => data.success && setDeudasPendientes(data.total))
        .catch((err) => console.error(err));
    }
  }, [tipoUsuario, rut]);

  const renderBienvenida = () => {
    if (tipoUsuario === "admi") return "Bienvenido, Administrador";
    return `Bienvenido${nombreUsuario ? `, ${nombreUsuario}` : ""}${
      tipoUsuario ? ` (${tipoUsuario})` : ""
    }`;
  };

  const resumenData =
    tipoUsuario === "admi"
      ? [
          {
            label: "Alumnos Ingresados",
            value: totalAlumnos ?? "-",
            bg: "bg-green-100",
            icon: <FcConferenceCall size={40} />,
          },
          {
            label: "Cursos activos",
            value: cursosActivos ?? "-",
            bg: "bg-blue-100",
            icon: <FcReading size={40} />,
          },
          {
            label: "Pagos pendientes",
            value: deudasPendientes ?? "-",
            bg: "bg-red-100",
            icon: <FcCurrencyExchange size={40} />,
          },
        ]
      : [
          {
            label: "Mis Cursos",
            value: cursosAlumno ?? "-",
            bg: "bg-blue-100",
            icon: <FcReading size={40} />,
          },
          {
            label: "Mis Deudas",
            value: deudasPendientes ?? "-",
            bg: "bg-red-100",
            icon: <FcCurrencyExchange size={40} />,
          },
        ];

  return (
    <div className="max-w-4xl mx-auto mt-10 p-6 bg-gray-100 rounded-xl shadow-md font-sans">
      <h2 className="text-3xl font-bold text-center text-gray-800 mb-4">
        {renderBienvenida()}
      </h2>

      <h3 className="text-xl text-blue-600 text-center mb-6 font-semibold">
        Resumen Rápido
      </h3>

      <div className="flex flex-wrap gap-6 justify-center">
        {resumenData.map((item, index) => (
          <div
            key={index}
            className={`${item.bg} flex-1 max-w-sm min-w-[220px] rounded-xl p-6 shadow-md flex flex-col items-center text-center
                 transform transition duration-300 hover:scale-105 hover:shadow-xl`}
          >
            <div className="mb-3">{item.icon}</div>
            <div className="text-2xl font-bold mb-2">{item.value}</div>
            <div className="text-sm text-gray-700">{item.label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
