 
import React, { useEffect, useState } from 'react';
import AdministrarTrabajos from './AdministrarTrabajos';

type Registro = {
  id: number;
  [key: string]: string | number;
};

type Modulo =
  | 'clientes'
  | 'proveedores'
  | 'presupuestos'
  | 'ordenes'
  | 'ventas'
  | 'pagos'
  | 'inventario'
  | 'gastos';

type DatosNegocio = {
  nombre: string;
  telefono: string;
  direccion: string;
  logo: string;
};

type PrecioColor = {
  color: string;
  precio: number;
};

type ModeloTrabajo = {
  id: string;
  nombre: string;
  precios: PrecioColor[];
};

type PiezaTrabajo = {
  id: string;
  nombre: string;
  cantidad: number;
  medida: string;
  unidad: string;
  observacion: string;
};

type Trabajo = {
  id: string;
  nombre: string;
  categoria: string;
  unidad: string;
  modelos: ModeloTrabajo[];
  colores: PrecioColor[];
  desglose: PiezaTrabajo[];
};

type LineaFactura = {
  id: number;
  descripcion: string;
  sistema: string;
  ancho: string;
  alto: string;
  cantidad: string;
  precioPie: string;
  tipoLinea?: 'corredera' | 'trabajo';
  trabajoId?: string;
  modeloId?: string;
  color?: string;
  unidad?: string;
};

type Documento = {
  id: number;
  numero: number;
  tipo: 'Cotización' | 'Factura';
  cliente: string;
  fecha: string;
  lineas: LineaFactura[];
  subtotal: number;
  descuento: number;
  total: number;
};

const MENU = [
  { id: 'inicio', nombre: 'Inicio', icono: '⌂' },
  { id: 'clientes', nombre: 'Clientes', icono: '♙' },
  { id: 'proveedores', nombre: 'Proveedores', icono: '♧' },
  { id: 'trabajos', nombre: 'Administrar trabajos', icono: '⚒' },
  { id: 'p65', nombre: 'Desgloses P65', icono: '▤' },
  { id: 'presupuestos', nombre: 'Presupuestos', icono: '▧' },
  { id: 'facturacion', nombre: 'Cotizaciones y facturas', icono: '▣' },
  { id: 'ordenes', nombre: 'Órdenes de trabajo', icono: '⚒' },
  { id: 'ventas', nombre: 'Ventas', icono: '＄' },
  { id: 'pagos', nombre: 'Pagos y recibos', icono: '▣' },
  { id: 'inventario', nombre: 'Inventario', icono: '▦' },
  { id: 'gastos', nombre: 'Gastos', icono: '↘' },
  { id: 'finanzas', nombre: 'Finanzas', icono: '▥' },
  { id: 'configuracion', nombre: 'Configuración', icono: '⚙' },
];

const MODULOS: Record<string, {
  titulo: string;
  campos: { nombre: string; etiqueta: string; tipo?: string }[];
}> = {
  clientes: {
    titulo: 'Clientes',
    campos: [
      { nombre: 'nombre', etiqueta: 'Nombre del cliente' },
      { nombre: 'telefono', etiqueta: 'Teléfono' },
      { nombre: 'direccion', etiqueta: 'Dirección' },
      { nombre: 'email', etiqueta: 'Correo electrónico' },
    ],
  },
  proveedores: {
    titulo: 'Proveedores',
    campos: [
      { nombre: 'nombre', etiqueta: 'Nombre del proveedor' },
      { nombre: 'telefono', etiqueta: 'Teléfono' },
      { nombre: 'direccion', etiqueta: 'Dirección' },
      { nombre: 'producto', etiqueta: 'Material que suministra' },
    ],
  },
  presupuestos: {
    titulo: 'Presupuestos',
    campos: [
      { nombre: 'cliente', etiqueta: 'Cliente' },
      { nombre: 'descripcion', etiqueta: 'Descripción del trabajo' },
      { nombre: 'cantidad', etiqueta: 'Cantidad', tipo: 'number' },
      { nombre: 'precio', etiqueta: 'Precio unitario', tipo: 'number' },
    ],
  },
  ordenes: {
    titulo: 'Órdenes de trabajo',
    campos: [
      { nombre: 'cliente', etiqueta: 'Cliente' },
      { nombre: 'descripcion', etiqueta: 'Descripción del trabajo' },
      { nombre: 'fecha', etiqueta: 'Fecha', tipo: 'date' },
      { nombre: 'estado', etiqueta: 'Estado' },
    ],
  },
  ventas: {
    titulo: 'Ventas',
    campos: [
      { nombre: 'cliente', etiqueta: 'Cliente' },
      { nombre: 'descripcion', etiqueta: 'Descripción' },
      { nombre: 'total', etiqueta: 'Total', tipo: 'number' },
      { nombre: 'fecha', etiqueta: 'Fecha', tipo: 'date' },
    ],
  },
  pagos: {
    titulo: 'Pagos y recibos',
    campos: [
      { nombre: 'cliente', etiqueta: 'Cliente' },
      { nombre: 'concepto', etiqueta: 'Concepto del pago' },
      { nombre: 'monto', etiqueta: 'Monto recibido', tipo: 'number' },
      { nombre: 'fecha', etiqueta: 'Fecha', tipo: 'date' },
    ],
  },
  inventario: {
    titulo: 'Inventario',
    campos: [
      { nombre: 'producto', etiqueta: 'Nombre del producto' },
      { nombre: 'categoria', etiqueta: 'Categoría' },
      { nombre: 'cantidad', etiqueta: 'Cantidad disponible', tipo: 'number' },
      { nombre: 'costo', etiqueta: 'Costo', tipo: 'number' },
      { nombre: 'precio', etiqueta: 'Precio de venta', tipo: 'number' },
    ],
  },
  gastos: {
    titulo: 'Gastos',
    campos: [
      { nombre: 'concepto', etiqueta: 'Concepto del gasto' },
      { nombre: 'categoria', etiqueta: 'Categoría' },
      { nombre: 'monto', etiqueta: 'Monto', tipo: 'number' },
      { nombre: 'fecha', etiqueta: 'Fecha', tipo: 'date' },
    ],
  },
};

const LEER = (clave: string, defecto: any = []) => {
  try {
    const valor = localStorage.getItem('negocio360_' + clave);
    return valor ? JSON.parse(valor) : defecto;
  } catch {
    return defecto;
  }
};

const GUARDAR = (clave: string, valor: any) => {
  localStorage.setItem('negocio360_' + clave, JSON.stringify(valor));
};

const dinero = (valor: number) =>
  new Intl.NumberFormat('es-DO', {
    style: 'currency',
    currency: 'DOP',
  }).format(Number(valor) || 0);

const inicialNegocio: DatosNegocio = {
  nombre: 'Mi negocio',
  telefono: '',
  direccion: '',
  logo: '',
};

const nuevaLinea = (): LineaFactura => ({
  id: Date.now() + Math.floor(Math.random() * 100000),
  descripcion: 'Corredera',
  sistema: 'P65',
  ancho: '',
  alto: '',
  cantidad: '1',
  precioPie: '380',
  tipoLinea: 'corredera',
});

const nuevaLineaTrabajo = (): LineaFactura => ({
  id: Date.now() + Math.floor(Math.random() * 100000),
  descripcion: '',
  sistema: 'Trabajo',
  ancho: '',
  alto: '',
  cantidad: '1',
  precioPie: '0',
  tipoLinea: 'trabajo',
  trabajoId: '',
  modeloId: '',
  color: '',
  unidad: 'unidad',
});

const calcularArea = (ancho: number, alto: number) => {
  if (ancho <= 0 || alto <= 0) return 0;
  return (ancho * alto) / 144;
};

const calcularPisaje = (area: number) => {
  if (area <= 0) return 0;
  if (area < 10) return 13;
  if (area <= 16) return 16;
  return area;
};

export default function App() {
  const [pagina, setPagina] = useState('inicio');
  const [registros, setRegistros] = useState<Record<string, Registro[]>>({});
  const [busqueda, setBusqueda] = useState('');
  const [formulario, setFormulario] = useState<Record<string, any>>({});
  const [editando, setEditando] = useState<number | null>(null);
  const [negocio, setNegocio] = useState<DatosNegocio>(inicialNegocio);
  const [ancho, setAncho] = useState('80');
  const [alto, setAlto] = useState('60');
  const [desglose, setDesglose] = useState<any>(null);
  const [mensaje, setMensaje] = useState('');
  const [trabajos, setTrabajos] = useState<Trabajo[]>([]);

  const [tipoDocumento, setTipoDocumento] =
    useState<'Cotización' | 'Factura'>('Cotización');
  const [clienteDocumento, setClienteDocumento] = useState('');
  const [fechaDocumento, setFechaDocumento] =
    useState(new Date().toISOString().slice(0, 10));
  const [lineasFactura, setLineasFactura] = useState<LineaFactura[]>([
    nuevaLinea(),
  ]);
  const [descuentoDocumento, setDescuentoDocumento] = useState('0');
  const [documentos, setDocumentos] = useState<Documento[]>([]);
  const [precios, setPrecios] = useState<Record<string, string>>({
    P65: '380',
    C70: '0',
    Otro: '0',
  });

  useEffect(() => {
    const datos: Record<string, Registro[]> = {};
    Object.keys(MODULOS).forEach((key) => {
      datos[key] = LEER(key, []);
    });

    setRegistros(datos);
    setNegocio(LEER('configuracion', inicialNegocio));
    setDocumentos(LEER('facturacion', []));
    setPrecios(LEER('preciosCorrederas', {
      P65: '380',
      C70: '0',
      Otro: '0',
    }));
    setTrabajos(LEER('trabajos', []));
  }, []);

  useEffect(() => {
    const actualizarCatalogo = () => {
      setTrabajos(LEER('trabajos', []));
    };

    window.addEventListener('focus', actualizarCatalogo);
    return () => window.removeEventListener('focus', actualizarCatalogo);
  }, []);

  const notificar = (texto: string) => {
    setMensaje(texto);
    window.setTimeout(() => setMensaje(''), 3000);
  };

  const guardarDatos = (modulo: string, lista: Registro[]) => {
    setRegistros((anterior) => ({ ...anterior, [modulo]: lista }));
    GUARDAR(modulo, lista);
  };

  const limpiarFormulario = () => {
    setFormulario({});
    setEditando(null);
  };

  const guardarRegistro = (modulo: string) => {
    const lista = registros[modulo] || [];
    const campos = MODULOS[modulo].campos;

    if (campos.some((campo) => !String(formulario[campo.nombre] ?? '').trim())) {
      notificar('Completa los campos antes de guardar.');
      return;
    }

    const datos = { ...formulario };

    if (modulo === 'presupuestos') {
      datos.total = Number(datos.cantidad) * Number(datos.precio);
    }

    let nuevaLista: Registro[];

    if (editando !== null) {
      nuevaLista = lista.map((item) =>
        item.id === editando ? { ...item, ...datos } : item
      );
    } else {
      nuevaLista = [...lista, { ...datos, id: Date.now() }];
    }

    guardarDatos(modulo, nuevaLista);
    limpiarFormulario();
    notificar('Registro guardado correctamente.');
  };

  const editarRegistro = (item: Registro) => {
    const { id, ...copia } = item;
    setFormulario(copia);
    setEditando(id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const eliminarRegistro = (modulo: string, id: number) => {
    if (!window.confirm('¿Seguro que deseas eliminar este registro?')) return;

    guardarDatos(
      modulo,
      (registros[modulo] || []).filter((item) => item.id !== id)
    );

    notificar('Registro eliminado.');
  };

  const guardarConfiguracion = () => {
    GUARDAR('configuracion', negocio);
    notificar('Configuración guardada.');
  };

  const cargarLogo = (archivo?: File) => {
    if (!archivo) return;

    if (!['image/png', 'image/jpeg'].includes(archivo.type)) {
      notificar('Selecciona una imagen PNG o JPG.');
      return;
    }

    if (archivo.size > 5 * 1024 * 1024) {
      notificar('La imagen debe pesar menos de 5 MB.');
      return;
    }

    const lector = new FileReader();

    lector.onload = () => {
      const imagen = new Image();

      imagen.onload = () => {
        const maximo = 500;
        const escala = Math.min(
          1,
          maximo / Math.max(imagen.width, imagen.height)
        );

        const canvas = document.createElement('canvas');
        canvas.width = Math.round(imagen.width * escala);
        canvas.height = Math.round(imagen.height * escala);

        const contexto = canvas.getContext('2d');

        if (!contexto) {
          notificar('No se pudo procesar la imagen.');
          return;
        }

        contexto.drawImage(imagen, 0, 0, canvas.width, canvas.height);
        const logo = canvas.toDataURL('image/jpeg', 0.82);

        setNegocio((anterior) => ({ ...anterior, logo }));
        notificar('Logo cargado. Pulsa Guardar configuración.');
      };

      imagen.onerror = () => notificar('No se pudo abrir la imagen.');
      imagen.src = String(lector.result);
    };

    lector.onerror = () => notificar('No se pudo leer el archivo.');
    lector.readAsDataURL(archivo);
  };

  // Fórmulas originales P65: se conservan sin cambios.
  const calcularP65 = () => {
    const w = Number(ancho);
    const h = Number(alto);

    if (!Number.isFinite(w) || !Number.isFinite(h) || w <= 0 || h <= 0) {
      notificar('Introduce medidas válidas.');
      return;
    }

    const vias: 2 | 3 = w <= 90 ? 2 : 3;
    const riel = w - 1.5;
    const lateral = h - 0.25;
    const llavin = h - 2;

    const cabezal = vias === 2
      ? (w - 1.12) / 2
      : (w + 0.5) / 3;

    const piezas = vias === 2
      ? [
          { nombre: 'Llavines', cantidad: 2, medida: llavin },
          { nombre: 'Enganches', cantidad: 2, medida: llavin },
          { nombre: 'Cabezales', cantidad: 4, medida: cabezal },
          { nombre: 'Riel superior', cantidad: 1, medida: riel },
          { nombre: 'Riel inferior', cantidad: 1, medida: riel },
          { nombre: 'Laterales', cantidad: 2, medida: lateral },
        ]
      : [
          { nombre: 'Llavines', cantidad: 2, medida: llavin },
          { nombre: 'Enganches', cantidad: 4, medida: llavin },
          { nombre: 'Cabezales', cantidad: 6, medida: cabezal },
          { nombre: 'Laterales especiales', cantidad: 2, medida: lateral },
          { nombre: 'Riel superior especial', cantidad: 1, medida: riel },
          { nombre: 'Riel inferior especial', cantidad: 1, medida: riel },
        ];

    const vidrioAlto = llavin - 3;

    const vidrios = vias === 2
      ? [{
          nombre: 'Vidrio',
          cantidad: 2,
          ancho: cabezal - 2.62,
          alto: vidrioAlto,
        }]
      : [
          {
            nombre: 'Vidrio lateral',
            cantidad: 2,
            ancho: cabezal - 2.62,
            alto: vidrioAlto,
          },
          {
            nombre: 'Vidrio central',
            cantidad: 1,
            ancho: cabezal - 3.12,
            alto: vidrioAlto,
          },
        ];

    setDesglose({
      ancho: w,
      alto: h,
      vias,
      piezas,
      vidrios,
      totalPiezas: piezas.reduce((s, p) => s + p.cantidad, 0),
    });
  };

  const actualizarLinea = (
    id: number,
    campo: keyof LineaFactura,
    valor: string
  ) => {
    setLineasFactura((anteriores) =>
      anteriores.map((linea) =>
        linea.id === id ? { ...linea, [campo]: valor } : linea
      )
    );
  };

  const cambiarSistema = (id: number, sistema: string) => {
    setLineasFactura((anteriores) =>
      anteriores.map((linea) =>
        linea.id === id
          ? {
              ...linea,
              sistema,
              precioPie: precios[sistema] || '0',
              tipoLinea: 'corredera',
            }
          : linea
      )
    );
  };

  const buscarTrabajo = (id?: string) =>
    trabajos.find((trabajo) => trabajo.id === id);

  const buscarModelo = (trabajoId?: string, modeloId?: string) =>
    buscarTrabajo(trabajoId)?.modelos.find((modelo) => modelo.id === modeloId);

  const precioCatalogo = (
    trabajoId?: string,
    modeloId?: string,
    colorSeleccionado?: string
  ) => {
    const trabajo = buscarTrabajo(trabajoId);
    if (!trabajo) return null;

    const modelo = buscarModelo(trabajoId, modeloId);

    const lista = modelo
      ? modelo.precios
      : trabajo.colores;

    const encontrado = lista.find(
      (p) => p.color === colorSeleccionado
    );

    return encontrado ? encontrado.precio : null;
  };

  const cambiarTipoLinea = (id: number, tipo: string) => {
    setLineasFactura((anteriores) =>
      anteriores.map((linea) => {
        if (linea.id !== id) return linea;

        if (tipo === 'trabajo') {
          return {
            ...linea,
            tipoLinea: 'trabajo',
            sistema: 'Trabajo',
            descripcion: '',
            trabajoId: '',
            modeloId: '',
            color: '',
            unidad: 'unidad',
            precioPie: '0',
            ancho: '',
            alto: '',
          };
        }

        return {
          ...linea,
          ...nuevaLinea(),
          id: linea.id,
        };
      })
    );
  };

  const seleccionarTrabajoFactura = (id: number, trabajoId: string) => {
    const trabajo = buscarTrabajo(trabajoId);

    setLineasFactura((anteriores) =>
      anteriores.map((linea) =>
        linea.id === id
          ? {
              ...linea,
              trabajoId,
              modeloId: '',
              color: '',
              descripcion: trabajo?.nombre || '',
              unidad: trabajo?.unidad || 'unidad',
              precioPie: '0',
            }
          : linea
      )
    );
  };

  const seleccionarModeloFactura = (id: number, modeloId: string) => {
    setLineasFactura((anteriores) =>
      anteriores.map((linea) =>
        linea.id === id
          ? { ...linea, modeloId, color: '', precioPie: '0' }
          : linea
      )
    );
  };

  const seleccionarColorFactura = (id: number, color: string) => {
    setLineasFactura((anteriores) =>
      anteriores.map((linea) => {
        if (linea.id !== id) return linea;

        const precio = precioCatalogo(
          linea.trabajoId,
          linea.modeloId,
          color
        );

        return {
          ...linea,
          color,
          precioPie: precio === null ? '0' : String(precio),
        };
      })
    );
  };

  const areaLinea = (linea: LineaFactura) =>
    calcularArea(Number(linea.ancho), Number(linea.alto));

  const pisajeLinea = (linea: LineaFactura) =>
    calcularPisaje(areaLinea(linea));

  const esTrabajo = (linea: LineaFactura) =>
    linea.tipoLinea === 'trabajo';

  const totalLinea = (linea: LineaFactura) => {
    const cantidad = Number(linea.cantidad || 0);
    const precio = Number(linea.precioPie || 0);

    if (esTrabajo(linea)) {
      return cantidad * precio;
    }

    return pisajeLinea(linea) * precio * cantidad;
  };

  const subtotalDocumento = lineasFactura.reduce(
    (s, linea) => s + totalLinea(linea), 0
  );

  const descuentoValido = Math.min(
    Math.max(0, Number(descuentoDocumento) || 0),
    subtotalDocumento
  );

  const totalDocumento = subtotalDocumento - descuentoValido;

  const guardarDocumento = () => {
    if (!clienteDocumento.trim()) {
      notificar('Escribe el nombre del cliente.');
      return;
    }

    if (lineasFactura.length === 0) {
      notificar('Agrega al menos una línea.');
      return;
    }

    const incompleta = lineasFactura.some((linea) => {
      if (esTrabajo(linea)) {
        return (
          !linea.trabajoId ||
          !linea.color ||
          Number(linea.cantidad) <= 0 ||
          Number(linea.precioPie) <= 0
        );
      }

      return (
        !linea.ancho ||
        !linea.alto ||
        Number(linea.ancho) <= 0 ||
        Number(linea.alto) <= 0 ||
        Number(linea.cantidad) <= 0 ||
        Number(linea.precioPie) < 0
      );
    });

    if (incompleta) {
      notificar('Revisa los trabajos, colores, medidas, cantidades y precios.');
      return;
    }

    const nuevoNumero = documentos.reduce(
      (mayor, doc) => Math.max(mayor, doc.numero), 0
    ) + 1;

    const documento: Documento = {
      id: Date.now(),
      numero: nuevoNumero,
      tipo: tipoDocumento,
      cliente: clienteDocumento.trim(),
      fecha: fechaDocumento,
      lineas: lineasFactura.map((linea) => ({ ...linea })),
      subtotal: subtotalDocumento,
      descuento: descuentoValido,
      total: totalDocumento,
    };

    const nuevaLista = [documento, ...documentos];
    setDocumentos(nuevaLista);
    GUARDAR('facturacion', nuevaLista);
    GUARDAR('preciosCorrederas', precios);

    setClienteDocumento('');
    setLineasFactura([nuevaLinea()]);
    setDescuentoDocumento('0');
    notificar(`${tipoDocumento} guardada correctamente.`);
  };

  const guardarPrecioHabitual = () => {
    GUARDAR('preciosCorrederas', precios);
    notificar('Precios habituales guardados.');
  };

  const eliminarDocumento = (id: number) => {
    if (!window.confirm('¿Seguro que deseas borrar este documento?')) return;

    const nuevaLista = documentos.filter((doc) => doc.id !== id);
    setDocumentos(nuevaLista);
    GUARDAR('facturacion', nuevaLista);
    notificar('Documento eliminado.');
  };

  const imprimirDocumento = (doc: Documento) => {
    const ventana = window.open('', '_blank');

    if (!ventana) {
      notificar('Permite las ventanas emergentes para imprimir.');
      return;
    }

    const escapar = (valor: string) =>
      String(valor || '').replace(/[&<>"']/g, (caracter) => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
      })[caracter] || caracter);

    const filas = doc.lineas.map((linea) => {
      const cantidad = Number(linea.cantidad) || 0;
      const precio = Number(linea.precioPie) || 0;
      const total = esTrabajo(linea)
        ? cantidad * precio
        : calcularPisaje(
            calcularArea(Number(linea.ancho), Number(linea.alto))
          ) * precio * cantidad;

      const descripcionTrabajo = [
        linea.descripcion,
        linea.modeloId
          ? buscarModelo(linea.trabajoId, linea.modeloId)?.nombre
          : '',
        linea.color || '',
      ].filter(Boolean).join(' - ');

      if (esTrabajo(linea)) {
        return `
          <tr>
            <td>${escapar(descripcionTrabajo)}</td>
            <td>${escapar(linea.unidad || 'unidad')}</td>
            <td>${cantidad}</td>
            <td>${dinero(precio)}</td>
            <td>${dinero(total)}</td>
          </tr>
        `;
      }

      const area = calcularArea(Number(linea.ancho), Number(linea.alto));
      const pisaje = calcularPisaje(area);

      return `
        <tr>
          <td>${escapar(linea.descripcion)} (${escapar(linea.sistema)})</td>
          <td>${linea.ancho}" × ${linea.alto}"</td>
          <td>${area.toFixed(2)}</td>
          <td>${pisaje.toFixed(2)}</td>
          <td>${cantidad}</td>
          <td>${dinero(precio)}</td>
          <td>${dinero(total)}</td>
        </tr>
      `;
    }).join('');

    const contieneTrabajo = doc.lineas.some((linea) => esTrabajo(linea));

    ventana.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <title>${doc.tipo} ${doc.numero}</title>
        <style>
          body {
            font-family: Arial, sans-serif;
            color: #222;
            padding: 35px;
          }
          .cabecera {
            display: flex;
            justify-content: space-between;
            align-items: center;
            border-bottom: 3px solid #c49a36;
            padding-bottom: 18px;
          }
          .logo {
            max-width: 150px;
            max-height: 100px;
            object-fit: contain;
          }
          h1 { margin-bottom: 5px; }
          .numero { color: #8b6a1e; font-size: 22px; }
          .datos { margin-top: 25px; line-height: 1.8; }
          table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 25px;
            font-size: 12px;
          }
          th {
            background: #252525;
            color: white;
          }
          th, td {
            border: 1px solid #ccc;
            padding: 10px 7px;
            text-align: left;
          }
          .totales {
            margin-left: auto;
            margin-top: 25px;
            width: 280px;
            line-height: 2;
          }
          .gran-total {
            border-top: 2px solid #c49a36;
            font-size: 20px;
            font-weight: bold;
          }
          .pie {
            margin-top: 55px;
            border-top: 1px solid #ccc;
            padding-top: 15px;
            text-align: center;
            color: #777;
          }
          @media print {
            body { padding: 10px; }
            button { display: none; }
          }
        </style>
      </head>
      <body>
        <div class="cabecera">
          <div>
            <h1>${escapar(negocio.nombre || 'Mi negocio')}</h1>
            <div>${escapar(negocio.telefono || '')}</div>
            <div>${escapar(negocio.direccion || '')}</div>
          </div>
          ${negocio.logo ? `<img class="logo" src="${negocio.logo}" alt="Logo">` : ''}
        </div>

        <h2>${doc.tipo}</h2>
        <div class="numero">N.º ${doc.numero}</div>

        <div class="datos">
          <strong>Cliente:</strong> ${escapar(doc.cliente)}<br>
          <strong>Fecha:</strong> ${escapar(doc.fecha)}
        </div>

        <table>
          <thead>
            <tr>
              ${
                contieneTrabajo
                  ? '<th>Descripción</th><th>Unidad o medidas</th><th>Cantidad</th><th>Precio</th><th>Total</th>'
                  : '<th>Descripción</th><th>Medidas</th><th>Área real</th><th>Pisaje cobrado</th><th>Cantidad</th><th>Precio pie²</th><th>Total</th>'
              }
            </tr>
          </thead>
          <tbody>${filas}</tbody>
        </table>

        <div class="totales">
          <div>Subtotal: ${dinero(doc.subtotal)}</div>
          <div>Descuento: ${dinero(doc.descuento)}</div>
          <div class="gran-total">Total: ${dinero(doc.total)}</div>
        </div>

        <div class="pie">
          Gracias por confiar en ${escapar(negocio.nombre || 'nuestro negocio')}.
        </div>

        <script>
          window.onload = function() {
            window.print();
          };
        </script>
      </body>
      </html>
    `);

    ventana.document.close();
  };

  const titulo = MENU.find((item) => item.id === pagina)?.nombre || 'Negocio360';

  const tarjeta = (nombre: string, valor: string | number) => (
    <div style={estilos.tarjeta}>
      <div style={estilos.tarjetaTitulo}>{nombre}</div>
      <div style={estilos.tarjetaValor}>{valor}</div>
    </div>
  );

  const renderInicio = () => (
    <>
      <div style={estilos.encabezado}>
        <div>
          <h2>Panel principal</h2>
          <p>Resumen general de tu negocio.</p>
        </div>
      </div>

      <div style={estilos.grid}>
        {tarjeta('Clientes', registros.clientes?.length || 0)}
        {tarjeta('Proveedores', registros.proveedores?.length || 0)}
        {tarjeta('Presupuestos', registros.presupuestos?.length || 0)}
        {tarjeta('Órdenes de trabajo', registros.ordenes?.length || 0)}
        {tarjeta('Cotizaciones y facturas', documentos.length)}
        {tarjeta('Trabajos configurados', trabajos.length)}
        {tarjeta('Ventas registradas', dinero((registros.ventas || []).reduce(
          (s, r) => s + Number(r.total || 0), 0
        )))}
        {tarjeta('Pagos recibidos', dinero((registros.pagos || []).reduce(
          (s, r) => s + Number(r.monto || 0), 0
        )))}
      </div>

      <div style={estilos.panel}>
        <h3>Bienvenido a Negocio360</h3>
        <p>
          Administra clientes, proveedores, trabajos, desgloses P65,
          presupuestos, cotizaciones, facturas, órdenes de trabajo,
          ventas, pagos, inventario y gastos desde un solo lugar.
        </p>
      </div>
    </>
  );

  const renderModulo = (modulo: Modulo) => {
    const config = MODULOS[modulo];
    const lista = registros[modulo] || [];

    const filtrados = lista.filter((item) =>
      Object.values(item).some((valor) =>
        String(valor).toLowerCase().includes(busqueda.toLowerCase())
      )
    );

    const trabajoPresupuesto = buscarTrabajo(
      String(formulario.trabajoId || '')
    );

    const modeloPresupuesto = trabajoPresupuesto?.modelos.find(
      (m) => m.id === String(formulario.modeloId || '')
    );

    const coloresPresupuesto = modeloPresupuesto
      ? modeloPresupuesto.precios
      : trabajoPresupuesto?.colores || [];

    const seleccionarTrabajoPresupuesto = (id: string) => {
      const trabajo = buscarTrabajo(id);

      setFormulario((anterior) => ({
        ...anterior,
        trabajoId: id,
        modeloId: '',
        color: '',
        descripcion: trabajo?.nombre || '',
        unidad: trabajo?.unidad || '',
        precio: '',
      }));
    };

    const seleccionarColorPresupuesto = (color: string) => {
      const precio = precioCatalogo(
        String(formulario.trabajoId || ''),
        String(formulario.modeloId || ''),
        color
      );

      setFormulario((anterior) => ({
        ...anterior,
        color,
        precio: precio === null ? '' : String(precio),
      }));
    };

    return (
      <>
        <div style={estilos.encabezado}>
          <div>
            <h2>{config.titulo}</h2>
            <p>Registra y administra la información.</p>
          </div>
        </div>

        <div style={estilos.panel}>
          <h3>{editando !== null ? 'Editar registro' : 'Nuevo registro'}</h3>

          {modulo === 'presupuestos' && (
            <div style={estilos.formulario}>
              <label style={estilos.campo}>
                Seleccionar trabajo del catálogo
                <select
                  value={formulario.trabajoId || ''}
                  onChange={(e) => seleccionarTrabajoPresupuesto(e.target.value)}
                  style={estilos.input}
                >
                  <option value="">Selecciona un trabajo</option>
                  {trabajos.map((t) => (
                    <option key={t.id} value={t.id}>{t.nombre}</option>
                  ))}
                </select>
              </label>

              {trabajoPresupuesto && trabajoPresupuesto.modelos.length > 0 && (
                <label style={estilos.campo}>
                  Modelo
                  <select
                    value={formulario.modeloId || ''}
                    onChange={(e) =>
                      setFormulario({
                        ...formulario,
                        modeloId: e.target.value,
                        color: '',
                        precio: '',
                      })
                    }
                    style={estilos.input}
                  >
                    <option value="">Selecciona un modelo</option>
                    {trabajoPresupuesto.modelos.map((m) => (
                      <option key={m.id} value={m.id}>{m.nombre}</option>
                    ))}
                  </select>
                </label>
              )}

              {trabajoPresupuesto && (
                <label style={estilos.campo}>
                  Color
                  <select
                    value={formulario.color || ''}
                    onChange={(e) => seleccionarColorPresupuesto(e.target.value)}
                    style={estilos.input}
                  >
                    <option value="">Selecciona un color</option>
                    {coloresPresupuesto.map((c, i) => (
                      <option key={`${c.color}-${i}`} value={c.color}>
                        {c.color} — {dinero(c.precio)}
                      </option>
                    ))}
                  </select>
                </label>
              )}

              {trabajoPresupuesto && coloresPresupuesto.length === 0 && (
                <p style={estilos.descripcion}>
                  Este trabajo todavía no tiene precios configurados.
                  Ve a Administrar trabajos para agregarlos.
                </p>
              )}
            </div>
          )}

          <div style={estilos.formulario}>
            {config.campos.map((campo) => (
              <label key={campo.nombre} style={estilos.campo}>
                {campo.etiqueta}
                <input
                  type={campo.tipo || 'text'}
                  value={formulario[campo.nombre] ?? ''}
                  onChange={(e) =>
                    setFormulario({
                      ...formulario,
                      [campo.nombre]: e.target.value,
                    })
                  }
                  readOnly={
                    modulo === 'presupuestos' &&
                    (campo.nombre === 'descripcion' ||
                      campo.nombre === 'precio') &&
                    Boolean(formulario.trabajoId)
                  }
                  style={estilos.input}
                />
              </label>
            ))}
          </div>

          {modulo === 'presupuestos' && (
            <p style={estilos.descripcion}>
              Unidad del trabajo: {formulario.unidad || 'No seleccionada'}.
              Puedes dejar el trabajo sin seleccionar si deseas escribir
              una descripción y precio manualmente.
            </p>
          )}

          {modulo === 'presupuestos' && formulario.cantidad && formulario.precio && (
            <p>
              Total calculado:{' '}
              <strong>
                {dinero(Number(formulario.cantidad) * Number(formulario.precio))}
              </strong>
            </p>
          )}

          <div style={estilos.botones}>
            <button style={estilos.boton} onClick={() => guardarRegistro(modulo)}>
              {editando !== null ? 'Actualizar' : 'Guardar'}
            </button>

            {editando !== null && (
              <button style={estilos.botonSecundario} onClick={limpiarFormulario}>
                Cancelar
              </button>
            )}
          </div>
        </div>

        <div style={estilos.panel}>
          <div style={estilos.filaSeparada}>
            <h3>Registros guardados ({lista.length})</h3>
            <input
              placeholder="Buscar..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              style={{ ...estilos.input, maxWidth: 250 }}
            />
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table style={estilos.tabla}>
              <thead>
                <tr>
                  {config.campos.map((campo) => (
                    <th key={campo.nombre}>{campo.etiqueta}</th>
                  ))}
                  {modulo === 'presupuestos' && <th>Total</th>}
                  <th>Acciones</th>
                </tr>
              </thead>

              <tbody>
                {filtrados.map((item) => (
                  <tr key={item.id}>
                    {config.campos.map((campo) => (
                      <td key={campo.nombre}>{item[campo.nombre] ?? ''}</td>
                    ))}

                    {modulo === 'presupuestos' && (
                      <td>{dinero(Number(item.total || 0))}</td>
                    )}

                    <td>
                      <button
                        style={estilos.botonPequeno}
                        onClick={() => editarRegistro(item)}
                      >
                        Editar
                      </button>
                      <button
                        style={estilos.botonEliminar}
                        onClick={() => eliminarRegistro(modulo, item.id)}
                      >
                        Borrar
                      </button>
                    </td>
                  </tr>
                ))}

                {filtrados.length === 0 && (
                  <tr>
                    <td colSpan={config.campos.length + 2} style={estilos.vacio}>
                      No hay registros para mostrar.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </>
    );
  };

  const renderFacturacion = () => (
    <>
      <div style={estilos.encabezado}>
        <div>
          <h2>Cotizaciones y facturas</h2>
          <p>Prepara documentos para tus clientes y guárdalos como PDF.</p>
        </div>
      </div>

      <div style={estilos.panel}>
        <h3>Precios habituales por sistema de corredera</h3>
        <p style={estilos.descripcion}>
          Estos precios se utilizan al agregar una línea nueva de corredera.
          Puedes cambiar el precio de cada línea sin modificar el habitual.
        </p>

        <div style={estilos.formulario}>
          {(['P65', 'C70', 'Otro'] as const).map((sistema) => (
            <label key={sistema} style={estilos.campo}>
              Precio habitual {sistema} por pie²
              <input
                type="number"
                min="0"
                value={precios[sistema] || ''}
                onChange={(e) =>
                  setPrecios({ ...precios, [sistema]: e.target.value })
                }
                style={estilos.input}
              />
            </label>
          ))}
        </div>

        <button style={estilos.botonSecundario} onClick={guardarPrecioHabitual}>
          Guardar precios habituales
        </button>
      </div>

      <div style={estilos.panel}>
        <h3>Crear documento</h3>

        <div style={estilos.formulario}>
          <label style={estilos.campo}>
            Tipo de documento
            <select
              value={tipoDocumento}
              onChange={(e) =>
                setTipoDocumento(e.target.value as 'Cotización' | 'Factura')
              }
              style={estilos.input}
            >
              <option value="Cotización">Cotización</option>
              <option value="Factura">Factura</option>
            </select>
          </label>

          <label style={estilos.campo}>
            Cliente
            <input
              list="lista-clientes"
              value={clienteDocumento}
              onChange={(e) => setClienteDocumento(e.target.value)}
              placeholder="Nombre del cliente"
              style={estilos.input}
            />
            <datalist id="lista-clientes">
              {(registros.clientes || []).map((cliente) => (
                <option key={cliente.id} value={String(cliente.nombre || '')} />
              ))}
            </datalist>
          </label>

          <label style={estilos.campo}>
            Fecha
            <input
              type="date"
              value={fechaDocumento}
              onChange={(e) => setFechaDocumento(e.target.value)}
              style={estilos.input}
            />
          </label>
        </div>

        <h3>Detalle del documento</h3>

        {lineasFactura.map((linea, indice) => {
          const trabajo = buscarTrabajo(linea.trabajoId);
          const modelo = buscarModelo(linea.trabajoId, linea.modeloId);
          const opcionesColor = modelo ? modelo.precios : trabajo?.colores || [];
          const area = areaLinea(linea);
          const pisaje = pisajeLinea(linea);

          return (
            <div key={linea.id} style={estilos.lineaFactura}>
              <div style={estilos.filaSeparada}>
                <h4>Producto {indice + 1}</h4>
                {lineasFactura.length > 1 && (
                  <button
                    style={estilos.botonEliminar}
                    onClick={() =>
                      setLineasFactura((anteriores) =>
                        anteriores.filter((item) => item.id !== linea.id)
                      )
                    }
                  >
                    Quitar
                  </button>
                )}
              </div>

              <div style={estilos.formulario}>
                <label style={estilos.campo}>
                  Tipo de producto
                  <select
                    value={esTrabajo(linea) ? 'trabajo' : 'corredera'}
                    onChange={(e) => cambiarTipoLinea(linea.id, e.target.value)}
                    style={estilos.input}
                  >
                    <option value="corredera">Corredera por pie²</option>
                    <option value="trabajo">Trabajo del catálogo</option>
                  </select>
                </label>

                {!esTrabajo(linea) ? (
                  <>
                    <label style={estilos.campo}>
                      Descripción
                      <input
                        value={linea.descripcion}
                        onChange={(e) =>
                          actualizarLinea(linea.id, 'descripcion', e.target.value)
                        }
                        style={estilos.input}
                      />
                    </label>

                    <label style={estilos.campo}>
                      Sistema
                      <select
                        value={linea.sistema}
                        onChange={(e) => cambiarSistema(linea.id, e.target.value)}
                        style={estilos.input}
                      >
                        <option value="P65">P65</option>
                        <option value="C70">C70</option>
                        <option value="Otro">Otro</option>
                      </select>
                    </label>

                    <label style={estilos.campo}>
                      Ancho (pulgadas)
                      <input
                        type="number"
                        min="0"
                        value={linea.ancho}
                        onChange={(e) =>
                          actualizarLinea(linea.id, 'ancho', e.target.value)
                        }
                        style={estilos.input}
                      />
                    </label>

                    <label style={estilos.campo}>
                      Alto (pulgadas)
                      <input
                        type="number"
                        min="0"
                        value={linea.alto}
                        onChange={(e) =>
                          actualizarLinea(linea.id, 'alto', e.target.value)
                        }
                        style={estilos.input}
                      />
                    </label>
                  </>
                ) : (
                  <>
                    <label style={estilos.campo}>
                      Trabajo
                      <select
                        value={linea.trabajoId || ''}
                        onChange={(e) =>
                          seleccionarTrabajoFactura(linea.id, e.target.value)
                        }
                        style={estilos.input}
                      >
                        <option value="">Selecciona un trabajo</option>
                        {trabajos.map((t) => (
                          <option key={t.id} value={t.id}>{t.nombre}</option>
                        ))}
                      </select>
                    </label>

                    {trabajo && trabajo.modelos.length > 0 && (
                      <label style={estilos.campo}>
                        Modelo
                        <select
                          value={linea.modeloId || ''}
                          onChange={(e) =>
                            seleccionarModeloFactura(linea.id, e.target.value)
                          }
                          style={estilos.input}
                        >
                          <option value="">Selecciona un modelo</option>
                          {trabajo.modelos.map((m) => (
                            <option key={m.id} value={m.id}>{m.nombre}</option>
                          ))}
                        </select>
                      </label>
                    )}

                    {trabajo && (
                      <label style={estilos.campo}>
                        Color
                        <select
                          value={linea.color || ''}
                          onChange={(e) =>
                            seleccionarColorFactura(linea.id, e.target.value)
                          }
                          style={estilos.input}
                        >
                          <option value="">Selecciona un color</option>
                          {opcionesColor.map((c, i) => (
                            <option key={`${c.color}-${i}`} value={c.color}>
                              {c.color} — {dinero(c.precio)}
                            </option>
                          ))}
                        </select>
                      </label>
                    )}

                    {trabajo && (
                      <label style={estilos.campo}>
                        Unidad de cobro
                        <input
                          value={trabajo.unidad}
                          readOnly
                          style={estilos.input}
                        />
                      </label>
                    )}

                    {trabajo && opcionesColor.length === 0 && (
                      <p style={estilos.descripcion}>
                        Este trabajo no tiene precios configurados para esta
                        selección. Ve a Administrar trabajos y agrega un precio.
                      </p>
                    )}
                  </>
                )}

                <label style={estilos.campo}>
                  Cantidad
                  <input
                    type="number"
                    min="1"
                    value={linea.cantidad}
                    onChange={(e) =>
                      actualizarLinea(linea.id, 'cantidad', e.target.value)
                    }
                    style={estilos.input}
                  />
                </label>

                <label style={estilos.campo}>
                  {esTrabajo(linea) ? 'Precio unitario (RD$)' : 'Precio por pie² (RD$)'}
                  <input
                    type="number"
                    min="0"
                    value={linea.precioPie}
                    onChange={(e) =>
                      actualizarLinea(linea.id, 'precioPie', e.target.value)
                    }
                    style={estilos.input}
                  />
                </label>
              </div>

              {esTrabajo(linea) ? (
                <div style={estilos.resumenPisaje}>
                  <span>
                    Trabajo: <strong>{trabajo?.nombre || 'Sin seleccionar'}</strong>
                  </span>
                  <span>
                    Unidad: <strong>{trabajo?.unidad || '—'}</strong>
                  </span>
                  <span>
                    Total de línea: <strong>{dinero(totalLinea(linea))}</strong>
                  </span>
                </div>
              ) : (
                <div style={estilos.resumenPisaje}>
                  <span>Área real: <strong>{area.toFixed(2)} pies²</strong></span>
                  <span>Pisaje cobrado: <strong>{pisaje.toFixed(2)} pies²</strong></span>
                  <span>Total de línea: <strong>{dinero(totalLinea(linea))}</strong></span>
                </div>
              )}

              {esTrabajo(linea) && trabajo?.desglose?.length ? (
                <div style={{ marginTop: 15 }}>
                  <strong>Desglose configurado para este trabajo:</strong>
                  <div style={{ overflowX: 'auto' }}>
                    <table style={estilos.tabla}>
                      <thead>
                        <tr>
                          <th>Pieza</th>
                          <th>Cantidad</th>
                          <th>Medida</th>
                          <th>Unidad</th>
                        </tr>
                      </thead>
                      <tbody>
                        {trabajo.desglose.map((pieza) => (
                          <tr key={pieza.id}>
                            <td>{pieza.nombre}</td>
                            <td>{pieza.cantidad}</td>
                            <td>{pieza.medida}</td>
                            <td>{pieza.unidad}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : null}
            </div>
          );
        })}

        <div style={estilos.botones}>
          <button
            style={estilos.botonSecundario}
            onClick={() =>
              setLineasFactura((anteriores) => [...anteriores, nuevaLinea()])
            }
          >
            + Agregar corredera
          </button>

          <button
            style={estilos.botonSecundario}
            onClick={() =>
              setLineasFactura((anteriores) => [
                ...anteriores,
                nuevaLineaTrabajo(),
              ])
            }
          >
            + Agregar trabajo del catálogo
          </button>
        </div>

        <div style={estilos.formulario}>
          <label style={estilos.campo}>
            Descuento (RD$)
            <input
              type="number"
              min="0"
              value={descuentoDocumento}
              onChange={(e) => setDescuentoDocumento(e.target.value)}
              style={estilos.input}
            />
          </label>
        </div>

        <div style={estilos.totalesDocumento}>
          <p>Subtotal: <strong>{dinero(subtotalDocumento)}</strong></p>
          <p>Descuento: <strong>{dinero(descuentoValido)}</strong></p>
          <h2>Total: {dinero(totalDocumento)}</h2>
        </div>

        <button style={estilos.boton} onClick={guardarDocumento}>
          Guardar {tipoDocumento.toLowerCase()}
        </button>
      </div>

      <div style={estilos.panel}>
        <h3>Documentos guardados ({documentos.length})</h3>

        <div style={{ overflowX: 'auto' }}>
          <table style={estilos.tabla}>
            <thead>
              <tr>
                <th>Número</th>
                <th>Tipo</th>
                <th>Cliente</th>
                <th>Fecha</th>
                <th>Total</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {documentos.map((doc) => (
                <tr key={doc.id}>
                  <td>{doc.numero}</td>
                  <td>{doc.tipo}</td>
                  <td>{doc.cliente}</td>
                  <td>{doc.fecha}</td>
                  <td>{dinero(doc.total)}</td>
                  <td>
                    <button
                      style={estilos.botonPequeno}
                      onClick={() => imprimirDocumento(doc)}
                    >
                      PDF / Imprimir
                    </button>
                    <button
                      style={estilos.botonEliminar}
                      onClick={() => eliminarDocumento(doc.id)}
                    >
                      Borrar
                    </button>
                  </td>
                </tr>
              ))}

              {documentos.length === 0 && (
                <tr>
                  <td colSpan={6} style={estilos.vacio}>
                    Todavía no hay documentos guardados.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );

  const renderP65 = () => (
    <>
      <div style={estilos.encabezado}>
        <div>
          <h2>Desgloses P65</h2>
          <p>Calcula las piezas según las medidas del hueco.</p>
        </div>
      </div>

      <div style={estilos.panel}>
        <div style={estilos.formulario}>
          <label style={estilos.campo}>
            Ancho del hueco (pulgadas)
            <input
              type="number"
              value={ancho}
              onChange={(e) => setAncho(e.target.value)}
              style={estilos.input}
            />
          </label>

          <label style={estilos.campo}>
            Alto del hueco (pulgadas)
            <input
              type="number"
              value={alto}
              onChange={(e) => setAlto(e.target.value)}
              style={estilos.input}
            />
          </label>
        </div>

        <button style={estilos.boton} onClick={calcularP65}>
          Calcular desglose
        </button>

        {desglose && (
          <div style={{ marginTop: 25 }}>
            <h3>Resultado P65 de {desglose.vias} vías</h3>
            <p>
              Hueco: {desglose.ancho}" × {desglose.alto}".
              Total de piezas de aluminio: {desglose.totalPiezas}.
            </p>

            <h4>Aluminio</h4>
            <div style={{ overflowX: 'auto' }}>
              <table style={estilos.tabla}>
                <thead>
                  <tr>
                    <th>Material</th>
                    <th>Cantidad</th>
                    <th>Medida (pulgadas)</th>
                  </tr>
                </thead>
                <tbody>
                  {desglose.piezas.map((pieza: any, i: number) => (
                    <tr key={i}>
                      <td>{pieza.nombre}</td>
                      <td>{pieza.cantidad}</td>
                      <td>{pieza.medida.toFixed(2)}"</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <h4>Vidrios</h4>
            <div style={{ overflowX: 'auto' }}>
              <table style={estilos.tabla}>
                <thead>
                  <tr>
                    <th>Tipo</th>
                    <th>Cantidad</th>
                    <th>Ancho</th>
                    <th>Alto</th>
                  </tr>
                </thead>
                <tbody>
                  {desglose.vidrios.map((vidrio: any, i: number) => (
                    <tr key={i}>
                      <td>{vidrio.nombre}</td>
                      <td>{vidrio.cantidad}</td>
                      <td>{vidrio.ancho.toFixed(2)}"</td>
                      <td>{vidrio.alto.toFixed(2)}"</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </>
  );

  const renderFinanzas = () => {
    const ventas = (registros.ventas || []).reduce(
      (s, r) => s + Number(r.total || 0), 0
    );
    const pagos = (registros.pagos || []).reduce(
      (s, r) => s + Number(r.monto || 0), 0
    );
    const gastos = (registros.gastos || []).reduce(
      (s, r) => s + Number(r.monto || 0), 0
    );

    return (
      <>
        <div style={estilos.encabezado}>
          <div>
            <h2>Finanzas</h2>
            <p>Resumen de los movimientos registrados.</p>
          </div>
        </div>
        <div style={estilos.grid}>
          {tarjeta('Ventas registradas', dinero(ventas))}
          {tarjeta('Pagos recibidos', dinero(pagos))}
          {tarjeta('Gastos registrados', dinero(gastos))}
          {tarjeta('Balance de pagos menos gastos', dinero(pagos - gastos))}
        </div>
        <div style={estilos.panel}>
          <p>
            Este balance se calcula con los pagos recibidos menos los gastos
            registrados. No representa todavía una contabilidad completa.
          </p>
        </div>
      </>
    );
  };

  const renderConfiguracion = () => (
    <>
      <div style={estilos.encabezado}>
        <div>
          <h2>Configuración del negocio</h2>
          <p>Personaliza los datos que aparecerán en tus documentos.</p>
        </div>
      </div>

      <div style={estilos.panel}>
        <h3>Datos del negocio</h3>
        <div style={estilos.formulario}>
          <label style={estilos.campo}>
            Nombre del negocio
            <input
              style={estilos.input}
              value={negocio.nombre}
              onChange={(e) =>
                setNegocio({ ...negocio, nombre: e.target.value })
              }
            />
          </label>
          <label style={estilos.campo}>
            Teléfono
            <input
              style={estilos.input}
              value={negocio.telefono}
              onChange={(e) =>
                setNegocio({ ...negocio, telefono: e.target.value })
              }
            />
          </label>
          <label style={estilos.campo}>
            Dirección
            <input
              style={estilos.input}
              value={negocio.direccion}
              onChange={(e) =>
                setNegocio({ ...negocio, direccion: e.target.value })
              }
            />
          </label>
        </div>

        <div style={{ marginTop: 25 }}>
          <h3>Logo de tu negocio</h3>
          <p style={estilos.descripcion}>
            Selecciona una imagen PNG o JPG. Puedes cambiarla cuando quieras.
          </p>
          <input
            type="file"
            accept="image/png,image/jpeg"
            onChange={(e) => cargarLogo(e.target.files?.[0])}
            style={estilos.inputArchivo}
          />

          {negocio.logo && (
            <div style={{ marginTop: 20 }}>
              <p>Vista previa del logo:</p>
              <img
                src={negocio.logo}
                alt="Logo del negocio"
                style={{
                  maxWidth: 220,
                  maxHeight: 150,
                  objectFit: 'contain',
                  background: '#fff',
                  padding: 12,
                  borderRadius: 8,
                }}
              />
              <div>
                <button
                  style={estilos.botonEliminar}
                  onClick={() => setNegocio({ ...negocio, logo: '' })}
                >
                  Quitar logo
                </button>
              </div>
            </div>
          )}
        </div>

        <button
          style={{ ...estilos.boton, marginTop: 25 }}
          onClick={guardarConfiguracion}
        >
          Guardar configuración
        </button>
      </div>
    </>
  );

  const contenido = () => {
    if (pagina === 'inicio') return renderInicio();
    if (pagina === 'trabajos') return <AdministrarTrabajos />;
    if (pagina === 'p65') return renderP65();
    if (pagina === 'facturacion') return renderFacturacion();
    if (pagina === 'finanzas') return renderFinanzas();
    if (pagina === 'configuracion') return renderConfiguracion();

    if (pagina in MODULOS) {
      return renderModulo(pagina as Modulo);
    }

    return renderInicio();
  };

  return (
    <div style={estilos.app}>
      <aside style={estilos.sidebar}>
        <div style={estilos.marca}>
          <div style={estilos.logoMarca}>N</div>
          <div>
            <strong>Negocio360</strong>
            <small>GESTIÓN DE NEGOCIOS</small>
          </div>
        </div>

        <div style={estilos.menuTitulo}>MENÚ PRINCIPAL</div>

        <nav>
          {MENU.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setPagina(item.id);
                setBusqueda('');
                limpiarFormulario();
                if (item.id === 'trabajos') {
                  setTrabajos(LEER('trabajos', []));
                }
              }}
              style={{
                ...estilos.menuItem,
                ...(pagina === item.id ? estilos.menuActivo : {}),
              }}
            >
              <span style={estilos.icono}>{item.icono}</span>
              {item.nombre}
            </button>
          ))}
        </nav>

        <div style={estilos.sidebarPie}>
          Negocio360 · Versión inicial
        </div>
      </aside>

      <main style={estilos.contenido}>
        <header style={estilos.topbar}>
          <div>
            <strong>{titulo}</strong>
            <small>{negocio.nombre || 'Mi negocio'}</small>
          </div>
          <div style={estilos.usuario}>Administrador</div>
        </header>

        <section style={estilos.pagina}>
          {mensaje && <div style={estilos.mensaje}>{mensaje}</div>}
          {contenido()}
        </section>
      </main>
    </div>
  );
}

const estilos: Record<string, React.CSSProperties> = {
  app: {
    minHeight: '100vh',
    display: 'flex',
    background: '#101116',
    color: '#eeeeef',
    fontFamily: 'Arial, sans-serif',
  },
  sidebar: {
    width: 245,
    minWidth: 245,
    background: '#17191f',
    borderRight: '1px solid #292b33',
    padding: '22px 14px',
    display: 'flex',
    flexDirection: 'column',
    minHeight: '100vh',
    boxSizing: 'border-box',
  },
  marca: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    padding: '5px 8px 28px',
  },
  logoMarca: {
    width: 40,
    height: 40,
    borderRadius: 10,
    background: '#d4a83d',
    color: '#171717',
    display: 'grid',
    placeItems: 'center',
    fontWeight: 900,
    fontSize: 23,
  },
  menuTitulo: {
    color: '#858895',
    fontSize: 10,
    letterSpacing: 1.5,
    padding: '0 10px 12px',
  },
  menuItem: {
    width: '100%',
    border: 0,
    background: 'transparent',
    color: '#b9bbc5',
    textAlign: 'left',
    padding: '12px 10px',
    borderRadius: 7,
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    marginBottom: 3,
    fontSize: 13,
  },
  menuActivo: {
    background: '#343027',
    color: '#e7bd55',
    fontWeight: 700,
  },
  icono: {
    width: 19,
    textAlign: 'center',
    fontSize: 17,
  },
  sidebarPie: {
    marginTop: 'auto',
    padding: '20px 8px 5px',
    color: '#777985',
    fontSize: 11,
  },
  contenido: {
    flex: 1,
    minWidth: 0,
  },
  topbar: {
    minHeight: 68,
    background: '#17191f',
    borderBottom: '1px solid #292b33',
    padding: '12px 28px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    boxSizing: 'border-box',
  },
  usuario: {
    background: '#292b33',
    padding: '9px 14px',
    borderRadius: 20,
    fontSize: 12,
  },
  pagina: {
    padding: 28,
    maxWidth: 1450,
    margin: '0 auto',
  },
  encabezado: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 22,
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
    gap: 15,
    marginBottom: 22,
  },
  tarjeta: {
    background: '#1c1e25',
    border: '1px solid #30323b',
    borderRadius: 10,
    padding: 20,
  },
  tarjetaTitulo: {
    color: '#a4a6b0',
    fontSize: 12,
    marginBottom: 12,
  },
  tarjetaValor: {
    fontSize: 23,
    fontWeight: 700,
    color: '#e7bd55',
  },
  panel: {
    background: '#1c1e25',
    border: '1px solid #30323b',
    borderRadius: 10,
    padding: 22,
    marginBottom: 20,
  },
  formulario: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
    gap: 16,
    margin: '18px 0',
  },
  campo: {
    display: 'flex',
    flexDirection: 'column',
    gap: 8,
    color: '#c4c5cc',
    fontSize: 12,
  },
  input: {
    background: '#12141a',
    color: '#eeeeef',
    border: '1px solid #3b3d47',
    borderRadius: 6,
    padding: '11px 12px',
    outline: 'none',
    width: '100%',
    boxSizing: 'border-box',
  },
  inputArchivo: {
    color: '#c4c5cc',
    marginTop: 10,
  },
  botones: {
    display: 'flex',
    gap: 10,
    marginTop: 15,
    flexWrap: 'wrap',
  },
  boton: {
    background: '#d4a83d',
    color: '#171717',
    border: 0,
    borderRadius: 6,
    padding: '11px 18px',
    fontWeight: 700,
    cursor: 'pointer',
  },
  botonSecundario: {
    background: '#343640',
    color: '#eeeeef',
    border: 0,
    borderRadius: 6,
    padding: '11px 18px',
    cursor: 'pointer',
  },
  botonPequeno: {
    background: '#343640',
    color: '#e7bd55',
    border: 0,
    borderRadius: 5,
    padding: '7px 9px',
    cursor: 'pointer',
    marginRight: 5,
  },
  botonEliminar: {
    background: '#542c30',
    color: '#ffb3b3',
    border: 0,
    borderRadius: 5,
    padding: '7px 9px',
    cursor: 'pointer',
    margin: 5,
  },
  tabla: {
    width: '100%',
    borderCollapse: 'collapse',
    fontSize: 12,
    marginTop: 15,
  },
  filaSeparada: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 15,
    flexWrap: 'wrap',
  },
  vacio: {
    textAlign: 'center',
    padding: 25,
    color: '#999ba5',
  },
  mensaje: {
    background: '#343027',
    border: '1px solid #80672f',
    color: '#f0cf76',
    borderRadius: 7,
    padding: 12,
    marginBottom: 18,
  },
  descripcion: {
    color: '#a4a6b0',
    fontSize: 13,
  },
  lineaFactura: {
    background: '#15171d',
    border: '1px solid #343640',
    borderRadius: 8,
    padding: 16,
    marginBottom: 15,
  },
  resumenPisaje: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: 20,
    padding: 12,
    background: '#292820',
    borderRadius: 6,
    color: '#d9d9d9',
    fontSize: 13,
  },
  totalesDocumento: {
    margin: '20px 0',
    padding: 18,
    background: '#292820',
    borderRadius: 8,
    textAlign: 'right',
  },
};
