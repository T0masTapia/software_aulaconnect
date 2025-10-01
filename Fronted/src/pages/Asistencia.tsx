import { useEffect, useState } from 'react';
import '../style/Asistencia.css';
import NavbarPag from '../components/NavbarPag';

// URL pública del backend en Render
const API_URL = 'https://backend-postgresql-mptb.onrender.com';

// Interfaces para tipar los datos
interface Alumno {
  id: string; // estás usando rut como id
  nombre: string;
  asistencia?: 'Presente' | 'Ausente' | 'Justificado' | '';
}

interface Curso {
  id_curso: number;
  nombre_curso: string;
}

export default function Asistencia() {
  const [cursos, setCursos] = useState<Curso[]>([]);
  const [cursoSeleccionado, setCursoSeleccionado] = useState<string>('');
  const [fechaSeleccionada, setFechaSeleccionada] = useState<string>('');
  const [alumnos, setAlumnos] = useState<Alumno[]>([]);

  const hoy = new Date().toISOString().split('T')[0]; // YYYY-MM-DD

  // Cargar cursos desde el backend
  useEffect(() => {
    fetch(`${API_URL}/cursos`)
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setCursos(data.cursos);
        } else {
          console.error('Error al obtener cursos:', data.error);
        }
      })
      .catch((err) => console.error('Error al conectar con el servidor:', err));
  }, []);

  const handleCursoChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const cursoId = e.target.value;
    setCursoSeleccionado(cursoId);

    if (!cursoId) {
      setAlumnos([]);
      return;
    }

    fetch(`${API_URL}/cursos/${cursoId}/alumnos`)
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          const alumnosConAsistencia: Alumno[] = data.alumnos.map((a: any) => ({
            id: a.rut,
            nombre: a.nombre_completo,
            asistencia: '',
          }));
          setAlumnos(alumnosConAsistencia);
        } else {
          console.error('Error al obtener alumnos:', data.error);
          setAlumnos([]);
        }
      })
      .catch(err => {
        console.error('Error de conexión al obtener alumnos:', err);
        setAlumnos([]);
      });
  };

  const actualizarAsistencia = (id: string, estado: 'Presente' | 'Ausente' | 'Justificado') => {
    setAlumnos(alumnos.map(alumno => alumno.id === id ? { ...alumno, asistencia: estado } : alumno));
  };

  const enviarAsistencia = () => {
    if (!cursoSeleccionado || !fechaSeleccionada) {
      alert('⚠️ Por favor selecciona curso y fecha.');
      return;
    }

    if (fechaSeleccionada !== hoy) {
      alert('⚠️ Solo puedes marcar asistencia para la fecha de hoy.');
      return;
    }

    const payload = {
      id_curso: cursoSeleccionado,
      fecha: fechaSeleccionada,
      asistencias: alumnos.map(({ id, asistencia }) => ({
        rut_alumno: id,
        estado: asistencia || 'S',
      })),
    };

    fetch(`${API_URL}/asistencia/guardar-asistencia`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          alert('✅ Asistencia guardada correctamente');
        } else {
          alert('❌ Error al guardar la asistencia: ' + (data.error || 'Error desconocido'));
        }
      })
      .catch(err => {
        alert('❌ Error de conexión al guardar la asistencia: ' + err.message);
      });
  };

  return (
    <>
      <NavbarPag />
      <div className="asistencia-container">
        <h2 className="titulo">📋 Registro de Asistencia</h2>

        <div className="filtros">
          <div className="filtro-item">
            <label>Curso:</label>
            <select value={cursoSeleccionado} onChange={handleCursoChange}>
              <option value="">Selecciona un curso</option>
              {cursos.map(curso => (
                <option key={curso.id_curso} value={curso.id_curso}>
                  {curso.nombre_curso}
                </option>
              ))}
            </select>
          </div>

          <div className="filtro-item">
            <label>Fecha:</label>
            <input
              type="date"
              value={fechaSeleccionada}
              max={hoy}
              min={hoy}
              onChange={(e) => setFechaSeleccionada(e.target.value)}
            />
          </div>
        </div>

        {alumnos.length > 0 && (
          <>
            <table className="asistencia-tabla">
              <thead>
                <tr>
                  <th>Alumno</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {alumnos.map(alumno => (
                  <tr key={alumno.id}>
                    <td>{alumno.nombre}</td>
                    <td>
                      <span
                        className={
                          alumno.asistencia === 'Presente'
                            ? 'estado presente'
                            : alumno.asistencia === 'Ausente'
                            ? 'estado ausente'
                            : alumno.asistencia === 'Justificado'
                            ? 'estado justificado'
                            : 'estado sin-marcar'
                        }
                      >
                        {alumno.asistencia || 'Sin marcar'}
                      </span>
                    </td>
                    <td>
                      <div className="botones-estado">
                        <button className="btn presente" onClick={() => actualizarAsistencia(alumno.id, 'Presente')}>Presente</button>
                        <button className="btn ausente" onClick={() => actualizarAsistencia(alumno.id, 'Ausente')}>Ausente</button>
                        <button className="btn justificado" onClick={() => actualizarAsistencia(alumno.id, 'Justificado')}>Justificado</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <button className="btn-guardar" onClick={enviarAsistencia} disabled={!cursoSeleccionado}>
              💾 Guardar Asistencia
            </button>

            <button
              className="btn-descargar"
              onClick={() => {
                if (!cursoSeleccionado || !fechaSeleccionada) {
                  alert('⚠️ Debes seleccionar curso y fecha.');
                  return;
                }
                const url = `${API_URL}/asistencia/descargar/${cursoSeleccionado}/${fechaSeleccionada}`;
                window.open(url, '_blank');
              }}
            >
              📥 Descargar Excel
            </button>
          </>
        )}
      </div>
    </>
  );
}
