export interface Cliente {
  id: string;
  nombre: string;
  telefono: string;
  direccion: string;
}

export interface Presupuesto {
  id: string;
  clienteId: string;
  descripcion: string;
  total: number;
  fecha: string;
}

export interface Gasto {
  id: string;
  descripcion: string;
  monto: number;
  fecha: string;
}