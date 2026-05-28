import { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

export default function Pos() {
  const [productos, setProductos] = useState([]);
  const [carrito, setCarrito] = useState([]); // Estado para guardar los productos elegidos
  const [direccion, setDireccion] = useState('Mostrador'); // Por defecto venta en local
  const [error, setError] = useState('');
  const [mensajeExito, setMensajeExito] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProductos = async () => {
      const token = localStorage.getItem('token');
      if (!token) return navigate('/');

      try {
        const response = await axios.get('http://localhost:3000/api/productos', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setProductos(response.data);
      } catch (err) {
        if (err.response?.status === 401) handleLogout();
        setError('Error al cargar el menú.');
      }
    };
    fetchProductos();
  }, [navigate]);

  const handleLogout = () => {
    localStorage.clear();
    navigate('/');
  };

  // 1. Lógica para agregar al carrito
  const agregarAlCarrito = (producto) => {
    setCarrito((prevCarrito) => {
      // Verificamos si el producto ya está en el carrito
      const existe = prevCarrito.find(item => item.id === producto.id);
      if (existe) {
        // Si existe, le sumamos 1 a la cantidad
        return prevCarrito.map(item => 
          item.id === producto.id ? { ...item, cantidad: item.cantidad + 1 } : item
        );
      }
      // Si no existe, lo agregamos con cantidad 1
      return [...prevCarrito, { ...producto, cantidad: 1 }];
    });
  };

  // Calcular el total a pagar
  const total = carrito.reduce((sum, item) => sum + (Number(item.precio) * item.cantidad), 0);

  // 2. Lógica para procesar el pedido (Enviar al Backend)
  const procesarPedido = async () => {
    if (carrito.length === 0) return alert('El carrito está vacío');
    
    setError('');
    setMensajeExito('');

    const token = localStorage.getItem('token');
    
    // Adaptamos el carrito al formato que espera nuestro backend
    const detallesPedido = carrito.map(item => ({
      id_producto: item.id,
      cantidad: item.cantidad
    }));

    const payload = {
      direccion_entrega: direccion,
      total: total,
      cliente_id: 2, // ID fijo temporal (Juan Pérez) para pruebas rápidas
      zona_id: 2,    // ID fijo temporal
      detalles: detallesPedido
    };

    try {
      await axios.post('http://localhost:3000/api/pedidos', payload, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setMensajeExito('¡Pedido registrado y descontado del inventario con éxito!');
      setCarrito([]); // Vaciamos el carrito tras la venta
      setDireccion('Mostrador');
      
      // Ocultar mensaje después de 3 segundos
      setTimeout(() => setMensajeExito(''), 3000);
      
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.error || 'Error al procesar el pedido. Verifica el inventario.');
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6 flex flex-col lg:flex-row gap-6">
      
      {/* SECCIÓN IZQUIERDA: Menú de Productos */}
      <div className="lg:w-2/3 flex flex-col gap-6">
        <div className="flex justify-between items-center bg-white p-4 rounded-lg shadow">
          <h1 className="text-3xl font-bold text-gray-800">Menú - Punto de Venta</h1>
          <button onClick={handleLogout} className="bg-gray-800 text-white px-4 py-2 rounded-md hover:bg-gray-700">
            Cerrar Sesión
          </button>
        </div>

        {error && <div className="bg-red-100 text-red-700 p-3 rounded font-bold">{error}</div>}
        {mensajeExito && <div className="bg-green-100 text-green-700 p-3 rounded font-bold">{mensajeExito}</div>}

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {productos.map((prod) => (
            <div key={prod.id} className="bg-white p-5 rounded-lg shadow hover:shadow-lg transition flex flex-col">
              <h3 className="text-xl font-bold text-gray-800 mb-1">{prod.nombre}</h3>
              <p className="text-gray-500 text-sm mb-4 flex-grow">{prod.descripcion}</p>
              <div className="flex justify-between items-center mt-auto">
                <span className="text-2xl font-black text-red-600">${prod.precio}</span>
                <button 
                  onClick={() => agregarAlCarrito(prod)}
                  className="bg-red-500 text-white font-bold px-4 py-2 rounded hover:bg-red-600 active:scale-95 transition"
                >
                  Agregar
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* SECCIÓN DERECHA: Carrito de Compras (Comanda) */}
      <div className="lg:w-1/3">
        <div className="bg-white rounded-lg shadow p-6 sticky top-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-4 border-b pb-2">Comanda Actual</h2>
          
          <div className="min-h-[200px] max-h-[350px] overflow-y-auto mb-4">
            {carrito.length === 0 ? (
              <p className="text-gray-400 text-center mt-10 italic">No hay productos seleccionados</p>
            ) : (
              <ul className="space-y-3">
                {carrito.map((item, index) => (
                  <li key={index} className="flex justify-between items-center bg-gray-50 p-2 rounded">
                    <div>
                      <p className="font-bold text-gray-800">{item.nombre}</p>
                      <p className="text-sm text-gray-500">${item.precio} x {item.cantidad}</p>
                    </div>
                    <span className="font-bold text-gray-800">
                      ${(Number(item.precio) * item.cantidad).toFixed(2)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="border-t pt-4 space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Dirección de Entrega</label>
              <input 
                type="text" 
                value={direccion}
                onChange={(e) => setDireccion(e.target.value)}
                className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
              />
            </div>
            
            <div className="flex justify-between items-center text-2xl font-black text-gray-800">
              <span>Total:</span>
              <span>${total.toFixed(2)}</span>
            </div>

            <button 
              onClick={procesarPedido}
              disabled={carrito.length === 0}
              className={`w-full font-bold py-3 px-4 rounded-md transition ${
                carrito.length === 0 
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed' 
                  : 'bg-green-600 text-white hover:bg-green-700 active:scale-95 shadow-md'
              }`}
            >
              Confirmar Pedido
            </button>
          </div>
        </div>
      </div>

    </div>
  );
}