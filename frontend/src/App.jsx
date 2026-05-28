import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Login from './pages/Login';
import Pos from './pages/Pos';
import Cocina from './pages/Cocina';
import Admin from './pages/Admin';
import ProtectedRoute from './components/ProtectedRoute'; // <-- Importar el guardia

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Login />} />
        
        {/* El POS es para Cajeros y Gerentes (Admins siempre pasan por defecto) */}
        <Route path="/pos" element={
          <ProtectedRoute rolesPermitidos={['Cajero', 'Gerente']}>
            <Pos />
          </ProtectedRoute>
        } />
        
        {/* La Cocina es para Cocineros */}
        <Route path="/cocina" element={
          <ProtectedRoute rolesPermitidos={['Cocinero']}>
            <Cocina />
          </ProtectedRoute>
        } />
        
        {/* El panel Admin es para Gerentes (y Admins) */}
        <Route path="/admin" element={
          <ProtectedRoute rolesPermitidos={['Gerente']}>
            <Admin />
          </ProtectedRoute>
        } />
        
      </Routes>
    </Router>
  );
}

export default App;