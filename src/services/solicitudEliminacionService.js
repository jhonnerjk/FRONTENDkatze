import api from './api';

const solicitudEliminacionService = {
  // Crear solicitud
  crear: async (razonEliminacion, detalles) => {
    try {
      const response = await api.post('/solicitudes-eliminacion', {
        razonEliminacion,
        detalles
      });
      return response.data;
    } catch (error) {
      console.error('Error creating elimination request:', error);
      throw error;
    }
  },

  // Obtener mi solicitud
  getMiSolicitud: async () => {
    try {
      const response = await api.get('/solicitudes-eliminacion/usuario/miSolicitud');
      return response.data;
    } catch (error) {
      console.error('Error fetching my request:', error);
      throw error;
    }
  },

  // Cancelar solicitud
  cancelar: async () => {
    try {
      const response = await api.delete('/solicitudes-eliminacion/cancelar');
      return response.data;
    } catch (error) {
      console.error('Error canceling request:', error);
      throw error;
    }
  },

  // Obtener todas (admin)
  getAll: async (estado) => {
    try {
      let url = '/solicitudes-eliminacion';
      if (estado) {
        url += `?estado=${estado}`;
      }
      const response = await api.get(url);
      return response.data;
    } catch (error) {
      console.error('Error fetching requests:', error);
      throw error;
    }
  },

  // Aprobar
  aprobar: async (id, comentario) => {
    try {
      const response = await api.patch(`/solicitudes-eliminacion/${id}/aprobar`, {
        comentario
      });
      return response.data;
    } catch (error) {
      console.error('Error approving request:', error);
      throw error;
    }
  },

  // Rechazar
  rechazar: async (id, comentario) => {
    try {
      const response = await api.patch(`/solicitudes-eliminacion/${id}/rechazar`, {
        comentario
      });
      return response.data;
    } catch (error) {
      console.error('Error rejecting request:', error);
      throw error;
    }
  }
};

export default solicitudEliminacionService;
