import api from './api';

const solicitudCambioRolService = {
  crear: async (motivacion, detalles) => {
    const response = await api.post('/solicitudes-cambio-rol', {
      motivacion,
      detalles
    });
    return response.data;
  },

  getMiSolicitud: async () => {
    const response = await api.get('/solicitudes-cambio-rol/usuario/mi-solicitud');
    return response.data;
  },

  obtenerTodas: async (estado = null) => {
    const response = await api.get('/solicitudes-cambio-rol', {
      params: { estado }
    });
    return response.data;
  },

  aprobar: async (id, comentario) => {
    const response = await api.patch(`/solicitudes-cambio-rol/${id}/aprobar`, {
      comentario
    });
    return response.data;
  },

  rechazar: async (id, comentario) => {
    const response = await api.patch(`/solicitudes-cambio-rol/${id}/rechazar`, {
      comentario
    });
    return response.data;
  },

  cancelar: async () => {
    const response = await api.delete('/solicitudes-cambio-rol/cancelar');
    return response.data;
  }
};

export default solicitudCambioRolService;
