import api from './api';

const solicitudService = {
  crearSolicitud: async ({ mascotaId, preguntasAdicionales }) => {
    const payload = {
      mascotaId,
      preguntasAdicionales: preguntasAdicionales || 'Sin información adicional',
    };
    const response = await api.post('/solicitudes', payload);
    return response.data;
  },

  // Solicitudes recibidas (Rescatista/Admin)
  getRecibidas: async () => {
    const response = await api.get('/solicitudes/recibidas');
    return response.data;
  },

  // Actualizar estado de solicitud
  actualizarEstado: async (id, estado) => {
    const response = await api.put(`/solicitudes/${id}`, { estadoSolicitud: estado });
    return response.data;
  },

  // Mis solicitudes (Adoptante)
  getMisSolicitudes: async () => {
    const response = await api.get('/solicitudes/mias');
    return response.data;
  },
};

export default solicitudService;
