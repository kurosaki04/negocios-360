export function guardarDatos<T>(clave: string, datos: T): void {
  localStorage.setItem(clave, JSON.stringify(datos));
}

export function obtenerDatos<T>(clave: string, inicial: T): T {
  const datos = localStorage.getItem(clave);

  if (!datos) return inicial;

  try {
    return JSON.parse(datos) as T;
  } catch {
    return inicial;
  }
}