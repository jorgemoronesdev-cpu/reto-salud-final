import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './AuthContext.jsx';
import Navbar from './components/Navbar.jsx';
import Login from './pages/Login.jsx';
import Pacientes from './pages/Pacientes.jsx';
import PacienteForm from './pages/PacienteForm.jsx';
import Medicamentos from './pages/Medicamentos.jsx';
import Usuarios from './pages/Usuarios.jsx';

// Solo deja ver la página si hay sesión (y, si se pide, el rol correcto)
function Privada({ children, rol }) {
  const { usuario } = useAuth();
  if (!usuario) return <Navigate to="/login" replace />;
  if (rol && usuario.rol !== rol) return <Navigate to="/pacientes" replace />;
  return children;
}

export default function App() {
  const { usuario } = useAuth();

  return (
    <>
      <Navbar />
      <main className="contenedor">
        <Routes>
          <Route path="/" element={<Navigate to={usuario ? '/pacientes' : '/login'} replace />} />
          <Route path="/login" element={usuario ? <Navigate to="/pacientes" replace /> : <Login />} />
          <Route path="/pacientes" element={<Privada><Pacientes /></Privada>} />
          <Route path="/pacientes/nuevo" element={<Privada><PacienteForm /></Privada>} />
          <Route path="/pacientes/:id" element={<Privada><PacienteForm /></Privada>} />
          <Route path="/medicamentos" element={<Privada><Medicamentos /></Privada>} />
          <Route path="/usuarios" element={<Privada rol="admin"><Usuarios /></Privada>} />
          <Route path="*" element={<p className="vacio">La página no existe.</p>} />
        </Routes>
      </main>
    </>
  );
}
