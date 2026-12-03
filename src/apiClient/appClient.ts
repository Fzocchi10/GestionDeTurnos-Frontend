import axios from "axios";

const baseURL = import.meta.env.VITE_IP_BACKEND;

const apiClient = axios.create({
  baseURL: baseURL,
});

apiClient.interceptors.request.use(
  (config) => {
    const token = sessionStorage.getItem("Token");

    // Excluimos las peticiones de login(/generarToken) y registro para no enviar headers de autorizacion invalidos/caducados
    if (token && (!config.url?.includes('/') && !config.url?.includes('/login/generateToken'))) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // Restauramos el forzado global 
    config.headers["Content-Type"] = "application/json";
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default apiClient;