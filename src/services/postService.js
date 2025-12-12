import api from './api';

const postService = {
  // Obtener todos los posts (con filtro opcional de categoría)
  getAll: async (categoria = null) => {
    try {
      let url = '/posts';
      if (categoria && categoria !== 'Todas') {
        url += `?categoria=${categoria}`;
      }
      const response = await api.get(url);
      return response.data;
    } catch (error) {
      console.error('Error fetching posts:', error);
      throw error;
    }
  },

  // Obtener un post por ID
  getById: async (id) => {
    try {
      const response = await api.get(`/posts/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching post:', error);
      throw error;
    }
  },

  // Crear un nuevo post
  create: async (formData) => {
    try {
      const dataToSend = {
        titulo: formData.titulo,
        contenido: formData.contenido,
        categoria: formData.categoria || 'General',
        imageIds: formData.imageIds || []
      };
      const response = await api.post('/posts', dataToSend);
      return response.data.post || response.data;
    } catch (error) {
      console.error('Error creating post:', error);
      throw error;
    }
  },

  // Toggle like en un post
  toggleLike: async (postId) => {
    try {
      const response = await api.post(`/posts/${postId}/like`);
      return response.data;
    } catch (error) {
      console.error('Error toggling like:', error);
      throw error;
    }
  },

  // Agregar comentario a un post
  agregarComentario: async (postId, contenido) => {
    try {
      const response = await api.post(`/posts/${postId}/comentario`, { contenido });
      return response.data;
    } catch (error) {
      console.error('Error adding comment:', error);
      throw error;
    }
  },

  // Eliminar comentario
  eliminarComentario: async (postId, comentarioId) => {
    try {
      const response = await api.delete(`/posts/${postId}/comentario/${comentarioId}`);
      return response.data;
    } catch (error) {
      console.error('Error deleting comment:', error);
      throw error;
    }
  },

  // Agregar respuesta a comentario
  agregarRespuesta: async (postId, comentarioId, contenido) => {
    try {
      const response = await api.post(`/posts/${postId}/comentario/${comentarioId}/respuesta`, { contenido });
      return response.data;
    } catch (error) {
      console.error('Error adding reply:', error);
      throw error;
    }
  },

  // Eliminar respuesta
  eliminarRespuesta: async (postId, comentarioId, respuestaId) => {
    try {
      const response = await api.delete(`/posts/${postId}/comentario/${comentarioId}/respuesta/${respuestaId}`);
      return response.data;
    } catch (error) {
      console.error('Error deleting reply:', error);
      throw error;
    }
  },

  // Eliminar un post
  delete: async (id) => {
    try {
      const response = await api.delete(`/posts/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error deleting post:', error);
      throw error;
    }
  }
};

export default postService;