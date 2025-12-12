import api from './api';

const uploadService = {
  // Subir imagen única
  uploadImage: async (file) => {
    const formData = new FormData();
    formData.append('image', file);
    
    const response = await api.post('/uploads/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    return response.data;
  },

  // Subir múltiples imágenes
  uploadMultiple: async (files) => {
    const formData = new FormData();
    files.forEach((file) => {
      formData.append(`images`, file);
    });
    
    const response = await api.post('/uploads/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    return response.data;
  },

  // Obtener imagen (devuelve URL para usar en img src)
  getImageUrl: (fileId) => {
    return `${import.meta.env.VITE_API_URL}/uploads/${fileId}`;
  },

  // Eliminar imagen
  deleteImage: async (fileId) => {
    const response = await api.delete(`/uploads/${fileId}`);
    return response.data;
  }
};

export default uploadService;
