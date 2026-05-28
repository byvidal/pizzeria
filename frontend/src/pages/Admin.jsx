import { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';

export default function Admin() {
  const [logs, setLogs] = useState([]);
  const [productos, setProductos] = useState([]);
  const [error, setError] = useState('');
  const [mensajeStock, setMensajeStock] = useState('');
  
  // Estados para el formulario de stock
  const [productoSeleccionado, setProductoSeleccionado] = useState('');
  const [cantidadStock, setCantidadStock] = useState('');
  
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      const token = localStorage.getItem('token');
      if (!token) return navigate('/');

      try {
        // Obtenemos los logs
        const resLogs = await axios.get('http://localhost:3000/api/auditoria', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setLogs(resLogs.data);

        // Obtenemos los productos para llenar el selector
        const resProd = await axios.get('http://localhost:3000/api/productos', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setProductos(resProd.data);

      } catch (err) {
        if (err.response?.status === 401 || err.response?.status === 403) {
            navigate('/pos');
        } else {
            setError('Error al cargar la información.');
        }
      }
    };

    fetchData();
  }, [navigate]);

  const handleLogout = () => {
    localStorage.clear();
    navigate('/');
  };

  const handleAgregarStock = async (e) => {
    e.preventDefault();
    setMensajeStock('');
    setError('');

    if (!productoSeleccionado || cantidadStock <= 0) return;

    try {
      const token = localStorage.getItem('token');
      await axios.post('http://localhost:3000/api/inventario/agregar', {
        id_producto: productoSeleccionado,
        cantidad_agregada: Number(cantidadStock)
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      setMensajeStock('✅ Stock agregado exitosamente');
      setProductoSeleccionado('');
      setCantidadStock('');
      
      // Ocultar mensaje después de 3 segundos
      setTimeout(() => setMensajeStock(''), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Error al agregar stock');
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6 flex flex-col gap-6">
      <div className="flex justify-between items-center bg-white p-4 rounded-lg shadow border-l-4 border-blue-600">
        <h1 className="text-3xl font-bold text-gray-800">🛡️ Panel de Administración</h1>
        <div className="flex gap-4">
          <Link to="/pos" className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition">
            Ir a Punto de Venta
          </Link>
          <button onClick={handleLogout} className="bg-gray-800 text-white px-4 py-2 rounded-md hover:bg-gray-700 transition">
            Cerrar Sesión
          </button>
        </div>
      </div>

      {error && <div className="bg-red-100 text-red-700 p-3 rounded font-bold">{error}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* SECCIÓN: Ingresar Stock */}
        <div className="bg-white rounded-lg shadow p-6 lg:col-span-1 border-t-4 border-green-500">
          <h2 className="text-xl font-bold text-gray-800 mb-4">📦 Ingresar Stock</h2>
          
          {mensajeStock && <div className="bg-green-100 text-green-700 p-2 rounded mb-4 font-bold text-sm">{mensajeStock}</div>}
          
          <form onSubmit={handleAgregarStock} className="space-y-4">
            <div>
              <label className="block text-gray-700 font-medium mb-1">Seleccionar Producto</label>
              <select 
                value={productoSeleccionado}
                onChange={(e) => setProductoSeleccionado(e.target.value)}
                className="w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                required
              >
                <option value="">-- Elige un producto --</option>
                {productos.map(prod => (
                  <option key={prod.id} value={prod.id}>{prod.nombre}</option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="block text-gray-700 font-medium mb-1">Cantidad a ingresar</label>
              <input 
                type="number" 
                min="1"
                value={cantidadStock}
                onChange={(e) => setCantidadStock(e.target.value)}
                className="w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                placeholder="Ej. 50"
                required
              />
            </div>

            <button 
              type="submit" 
              className="w-full bg-green-600 text-white font-bold py-2 px-4 rounded-md hover:bg-green-700 transition"
            >
              Confirmar Ingreso
            </button>
          </form>
        </div>

        {/* SECCIÓN: Tabla de Auditoría */}
        <div className="bg-white rounded-lg shadow overflow-hidden lg:col-span-2">
          <div className="p-4 border-b bg-gray-50 flex justify-between items-center">
            <h2 className="text-xl font-bold text-gray-700">Historial de Auditoría (Logs)</h2>
          </div>
          
          <div className="overflow-x-auto max-h-[400px]">
            <table className="w-full text-left border-collapse">
              <thead className="sticky top-0 bg-gray-800 text-white shadow">
                <tr>
                  <th className="p-3 border-b">ID</th>
                  <th className="p-3 border-b">Fecha y Hora</th>
                  <th className="p-3 border-b">Usuario BD</th>
                  <th className="p-3 border-b">Operación</th>
                  <th className="p-3 border-b">Tabla Afectada</th>
                </tr>
              </thead>
              <tbody>
                {logs.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="p-6 text-center text-gray-500 italic">No hay registros de auditoría.</td>
                  </tr>
                ) : (
                  logs.map((log) => (
                    <tr key={log.id_log} className="hover:bg-gray-50 transition border-b">
                      <td className="p-3">{log.id_log}</td>
                      <td className="p-3 text-sm">{new Date(log.fecha).toLocaleString()}</td>
                      <td className="p-3 font-semibold text-blue-600">{log.usuario_db}</td>
                      <td className="p-3">
                        <span className={`px-2 py-1 rounded text-xs font-bold text-white ${
                          log.operacion === 'INSERT' ? 'bg-green-500' :
                          log.operacion === 'UPDATE' ? 'bg-yellow-500' : 'bg-red-500'
                        }`}>
                          {log.operacion}
                        </span>
                      </td>
                      <td className="p-3 text-gray-700">{log.tabla_afectada}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
}