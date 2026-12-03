import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { pedir } from '../api.js';

const vacio = { nombre: '', edad: '', diagnostico: '', notas: '', medicamento: '' };

export default function PacienteForm() {
  const { id } = useParams();
  const navegar = useNavigate();
  const [paciente, setPaciente] = useState(vacio);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    pedir('/api/pacientes/' + id)
      .then((p) => setPaciente({ nombre: p.nombre, edad: p.edad, diagnostico: p.diagnostico, notas: p.notas || '', medicamento: p.medicamento || '' }))
      .catch((e) => setError(e.message));
  }, [id]);

  function cambiar(e) {
    setPaciente({ ...paciente, [e.target.name]: e.target.value });
  }

  async function guardar(e) {
    e.preventDefault();
    setError('');
    try {
      await pedir(id ? '/api/pacientes/' + id : '/api/pacientes', {
        method: id ? 'PUT' : 'POST',
        body: JSON.stringify({ ...paciente, edad: paciente.edad === '' ? '' : Number(paciente.edad) })
      });
      navegar('/pacientes');
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section className="tarjeta formulario">
      <h1>{id ? 'Editar paciente' : 'Nuevo paciente'}</h1>
      {error && <p className="aviso error">{error}</p>}

      <form onSubmit={guardar}>
        <label>Nombre
          <input name="nombre" value={paciente.nombre} onChange={cambiar} />
        </label>
        <label>Edad
          <input name="edad" type="number" value={paciente.edad} onChange={cambiar} />
        </label>
        <label>Diagnóstico
          <input name="diagnostico" value={paciente.diagnostico} onChange={cambiar} />
        </label>
        <label>Medicamento (nombre genérico)
          <input name="medicamento" value={paciente.medicamento} onChange={cambiar} placeholder="ej. ibuprofen" />
          <small>¿Dudas? Búscalo en <Link to="/medicamentos">Medicamentos</Link>.</small>
        </label>
        <label>Notas
          <textarea name="notas" rows="4" value={paciente.notas} onChange={cambiar} />
        </label>
        <div className="botones">
          <button type="submit">Guardar</button>
          <Link className="boton secundario" to="/pacientes">Cancelar</Link>
        </div>
      </form>
    </section>
  );
}
