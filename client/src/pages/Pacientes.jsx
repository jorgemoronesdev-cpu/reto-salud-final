import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { pedir } from '../api.js';
import { useAuth } from '../AuthContext.jsx';

export default function Pacientes() {
  const { usuario, limpiarSesion } = useAuth();
  const navegar = useNavigate();
  const [lista, setLista] = useState([]);
  const [pagina, setPagina] = useState(1);
  const [totalPaginas, setTotalPaginas] = useState(1);
  const [total, setTotal] = useState(0);
  const [texto, setTexto] = useState('');
  const [buscar, setBuscar] = useState('');
  const [mensaje, setMensaje] = useState({ texto: '', ok: false });
  const [cargando, setCargando] = useState(true);

  async function cargar() {
    setCargando(true);
    try {
      const datos = await pedir(`/api/pacientes?pagina=${pagina}&limite=5&buscar=${encodeURIComponent(buscar)}`);
      setLista(datos.datos);
      setTotalPaginas(datos.totalPaginas);
      setTotal(datos.total);
    } catch (error) {
      if (error.status === 401) {
        limpiarSesion();
        navegar('/login');
        return;
      }
      setMensaje({ texto: error.message, ok: false });
    }
    setCargando(false);
  }

  useEffect(() => { cargar(); }, [pagina, buscar]);

  function filtrar(e) {
    e.preventDefault();
    setPagina(1);
    setBuscar(texto);
  }

  async function eliminar(p) {
    if (!window.confirm(`¿Eliminar el expediente de ${p.nombre}?`)) return;
    try {
      await pedir('/api/pacientes/' + p._id, { method: 'DELETE' });
      setMensaje({ texto: 'Paciente eliminado', ok: true });
      if (lista.length === 1 && pagina > 1) setPagina(pagina - 1);
      else cargar();
    } catch (error) {
      setMensaje({ texto: error.message, ok: false });
    }
  }

  const esAdmin = usuario.rol === 'admin';

  return (
    <section>
      <div className="encabezado">
        <h1>Pacientes</h1>
        <Link className="boton" to="/pacientes/nuevo">+ Nuevo paciente</Link>
      </div>

      <form className="filtro" onSubmit={filtrar}>
        <input placeholder="Buscar por nombre o diagnóstico" value={texto} onChange={(e) => setTexto(e.target.value)} />
        <button type="submit">Buscar</button>
        {buscar && <button type="button" className="secundario" onClick={() => { setTexto(''); setBuscar(''); setPagina(1); }}>Limpiar</button>}
      </form>

      {mensaje.texto && <p className={mensaje.ok ? 'aviso ok' : 'aviso error'}>{mensaje.texto}</p>}

      <div className="tarjeta">
        {cargando ? <p className="vacio">Cargando...</p> : lista.length === 0 ? (
          <p className="vacio">No hay pacientes para mostrar.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Nombre</th><th>Edad</th><th>Diagnóstico</th><th>Medicamento</th>
                {esAdmin && <th>Médico</th>}
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {lista.map((p) => (
                <tr key={p._id}>
                  <td data-titulo="Nombre">{p.nombre}</td>
                  <td data-titulo="Edad">{p.edad}</td>
                  <td data-titulo="Diagnóstico">{p.diagnostico}</td>
                  <td data-titulo="Medicamento">{p.medicamento || '-'}</td>
                  {esAdmin && <td data-titulo="Médico">{p.creadoPor ? p.creadoPor.nombre : '-'}</td>}
                  <td data-titulo="Acciones" className="acciones">
                    <Link className="boton chico" to={'/pacientes/' + p._id}>Editar</Link>
                    {esAdmin && <button className="peligro chico" onClick={() => eliminar(p)}>Eliminar</button>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="paginacion">
        <button className="secundario" disabled={pagina <= 1} onClick={() => setPagina(pagina - 1)}>Anterior</button>
        <span>Página {pagina} de {totalPaginas} ({total} pacientes)</span>
        <button className="secundario" disabled={pagina >= totalPaginas} onClick={() => setPagina(pagina + 1)}>Siguiente</button>
      </div>
    </section>
  );
}
