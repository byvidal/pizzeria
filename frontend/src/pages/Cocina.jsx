import { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

export default function Cocina() {
  const [pedidos, setPedidos] = useState([]);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  // Función para cargar los pedidos
  const fetchPedidos = async () => {
    const token = localStorage.getItem('token');
    if (!token) return navigate('/');

    try {
      const response = await axios.get('http://localhost:3000/api/pedidos', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setPedidos(response.data);
    } catch (err) {
      if (err.response?.status === 401) handleLogout();
      setError('Error al cargar los pedidos.');
    }
  };

  // Cargamos los pedidos al entrar y configuramos un recargo automático cada 10 segundos
  useEffect(() => {
    fetchPedidos();
    const intervalo = setInterval(fetchPedidos, 10000); // Recarga automática
    return () => clearInterval(intervalo); // Limpiamos el intervalo al salir
  }, [navigate]);

  const handleLogout = () => {
    localStorage.clear();
    navigate('/');
  };

  // Función para cambiar el estado de un pedido
  const cambiarEstado = async (id, nuevoEstado) => {
    const token = localStorage.getItem('token');
    try {
      await axios.put(`http://localhost:3000/api/pedidos/${id}/estado`, 
        { estado: nuevoEstado },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      // Recargamos la lista para ver el cambio
      fetchPedidos();
    } catch (err) {
      alert('Error al actualizar el pedido');
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 p-6">
      <div className="flex justify-between items-center mb-8 bg-gray-800 p-4 rounded-lg shadow border border-gray-700">
        <h1 className="text-3xl font-bold text-white">🧑‍🍳 Tablero de Cocina</h1>
        <div className="flex gap-4">
          <button onClick={fetchPedidos} className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
            Actualizar Manual
          </button>
          <button onClick={handleLogout} className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700">
            Salir
          </button>
        </div>
      </div>

      {error && <div className="bg-red-500 text-white p-3 rounded mb-4 font-bold">{error}</div>}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {pedidos.length === 0 ? (
          <p className="text-gray-400 text-xl col-span-full text-center mt-10">No hay pedidos pendientes. ¡Buen trabajo!</p>
        ) : (
          pedidos.map((pedido) => (
            <div key={pedido.id} className="bg-white rounded-lg shadow-xl overflow-hidden border-t-8 border-yellow-400 flex flex-col">
              
              <div className="bg-gray-100 p-4 border-b flex justify-between items-center">
                <span className="font-black text-xl text-gray-800">Pedido #{pedido.id}</span>
                <span className={`px-3 py-1 rounded-full text-sm font-bold text-white ${
                  pedido.estado === 'pendiente' ? 'bg-red-500' : 'bg-yellow-500'
                }`}>
                  {pedido.estado.toUpperCase()}
                </span>
              </div>

              <div className="p-4 flex-grow">
                <p className="text-gray-600 mb-2"><strong>Fecha:</strong> {new Date(pedido.fecha_pedido).toLocaleTimeString()}</p>
                <p className="text-gray-600 mb-4"><strong>Destino:</strong> {pedido.direccion_entrega}</p>
                
                {/* En un caso real, aquí iteraríamos los detalles del pedido haciendo un JOIN en SQL.
                    Por ahora mostramos la información básica del encabezado. */}
                <div className="bg-yellow-50 border border-yellow-200 p-3 rounded">
                  <p className="font-bold text-yellow-800 text-center">Ver ticket impreso para detalles</p>
                </div>
              </div>

              <div className="p-4 bg-gray-50 border-t mt-auto">
                {pedido.estado === 'pendiente' ? (
                  <button 
                    onClick={() => cambiarEstado(pedido.id, 'En Preparación')}
                    className="w-full bg-yellow-500 text-white font-bold py-3 rounded shadow hover:bg-yellow-600 transition"
                  >
                    Comenzar Preparación
                  </button>
                ) : (
                  <button 
                    onClick={() => cambiarEstado(pedido.id, 'entregado')}
                    className="w-full bg-green-500 text-white font-bold py-3 rounded shadow hover:bg-green-600 transition"
                  >
                    ¡Pedido Terminado!
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}