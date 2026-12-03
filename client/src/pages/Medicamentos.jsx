import { useState } from 'react';
import { pedir } from '../api.js';

export default function Medicamentos() {
  const [nombre, setNombre] = useState('');
  const [resultado, setResultado] = useState(null);
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  async function buscar(e) {
    e.preventDefault();
    setError('');
    setResultado(null);
    setCargando(true);
    try {
      setResultado(await pedir('/api/medicamentos/buscar?nombre=' + encodeURIComponent(nombre)));
    } catch (err) {
      setError(err.message);
    }
    setCargando(false);
  }

  return (
    <section>
      <h1>Consulta de medicamentos</h1>
      <p className="subtitulo">Información de la API pública openFDA. Escribe el nombre genérico en inglés (por ejemplo: ibuprofen, losartan, omeprazole).</p>

      <form className="filtro" onSubmit={buscar}>
        <input placeholder="Nombre genérico" value={nombre} onChange={(e) => setNombre(e.target.value)} />
        <button type="submit" disabled={cargando}>{cargando ? 'Buscando...' : 'Buscar'}</button>
      </form>

      {error && <p className="aviso error">{error}</p>}

      {resultado && (
        <div className="tarjeta resultado">
          <h2>{resultado.nombreGenerico}</h2>
          <p><strong>Marca:</strong> {resultado.marca}</p>
          <p><strong>Fabricante:</strong> {resultado.fabricante}</p>
          <p><strong>Uso:</strong> {resultado.uso || 'No disponible'}</p>
          <p><strong>Advertencias:</strong> {resultado.advertencias || 'No disponible'}</p>
          <small>Fuente: {resultado.fuente}</small>
        </div>
      )}
    </section>
  );
}
