import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';

export default function Navbar() {
  const { usuario, cerrarSesion } = useAuth();
  const navegar = useNavigate();

  async function salir() {
    await cerrarSesion();
    navegar('/login');
  }

  return (
    <header className="barra">
      <div className="barra-interna">
        <span className="logo">+ Clínica</span>
        {usuario && (
          <>
            <nav>
              <NavLink to="/pacientes">Pacientes</NavLink>
              <NavLink to="/medicamentos">Medicamentos</NavLink>
              {usuario.rol === 'admin' && <NavLink to="/usuarios">Usuarios</NavLink>}
            </nav>
            <div className="sesion">
              <span>{usuario.nombre} <small className="etiqueta">{usuario.rol === 'admin' ? 'Administrador' : 'Médico'}</small></span>
              <button className="secundario" onClick={salir}>Cerrar sesión</button>
            </div>
          </>
        )}
      </div>
    </header>
  );
}
