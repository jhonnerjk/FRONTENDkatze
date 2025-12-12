import api from './api';

const notificacionService = {
  obtenerNotificaciones: async () => {
    const response = await api.get('/notificaciones');
    return response.data;
  },

  contarNoLeidas: async () => {
    const response = await api.get('/notificaciones/contar/no-leidas');
    return response.data;
  },

  marcarComoLeida: async (id) => {
    const response = await api.patch(`/notificaciones/${id}/marcar-leida`);
    return response.data;
  },

  marcarTodasComoLeidas: async () => {
    const response = await api.patch('/notificaciones/marcar-todas-leidas');
    return response.data;
  },

  eliminarNotificacion: async (id) => {
    const response = await api.delete(`/notificaciones/${id}`);
    return response.data;
  }
};

export default notificacionService;
