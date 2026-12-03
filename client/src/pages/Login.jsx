import { useState } from 'react';
import { useAuth } from '../AuthContext.jsx';

export default function Login() {
  const { iniciarSesion, registrar } = useAuth();
  const [modo, setModo] = useState('login');
  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');
  const [mensaje, setMensaje] = useState({ texto: '', ok: false });

  async function enviar(e) {
    e.preventDefault();
    setMensaje({ texto: '', ok: false });
    try {
      if (modo === 'login') {
        await iniciarSesion(correo, password);
      } else {
        await registrar(nombre, correo, password);
        setModo('login');
        setPassword('');
        setMensaje({ texto: 'Cuenta creada. Ahora inicia sesión.', ok: true });
      }
    } catch (error) {
      setMensaje({ texto: error.message, ok: false });
    }
  }

  return (
    <section className="tarjeta acceso">
      <h1>{modo === 'login' ? 'Iniciar sesión' : 'Crear cuenta de médico'}</h1>
      <p className="subtitulo">Sistema de expedientes clínicos</p>
      {mensaje.texto && <p className={mensaje.ok ? 'aviso ok' : 'aviso error'}>{mensaje.texto}</p>}

      <form onSubmit={enviar}>
        {modo === 'registro' && (
          <label>Nombre
            <input value={nombre} onChange={(e) => setNombre(e.target.value)} required />
          </label>
        )}
        <label>Correo
          <input type="email" value={correo} onChange={(e) => setCorreo(e.target.value)} required />
        </label>
        <label>Contraseña
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </label>
        <button type="submit">{modo === 'login' ? 'Entrar' : 'Registrarme'}</button>
      </form>

      <p className="cambio">
        {modo === 'login' ? '¿No tienes cuenta? ' : '¿Ya tienes cuenta? '}
        <a href="#/login" onClick={(e) => { e.preventDefault(); setMensaje({ texto: '', ok: false }); setModo(modo === 'login' ? 'registro' : 'login'); }}>
          {modo === 'login' ? 'Regístrate' : 'Inicia sesión'}
        </a>
      </p>
    </section>
  );
}
