import { Navigate } from 'react-router-dom';

export default function ProtectedRoute({ children, rolesPermitidos }) {
  const token = localStorage.getItem('token');
  const usuarioString = localStorage.getItem('usuario');

  // Si no hay token, lo mandamos al Login
  if (!token || !usuarioString) {
    return <Navigate to="/" replace />;
  }

  const usuario = JSON.parse(usuarioString);

  // Si no tiene el rol permitido Y TAMPOCO es Administrador, lo regresamos a su área
  if (!rolesPermitidos.includes(usuario.rol) && usuario.rol !== 'Administrador') {
    if (usuario.rol === 'Cocinero') return <Navigate to="/cocina" replace />;
    if (usuario.rol === 'Cajero') return <Navigate to="/pos" replace />;
    if (usuario.rol === 'Gerente') return <Navigate to="/admin" replace />;
    return <Navigate to="/" replace />;
  }

  // Si pasa las pruebas, mostramos la pantalla que solicitó
  return children;
}