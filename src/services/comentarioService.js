import api from './api';

// ✅ CORREGIDO: Exportación directa y limpia
export const comentarioService = {
  getByPost: async (postId) => {
    const response = await api.get(`/comentarios/post/${postId}`);
    return response.data;
  },
  create: async (postId, contenido) => {
    const response = await api.post('/comentarios', { contenido, post: postId });
    return response.data;
  }
};