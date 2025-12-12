import api from './api';

const usuarioService = {
  // Obtener todos los usuarios (Solo Admin)
  getAll: async () => {
    const response = await api.get('/usuarios');
    return response.data;
  },

  // Eliminar usuario (Banear)
  delete: async (id) => {
    const response = await api.delete(`/usuarios/${id}`);
    return response.data;
  }
};

export default usuarioService;