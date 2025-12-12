import api from './api';

const mascotaService = {
  // Obtener todas las mascotas (público)
  getAll: async () => {
    const response = await api.get('/mascotas'); 
    // Siempre devolver el array de mascotas, no el objeto envolvente
    const data = response.data;
    return Array.isArray(data) ? data : data?.mascotas || [];
  },

  // Alias para getAll
  obtenerMascotas: async () => {
    const response = await api.get('/mascotas');
    const data = response.data;
    return Array.isArray(data) ? data : data?.mascotas || [];
  },

  // Obtener una mascota por ID (público)
  getById: async (id) => {
    // Agregar un pequeño delay para asegurar que los datos estén guardados en el servidor
    await new Promise(resolve => setTimeout(resolve, 200));
    const response = await api.get(`/mascotas/${id}`);
    return response.data;
  },

  // Crear una nueva mascota (Rescatista)
  create: async (formData) => {
    const response = await api.post('/mascotas', formData);
    return response.data;
  },

  // Actualizar una mascota (Rescatista/Admin)
  update: async (id, data) => {
    const config = {};
    if (data instanceof FormData) {
      config.headers = { 'Content-Type': 'multipart/form-data' };
    }
    const response = await api.put(`/mascotas/${id}`, data, config);
    return response.data;
  },

  // Eliminar una mascota (Admin)
  delete: async (id) => {
    const response = await api.delete(`/mascotas/${id}`);
    return response.data;
  },
  
  // Obtener mascotas del rescatista autenticado
  getMyPets: async (userId = null) => {
    const response = await api.get('/mascotas');
    const data = response.data;
    const allPets = Array.isArray(data) ? data : data?.mascotas || [];
    
    // Si no se proporciona userId, devolver todas las mascotas
    if (!userId) return allPets;
    
    // Si se proporciona userId, filtrar por rescatistaId
    return allPets.filter((m) => {
      const rescatistaId = m.rescatistaId?._id || m.rescatistaId;
      return rescatistaId === userId;
    });
  }
  
};


export default mascotaService;