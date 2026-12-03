import { useEffect, useState } from 'react';
import { pedir } from '../api.js';
import { useAuth } from '../AuthContext.jsx';

export default function Usuarios() {
  const { usuario } = useAuth();
  const [lista, setLista] = useState([]);
  const [mensaje, setMensaje] = useState({ texto: '', ok: false });

  async function cargar() {
    try {
      setLista(await pedir('/api/usuarios'));
    } catch (error) {
      setMensaje({ texto: error.message, ok: false });
    }
  }

  useEffect(() => { cargar(); }, []);

  async function cambiarRol(id, rol) {
    try {
      await pedir(`/api/usuarios/${id}/rol`, { method: 'PUT', body: JSON.stringify({ rol }) });
      setMensaje({ texto: 'Rol actualizado', ok: true });
      cargar();
    } catch (error) {
      setMensaje({ texto: error.message, ok: false });
    }
  }

  return (
    <section>
      <h1>Usuarios</h1>
      <p className="subtitulo">Solo el administrador puede ver esta página y cambiar roles.</p>
      {mensaje.texto && <p className={mensaje.ok ? 'aviso ok' : 'aviso error'}>{mensaje.texto}</p>}

      <div className="tarjeta">
        <table>
          <thead><tr><th>Nombre</th><th>Correo</th><th>Rol</th></tr></thead>
          <tbody>
            {lista.map((u) => (
              <tr key={u._id}>
                <td data-titulo="Nombre">{u.nombre}</td>
                <td data-titulo="Correo">{u.correo}</td>
                <td data-titulo="Rol">
                  <select value={u.rol} disabled={u._id === usuario.id} onChange={(e) => cambiarRol(u._id, e.target.value)}>
                    <option value="medico">Médico</option>
                    <option value="admin">Administrador</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
