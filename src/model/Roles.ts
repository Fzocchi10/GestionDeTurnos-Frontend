const ROLES: { [key: string]: string } = {
  PATIENT: import.meta.env.VITE_ROL_PATIENT || '',
  PROFESIONAL: import.meta.env.VITE_ROL_PROFESIONAL || '',
  ADMIN: import.meta.env.VITE_ROL_ADMIN || '',
  SUPER_ADMIN: import.meta.env.VITE_ROL_SUPER_ADMIN || ''
};

export default ROLES;