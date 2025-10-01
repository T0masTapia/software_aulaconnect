import type { FC } from "react";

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
};

const BecaDetalle: FC<Props> = ({ beca }) => {
  const formatearFecha = (fecha: string) =>
    new Date(fecha).toLocaleDateString("es-CL", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });

  const handlePostular = () => {
    alert(`Postulaste a la beca: ${beca.nombre_beca}`);
  };

  return (
    <div className="w-full h-full flex flex-col justify-between">
      <div className="overflow-y-auto">
        <p className="mb-2">
          <strong className="text-gray-700">Requisitos:</strong> {beca.criterios}
        </p>
        <p className="mb-2">
          <strong className="text-gray-700">Monto:</strong> ${beca.monto_descuento.toLocaleString()}
        </p>
        <p className="mb-4">
          <strong className="text-gray-700">Vigencia:</strong> {formatearFecha(beca.fecha_inicio)} - {formatearFecha(beca.fecha_fin)}
        </p>
      </div>

      <button
        className="w-full py-2 text-white font-semibold bg-fuchsia-600 rounded-xl shadow-md hover:bg-fuchsia-700 transition"
        onClick={handlePostular}
      >
        Postular
      </button>
    </div>
  );
};

export default BecaDetalle;
