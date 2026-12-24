import axios from "axios";
import apiClient from "./apiClient";
import type {
  Organization,
  OrganizationCreate,
  OrganizationUpdate,
} from "../model/Organization";

function handleAxiosError(err: unknown, fallbackMessage: string): never {
  console.error("Error real capturado en Axios:", err);
  if (axios.isAxiosError(err)) {
    if (!err.response) {
      throw new Error("No hay respuesta del servidor.", { cause: err });
    }
    const serverMessage =
      typeof err.response.data === "string"
        ? err.response.data
        : err.response.data?.message;

    if (serverMessage) {
      throw new Error(serverMessage, { cause: err });
    }

    switch (err.response.status) {
      case 400:
        throw new Error("Solicitud inválida. Revisá los datos ingresados.", {
          cause: err,
        });
      case 401:
        throw new Error("No autorizado. Iniciá sesión nuevamente.", {
          cause: err,
        });
      case 403:
        throw new Error("No tenés permisos para realizar esta acción.", {
          cause: err,
        });
      case 404:
        throw new Error("No se encontró el recurso solicitado.", { cause: err });
      case 409:
        throw new Error("Ya existe una organización o usuario con esos datos.", {
          cause: err,
        });
      default:
        throw new Error(`${fallbackMessage} (HTTP ${err.response.status})`, {
          cause: err,
        });
    }
  }
  throw new Error(fallbackMessage, { cause: err });
}

export const adminService = {
  getAllOrganizations: async (): Promise<Organization[]> => {
    try {
      const response = await apiClient.get<Organization[]>("/organization");
      return response.data;
    } catch (err) {
      handleAxiosError(err, "Error al obtener las organizaciones.");
    }
  },

  createOrganization: async (
    payload: OrganizationCreate
  ): Promise<Organization> => {
    try {
      const response = await apiClient.post<Organization>(
        "/organization",
        payload
      );
      return response.data;
    } catch (err) {
      handleAxiosError(err, "Error al crear la organización.");
    }
  },

  updateOrganization: async (
    id: string,
    payload: OrganizationUpdate
  ): Promise<Organization> => {
    try {
      const response = await apiClient.put<Organization>(
        `/organization/${id}`,
        payload
      );
      return response.data;
    } catch (err) {
      handleAxiosError(err, "Error al modificar la organización.");
    }
  },

  deleteOrganization: async (id: string): Promise<void> => {
    try {
      await apiClient.delete(`/organization/${id}`);
    } catch (err) {
      handleAxiosError(err, "Error al eliminar la organización.");
    }
  },
};
