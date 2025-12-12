import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../components/Layout/DashboardLayout';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import api from '../services/api';
import toast from 'react-hot-toast';

export default function AdminUsuarios() {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const { darkMode } = useTheme();
  const [usuarios, setUsuarios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busqueda, setBusqueda] = useState('');
  const [filtroTipo, setFiltroTipo] = useState('Todos');
  const [usuarioSeleccionado, setUsuarioSeleccionado] = useState(null);

  useEffect(() => {
    if (!isAuthenticated || user?.tipoUsuario !== 'Administrador') {
      navigate('/login');
      return;
    }
    cargarUsuarios();
  }, [isAuthenticated, user?.tipoUsuario, navigate]);

  const cargarUsuarios = async () => {
    try {
      setLoading(true);
      const res = await api.get('/usuarios');
      setUsuarios(res.data || []);
    } catch (error) {
      console.error('Error cargando usuarios:', error);
      toast.error('Error cargando usuarios');
    } finally {
      setLoading(false);
    }
  };

  const eliminarUsuario = async (usuarioId) => {
    if (!window.confirm('¿Estás seguro de que deseas eliminar este usuario?')) return;
    
    try {
      await api.delete(`/usuarios/${usuarioId}`);
      setUsuarios(usuarios.filter(u => u._id !== usuarioId));
      setUsuarioSeleccionado(null);
      toast.success('Usuario eliminado ✅');
    } catch (error) {
      console.error('Error eliminando usuario:', error);
      toast.error('Error eliminando usuario');
    }
  };

  const cambiarTipoUsuario = async (usuarioId, nuevoTipo) => {
    try {
      await api.put(`/usuarios/${usuarioId}`, { tipoUsuario: nuevoTipo });
      setUsuarios(usuarios.map(u => 
        u._id === usuarioId ? { ...u, tipoUsuario: nuevoTipo } : u
      ));
      toast.success(`Tipo de usuario cambiado a ${nuevoTipo} ✅`);
    } catch (error) {
      console.error('Error cambiando tipo de usuario:', error);
      toast.error('Error cambiando tipo');
    }
  };

  const usuariosFiltrados = usuarios.filter(u => {
    const coincideBusqueda = u.nombre?.toLowerCase().includes(busqueda.toLowerCase()) ||
                             u.correo?.toLowerCase().includes(busqueda.toLowerCase());
    const coincideFiltro = filtroTipo === 'Todos' || u.tipoUsuario === filtroTipo;
    return coincideBusqueda && coincideFiltro;
  });

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex justify-center items-center h-96">
          <div className={`text-xl ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Cargando usuarios...</div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#ec7113] to-orange-500 rounded-2xl p-8 text-white">
          <h1 className="text-3xl font-bold mb-2">👥 Gestión de Usuarios</h1>
          <p className="text-lg opacity-90">Total: {usuarios.length} usuarios registrados</p>
        </div>

        {/* Filtros */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <input
            type="text"
            placeholder="🔍 Buscar por nombre o email..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            className={`col-span-1 md:col-span-2 px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#ec7113] ${darkMode ? 'bg-gray-800 border border-gray-700 text-white placeholder-gray-500' : 'bg-white border border-gray-300'}`}
          />
          
          <select
            value={filtroTipo}
            onChange={(e) => setFiltroTipo(e.target.value)}
            className={`px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#ec7113] ${darkMode ? 'bg-gray-800 border border-gray-700 text-white' : 'bg-white border border-gray-300'}`}
          >
            <option value="Todos">Todos los tipos</option>
            <option value="Adoptante">Adoptante</option>
            <option value="Rescatista">Rescatista</option>
            <option value="Administrador">Administrador</option>
          </select>
        </div>

        {/* Tabla de usuarios */}
        <div className={`rounded-2xl shadow-lg overflow-hidden ${darkMode ? 'bg-gray-900 border border-gray-700' : 'bg-white'}`}>
          {usuariosFiltrados.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className={`border-b ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-gray-100'}`}>
                  <tr>
                    <th className={`px-6 py-4 text-left font-bold ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Nombre</th>
                    <th className={`px-6 py-4 text-left font-bold ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Email</th>
                    <th className={`px-6 py-4 text-left font-bold ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Tipo</th>
                    <th className={`px-6 py-4 text-left font-bold ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Teléfono</th>
                    <th className={`px-6 py-4 text-center font-bold ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {usuariosFiltrados.map((u) => (
                    <tr key={u._id} className={`border-b transition ${darkMode ? 'border-gray-700 hover:bg-gray-800' : 'hover:bg-gray-50'}`}>
                      <td className="px-6 py-4">
                        <p className={`font-bold ${darkMode ? 'text-white' : 'text-[#221810]'}`}>{u.nombre}</p>
                      </td>
                      <td className={`px-6 py-4 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>{u.correo}</td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                          u.tipoUsuario === 'Administrador' ? (darkMode ? 'bg-red-950/50 text-red-300' : 'bg-red-100 text-red-700') :
                          u.tipoUsuario === 'Rescatista' ? (darkMode ? 'bg-blue-950/50 text-blue-300' : 'bg-blue-100 text-blue-700') :
                          (darkMode ? 'bg-green-950/50 text-green-300' : 'bg-green-100 text-green-700')
                        }`}>
                          {u.tipoUsuario}
                        </span>
                      </td>
                      <td className={`px-6 py-4 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>{u.telefono || '-'}</td>
                      <td className="px-6 py-4 text-center">
                        <button
                          onClick={() => setUsuarioSeleccionado(u)}
                          className={`font-bold ${darkMode ? 'text-blue-400 hover:text-blue-300' : 'text-blue-600 hover:text-blue-800'}`}
                        >
                          Ver
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className={`text-center py-12 ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>
              <p className="text-lg">No se encontraron usuarios</p>
            </div>
          )}
        </div>

        {/* Modal de detalles */}
        {usuarioSeleccionado && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={() => setUsuarioSeleccionado(null)}>
            <div 
              className={`rounded-3xl max-w-md w-full p-8 space-y-6 backdrop-blur-xl border shadow-2xl ${
                darkMode 
                  ? 'bg-gray-900/90 border-gray-700/50 shadow-black/50' 
                  : 'bg-white/90 border-white/20 shadow-gray-900/10'
              }`}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="space-y-2">
                <h2 className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-[#221810]'}`}>{usuarioSeleccionado.nombre}</h2>
                <p className={`${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{usuarioSeleccionado.correo}</p>
              </div>

              <div className="space-y-3">
                <div>
                  <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Tipo de Usuario</p>
                  <select
                    value={usuarioSeleccionado.tipoUsuario}
                    onChange={(e) => cambiarTipoUsuario(usuarioSeleccionado._id, e.target.value)}
                    className={`w-full mt-2 px-4 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#ec7113] ${darkMode ? 'bg-gray-800 border border-gray-700 text-white' : 'border border-gray-300'}`}
                  >
                    <option value="Adoptante">Adoptante</option>
                    <option value="Rescatista">Rescatista</option>
                    <option value="Administrador">Administrador</option>
                  </select>
                </div>

                <div>
                  <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Teléfono</p>
                  <p className={`font-bold ${darkMode ? 'text-white' : 'text-[#221810]'}`}>{usuarioSeleccionado.telefono || 'No registrado'}</p>
                </div>

                <div>
                  <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Dirección</p>
                  <p className={`font-bold ${darkMode ? 'text-white' : 'text-[#221810]'}`}>
                    {typeof usuarioSeleccionado.direccion === 'string' 
                      ? usuarioSeleccionado.direccion 
                      : usuarioSeleccionado.direccion?.ciudad || 'No registrada'}
                  </p>
                </div>
              </div>

              <div className="flex gap-3 pt-6">
                <button
                  onClick={() => setUsuarioSeleccionado(null)}
                  className={`flex-1 px-4 py-2 rounded-lg font-bold transition ${darkMode ? 'bg-gray-800 text-white hover:bg-gray-700' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
                >
                  Cerrar
                </button>
                <button
                  onClick={() => {
                    eliminarUsuario(usuarioSeleccionado._id);
                  }}
                  className="flex-1 px-4 py-2 bg-red-500 text-white rounded-lg font-bold hover:bg-red-600 transition"
                >
                  Eliminar
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Botón volver */}
        <button
          onClick={() => navigate('/admin/panel')}
          className={`w-full font-bold py-3 rounded-lg transition-colors ${darkMode ? 'bg-gray-800 text-white hover:bg-gray-700' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
        >
          ← Volver
        </button>
      </div>
    </DashboardLayout>
  );
}
