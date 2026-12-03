import { createContext, useContext, useState } from 'react';
import { pedir } from './api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('usuario'));
    } catch {
      return null;
    }
  });

  async function iniciarSesion(correo, password) {
    const datos = await pedir('/api/auth/login', { method: 'POST', body: JSON.stringify({ correo, password }) });
    localStorage.setItem('token', datos.token);
    localStorage.setItem('usuario', JSON.stringify(datos.usuario));
    setUsuario(datos.usuario);
  }

  async function registrar(nombre, correo, password) {
    await pedir('/api/auth/register', { method: 'POST', body: JSON.stringify({ nombre, correo, password }) });
  }

  function limpiarSesion() {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    setUsuario(null);
  }

  async function cerrarSesion() {
    try {
      await pedir('/api/auth/logout', { method: 'POST' });
    } catch {
      // si el token ya no sirve, igual se cierra la sesión en el navegador
    }
    limpiarSesion();
  }

  return (
    <AuthContext.Provider value={{ usuario, iniciarSesion, registrar, cerrarSesion, limpiarSesion }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
