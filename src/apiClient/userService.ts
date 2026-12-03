import axios from "axios";
import apiClient from "./appClient";

export const userService = {
    login: async (username: string, password: string): Promise<string> => {
        try {
        const response = await apiClient.post('/login/generateToken', { username: username, password: password });
        const accessToken = response?.data?.token;
        return accessToken;

        } catch (err) {
        console.error("Error real caputurado en Axios:", err);
        if (axios.isAxiosError(err)) {
            if (!err.response) {
            throw new Error('No hay respuesta del servidor.');
            } else if (err.response.status === 400) {
            throw new Error('Faltan completar datos.');
            } else if (err.response.status === 401) {
            throw new Error('No autorizado');
            } else {
            throw new Error('Error de Inicio de Sesion');
            }
        } else {
            throw new Error('Ha ocurrido un error inesperado.');
        }
        }
    }
}