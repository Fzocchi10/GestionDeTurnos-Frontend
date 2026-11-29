const ROLES: { [key: string]: string } = {
  CLIENTE: import.meta.env.VITE_ROL_CLIENTE || '',
  COMERCIO: import.meta.env.VITE_ROL_COMERCIO || '',
  ADMIN: import.meta.env.VITE_ROL_ADMIN || ''
};

export default ROLES;