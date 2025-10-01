import type { FC } from "react";

type Beca = {
  id_beca: number;
  nombre_beca: string;
  monto_descuento: number;
  fecha_inicio: string;
  fecha_fin: string;
  criterios: string;
  image: string; // ruta desde la BD
};

type Props = {
  beca: Beca;
};

const BecaCard: FC<Props> = ({ beca }) => {
  return (
    <div className="w-full h-full flex flex-col rounded-xl overflow-hidden shadow-md bg-white">
      {/* Imagen */}
      <div className="h-48 sm:h-56 md:h-64 w-full overflow-hidden">
        <img
          src={`/miapp${beca.image}`} // <-- Aquí ajustamos la ruta
          alt={beca.nombre_beca}
          className="w-full h-full object-cover"
        />
      </div>

      {/* Texto */}
      <div className="p-4">
        <h5 className="text-lg font-semibold text-gray-800">
          {beca.nombre_beca}
        </h5>
      </div>
    </div>
  );
};

export default BecaCard;
