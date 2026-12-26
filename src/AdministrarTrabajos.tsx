 
import React, { useEffect, useState } from 'react';

type PrecioColor = {
  color: string;
  precio: number;
};

type Modelo = {
  id: string;
  nombre: string;
  precios: PrecioColor[];
};

type Pieza = {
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
  modelos: Modelo[];
  colores: PrecioColor[];
  desglose: Pieza[];
};

const CLAVE = 'negocio360_trabajos';

const CATEGORIAS = [
  'Correderas',
  'Gabinetes',
  'Puertas de polimetal',
  'Mamparas de baño',
  'Slider',
  'Muro de cortina',
  'Escaleras en acero inoxidable',
  'Plafones',
  'Mesetas',
  'Gavetas',
  'Clósets',
  'Fijos P40',
  'Otros',
];

const UNIDADES = [
  'unidad',
  'pie lineal',
  'pie cuadrado',
  'metro lineal',
  'metro cuadrado',
  'trabajo',
];

const leerTrabajos = (): Trabajo[] => {
  try {
    const guardado = localStorage.getItem(CLAVE);
    if (guardado) return JSON.parse(guardado);
  } catch {
    // Se utilizará una lista vacía si los datos no pueden leerse.
  }

  return CATEGORIAS
    .filter((categoria) => categoria !== 'Otros')
    .map((categoria) => ({
      id: crypto.randomUUID(),
      nombre: categoria,
      categoria,
      unidad: 'unidad',
      modelos: [],
      colores: [],
      desglose: [],
    }));
};

const guardarTrabajos = (trabajos: Trabajo[]) => {
  localStorage.setItem(CLAVE, JSON.stringify(trabajos));
};

const nuevoTrabajo = (): Trabajo => ({
  id: crypto.randomUUID(),
  nombre: '',
  categoria: 'Otros',
  unidad: 'unidad',
  modelos: [],
  colores: [],
  desglose: [],
});

const nuevaPieza = (): Pieza => ({
  id: crypto.randomUUID(),
  nombre: '',
  cantidad: 1,
  medida: '',
  unidad: 'unidad',
  observacion: '',
});

const nuevoModelo = (): Modelo => ({
  id: crypto.randomUUID(),
  nombre: '',
  precios: [],
});

const dinero = (valor: number) =>
  new Intl.NumberFormat('es-DO', {
    style: 'currency',
    currency: 'DOP',
  }).format(Number(valor) || 0);

const estilos: Record<string, React.CSSProperties> = {
  panel: {
    background: '#1c1e25',
    border: '1px solid #30323b',
    borderRadius: 10,
    padding: 20,
    marginBottom: 20,
  },
  input: {
    width: '100%',
    boxSizing: 'border-box',
    background: '#12141a',
    color: '#eeeeef',
    border: '1px solid #3b3d47',
    borderRadius: 6,
    padding: '11px 12px',
  },
  campo: {
    display: 'flex',
    flexDirection: 'column',
    gap: 7,
    color: '#c4c5cc',
    fontSize: 12,
  },
  formulario: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
    gap: 14,
    margin: '16px 0',
  },
  boton: {
    background: '#d4a83d',
    color: '#171717',
    border: 0,
    borderRadius: 6,
    padding: '10px 16px',
    fontWeight: 700,
    cursor: 'pointer',
  },
  secundario: {
    background: '#343640',
    color: '#eeeeef',
    border: 0,
    borderRadius: 6,
    padding: '10px 14px',
    cursor: 'pointer',
  },
  borrar: {
    background: '#542c30',
    color: '#ffb3b3',
    border: 0,
    borderRadius: 5,
    padding: '7px 10px',
    cursor: 'pointer',
  },
  tabla: {
    width: '100%',
    borderCollapse: 'collapse',
    fontSize: 12,
    marginTop: 12,
  },
  fila: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 10,
  },
  etiqueta: {
    color: '#e7bd55',
    fontSize: 12,
    fontWeight: 700,
  },
};

export default function AdministrarTrabajos() {
  const [trabajos, setTrabajos] = useState<Trabajo[]>([]);
  const [trabajoActual, setTrabajoActual] = useState('');
  const [nombre, setNombre] = useState('');
  const [categoria, setCategoria] = useState('Otros');
  const [unidad, setUnidad] = useState('unidad');
  const [filtro, setFiltro] = useState('');
  const [mensaje, setMensaje] = useState('');

  const [color, setColor] = useState('');
  const [precio, setPrecio] = useState('');

  const [modeloNombre, setModeloNombre] = useState('');
  const [modeloSeleccionado, setModeloSeleccionado] = useState('');

  const [pieza, setPieza] = useState<Pieza>(nuevaPieza());

  useEffect(() => {
    const datos = leerTrabajos();
    setTrabajos(datos);
  }, []);

  const notificar = (texto: string) => {
    setMensaje(texto);
    window.setTimeout(() => setMensaje(''), 3000);
  };

  const persistir = (lista: Trabajo[]) => {
    setTrabajos(lista);
    guardarTrabajos(lista);
  };

  const actual = trabajos.find((t) => t.id === trabajoActual);

  const actualizarTrabajo = (
    id: string,
    cambios: Partial<Trabajo>
  ) => {
    persistir(
      trabajos.map((t) => t.id === id ? { ...t, ...cambios } : t)
    );
  };

  const agregarTrabajo = () => {
    if (!nombre.trim()) {
      notificar('Escribe el nombre del trabajo.');
      return;
    }

    const existe = trabajos.some(
      (t) => t.nombre.toLowerCase() === nombre.trim().toLowerCase()
    );

    if (existe) {
      notificar('Ya existe un trabajo con ese nombre.');
      return;
    }

    const nuevo: Trabajo = {
      ...nuevoTrabajo(),
      nombre: nombre.trim(),
      categoria,
      unidad,
    };

    persistir([...trabajos, nuevo]);
    setTrabajoActual(nuevo.id);
    setNombre('');
    notificar('Trabajo creado correctamente.');
  };

  const eliminarTrabajo = (id: string) => {
    if (!window.confirm('¿Eliminar este trabajo y toda su configuración?')) return;

    persistir(trabajos.filter((t) => t.id !== id));

    if (trabajoActual === id) {
      setTrabajoActual('');
    }

    notificar('Trabajo eliminado.');
  };

  const agregarColorGeneral = () => {
    if (!actual || !color.trim() || precio === '') {
      notificar('Escribe el color y su precio.');
      return;
    }

    const nuevo: PrecioColor = {
      color: color.trim(),
      precio: Number(precio),
    };

    actualizarTrabajo(actual.id, {
      colores: [...actual.colores, nuevo],
    });

    setColor('');
    setPrecio('');
    notificar('Precio agregado al trabajo.');
  };

  const eliminarColorGeneral = (indice: number) => {
    if (!actual) return;

    actualizarTrabajo(actual.id, {
      colores: actual.colores.filter((_, i) => i !== indice),
    });
  };

  const agregarModelo = () => {
    if (!actual || !modeloNombre.trim()) {
      notificar('Escribe el nombre del modelo.');
      return;
    }

    const nuevo = {
      ...nuevoModelo(),
      nombre: modeloNombre.trim(),
    };

    actualizarTrabajo(actual.id, {
      modelos: [...actual.modelos, nuevo],
    });

    setModeloSeleccionado(nuevo.id);
    setModeloNombre('');
    notificar('Modelo agregado.');
  };

  const actualizarModelo = (
    modeloId: string,
    cambios: Partial<Modelo>
  ) => {
    if (!actual) return;

    actualizarTrabajo(actual.id, {
      modelos: actual.modelos.map((m) =>
        m.id === modeloId ? { ...m, ...cambios } : m
      ),
    });
  };

  const eliminarModelo = (modeloId: string) => {
    if (!actual) return;
    if (!window.confirm('¿Eliminar este modelo y sus precios?')) return;

    actualizarTrabajo(actual.id, {
      modelos: actual.modelos.filter((m) => m.id !== modeloId),
    });

    if (modeloSeleccionado === modeloId) {
      setModeloSeleccionado('');
    }
  };

  const agregarPrecioModelo = () => {
    if (!modeloActual || !color.trim() || precio === '') {
      notificar('Selecciona un modelo e introduce color y precio.');
      return;
    }

    actualizarModelo(modeloActual.id, {
      precios: [
        ...modeloActual.precios,
        { color: color.trim(), precio: Number(precio) },
      ],
    });

    setColor('');
    setPrecio('');
    notificar('Precio agregado al modelo.');
  };

  const modeloActual = actual?.modelos.find(
    (m) => m.id === modeloSeleccionado
  );

  const eliminarPrecioModelo = (indice: number) => {
    if (!modeloActual) return;

    actualizarModelo(modeloActual.id, {
      precios: modeloActual.precios.filter((_, i) => i !== indice),
    });
  };

  const agregarPieza = () => {
    if (!actual || !pieza.nombre.trim()) {
      notificar('Escribe el nombre de la pieza.');
      return;
    }

    if (pieza.cantidad <= 0) {
      notificar('La cantidad debe ser mayor que cero.');
      return;
    }

    actualizarTrabajo(actual.id, {
      desglose: [...actual.desglose, { ...pieza }],
    });

    setPieza(nuevaPieza());
    notificar('Pieza agregada al desglose.');
  };

  const actualizarPieza = (
    piezaId: string,
    cambios: Partial<Pieza>
  ) => {
    if (!actual) return;

    actualizarTrabajo(actual.id, {
      desglose: actual.desglose.map((p) =>
        p.id === piezaId ? { ...p, ...cambios } : p
      ),
    });
  };

  const eliminarPieza = (piezaId: string) => {
    if (!actual) return;

    actualizarTrabajo(actual.id, {
      desglose: actual.desglose.filter((p) => p.id !== piezaId),
    });
  };

  const filtrados = trabajos.filter((t) =>
    `${t.nombre} ${t.categoria}`.toLowerCase().includes(filtro.toLowerCase())
  );

  return (
    <div>
      <div style={{ marginBottom: 22 }}>
        <h2>Administrar trabajos y desgloses</h2>
        <p style={{ color: '#a4a6b0' }}>
          Crea tus trabajos, configura modelos, precios y las piezas de cada desglose.
          Los cambios se guardan automáticamente.
        </p>
      </div>

      {mensaje && (
        <div style={{
          background: '#343027',
          border: '1px solid #80672f',
          color: '#f0cf76',
          borderRadius: 7,
          padding: 12,
          marginBottom: 18,
        }}>
          {mensaje}
        </div>
      )}

      <div style={estilos.panel}>
        <h3>Crear un trabajo nuevo</h3>

        <div style={estilos.formulario}>
          <label style={estilos.campo}>
            Nombre del trabajo
            <input
              style={estilos.input}
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              placeholder="Ej. Gabinete de cocina"
            />
          </label>

          <label style={estilos.campo}>
            Categoría
            <select
              style={estilos.input}
              value={categoria}
              onChange={(e) => setCategoria(e.target.value)}
            >
              {CATEGORIAS.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </label>

          <label style={estilos.campo}>
            Unidad de cobro
            <select
              style={estilos.input}
              value={unidad}
              onChange={(e) => setUnidad(e.target.value)}
            >
              {UNIDADES.map((u) => (
                <option key={u} value={u}>{u}</option>
              ))}
            </select>
          </label>
        </div>

        <button style={estilos.boton} onClick={agregarTrabajo}>
          + Crear trabajo
        </button>
      </div>

      <div style={estilos.panel}>
        <div style={estilos.fila}>
          <h3>Trabajos registrados ({trabajos.length})</h3>
          <input
            style={{ ...estilos.input, maxWidth: 260 }}
            placeholder="Buscar trabajo..."
            value={filtro}
            onChange={(e) => setFiltro(e.target.value)}
          />
        </div>

        <div style={estilos.formulario}>
          <label style={estilos.campo}>
            Seleccionar trabajo para administrar
            <select
              style={estilos.input}
              value={trabajoActual}
              onChange={(e) => {
                setTrabajoActual(e.target.value);
                setModeloSeleccionado('');
                setColor('');
                setPrecio('');
              }}
            >
              <option value="">Selecciona un trabajo</option>
              {filtrados.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.nombre} — {t.categoria}
                </option>
              ))}
            </select>
          </label>
        </div>

        {actual && (
          <button
            style={estilos.borrar}
            onClick={() => eliminarTrabajo(actual.id)}
          >
            Eliminar trabajo seleccionado
          </button>
        )}

        {!actual && (
          <p style={{ color: '#999ba5' }}>
            Selecciona un trabajo para configurar sus piezas, modelos y precios.
          </p>
        )}
      </div>

      {actual && (
        <>
          <div style={estilos.panel}>
            <h3>Configuración del trabajo</h3>

            <div style={estilos.formulario}>
              <label style={estilos.campo}>
                Nombre
                <input
                  style={estilos.input}
                  value={actual.nombre}
                  onChange={(e) =>
                    actualizarTrabajo(actual.id, { nombre: e.target.value })
                  }
                />
              </label>

              <label style={estilos.campo}>
                Categoría
                <select
                  style={estilos.input}
                  value={actual.categoria}
                  onChange={(e) =>
                    actualizarTrabajo(actual.id, { categoria: e.target.value })
                  }
                >
                  {CATEGORIAS.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </label>

              <label style={estilos.campo}>
                Unidad de cobro
                <select
                  style={estilos.input}
                  value={actual.unidad}
                  onChange={(e) =>
                    actualizarTrabajo(actual.id, { unidad: e.target.value })
                  }
                >
                  {UNIDADES.map((u) => (
                    <option key={u} value={u}>{u}</option>
                  ))}
                </select>
              </label>
            </div>
          </div>

          <div style={estilos.panel}>
            <h3>Desglose manual de piezas</h3>
            <p style={{ color: '#a4a6b0', fontSize: 13 }}>
              Introduce las piezas que componen este trabajo. La medida es
              informativa y puedes escribirla manualmente, por ejemplo: 35",
              72", 35 × 72" o según corresponda.
            </p>

            <div style={estilos.formulario}>
              <label style={estilos.campo}>
                Nombre de la pieza
                <input
                  style={estilos.input}
                  value={pieza.nombre}
                  onChange={(e) =>
                    setPieza({ ...pieza, nombre: e.target.value })
                  }
                  placeholder="Ej. Cabezal"
                />
              </label>

              <label style={estilos.campo}>
                Cantidad
                <input
                  type="number"
                  min="1"
                  style={estilos.input}
                  value={pieza.cantidad}
                  onChange={(e) =>
                    setPieza({ ...pieza, cantidad: Number(e.target.value) })
                  }
                />
              </label>

              <label style={estilos.campo}>
                Medida
                <input
                  style={estilos.input}
                  value={pieza.medida}
                  onChange={(e) =>
                    setPieza({ ...pieza, medida: e.target.value })
                  }
                  placeholder={'Ej. 35"'}
                />
              </label>

              <label style={estilos.campo}>
                Unidad
                <select
                  style={estilos.input}
                  value={pieza.unidad}
                  onChange={(e) =>
                    setPieza({ ...pieza, unidad: e.target.value })
                  }
                >
                  {UNIDADES.map((u) => (
                    <option key={u} value={u}>{u}</option>
                  ))}
                </select>
              </label>

              <label style={estilos.campo}>
                Observación
                <input
                  style={estilos.input}
                  value={pieza.observacion}
                  onChange={(e) =>
                    setPieza({ ...pieza, observacion: e.target.value })
                  }
                  placeholder="Opcional"
                />
              </label>
            </div>

            <button style={estilos.boton} onClick={agregarPieza}>
              + Agregar pieza
            </button>

            <div style={{ overflowX: 'auto' }}>
              <table style={estilos.tabla}>
                <thead>
                  <tr>
                    <th style={estilos.etiqueta}>Pieza</th>
                    <th style={estilos.etiqueta}>Cantidad</th>
                    <th style={estilos.etiqueta}>Medida</th>
                    <th style={estilos.etiqueta}>Unidad</th>
                    <th style={estilos.etiqueta}>Observación</th>
                    <th style={estilos.etiqueta}>Acción</th>
                  </tr>
                </thead>
                <tbody>
                  {actual.desglose.map((p) => (
                    <tr key={p.id}>
                      <td>
                        <input
                          style={estilos.input}
                          value={p.nombre}
                          onChange={(e) =>
                            actualizarPieza(p.id, { nombre: e.target.value })
                          }
                        />
                      </td>
                      <td>
                        <input
                          type="number"
                          min="1"
                          style={{ ...estilos.input, width: 75 }}
                          value={p.cantidad}
                          onChange={(e) =>
                            actualizarPieza(p.id, {
                              cantidad: Number(e.target.value),
                            })
                          }
                        />
                      </td>
                      <td>
                        <input
                          style={{ ...estilos.input, minWidth: 90 }}
                          value={p.medida}
                          onChange={(e) =>
                            actualizarPieza(p.id, { medida: e.target.value })
                          }
                        />
                      </td>
                      <td>{p.unidad}</td>
                      <td>{p.observacion}</td>
                      <td>
                        <button
                          style={estilos.borrar}
                          onClick={() => eliminarPieza(p.id)}
                        >
                          Borrar
                        </button>
                      </td>
                    </tr>
                  ))}
                  {actual.desglose.length === 0 && (
                    <tr>
                      <td colSpan={6} style={{ padding: 15, color: '#999ba5' }}>
                        Todavía no has agregado piezas a este desglose.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div style={estilos.panel}>
            <h3>Precios generales por color</h3>
            <p style={{ color: '#a4a6b0', fontSize: 13 }}>
              Se utilizan cuando el trabajo no necesita un precio distinto por modelo.
            </p>

            <div style={estilos.formulario}>
              <label style={estilos.campo}>
                Color
                <input
                  style={estilos.input}
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  placeholder="Ej. Blanco"
                />
              </label>
              <label style={estilos.campo}>
                Precio (RD$)
                <input
                  type="number"
                  min="0"
                  style={estilos.input}
                  value={precio}
                  onChange={(e) => setPrecio(e.target.value)}
                />
              </label>
            </div>

            <button style={estilos.boton} onClick={agregarColorGeneral}>
              + Agregar color y precio
            </button>

            {actual.colores.length > 0 ? (
              <table style={estilos.tabla}>
                <thead>
                  <tr>
                    <th style={estilos.etiqueta}>Color</th>
                    <th style={estilos.etiqueta}>Precio</th>
                    <th style={estilos.etiqueta}>Acción</th>
                  </tr>
                </thead>
                <tbody>
                  {actual.colores.map((c, i) => (
                    <tr key={`${c.color}-${i}`}>
                      <td>{c.color}</td>
                      <td>{dinero(c.precio)}</td>
                      <td>
                        <button
                          style={estilos.borrar}
                          onClick={() => eliminarColorGeneral(i)}
                        >
                          Borrar
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p style={{ color: '#999ba5' }}>
                No hay colores con precios generales configurados.
              </p>
            )}
          </div>

          <div style={estilos.panel}>
            <h3>Modelos del trabajo</h3>

            <div style={estilos.formulario}>
              <label style={estilos.campo}>
                Nombre del modelo
                <input
                  style={estilos.input}
                  value={modeloNombre}
                  onChange={(e) => setModeloNombre(e.target.value)}
                  placeholder="Ej. Modelo moderno"
                />
              </label>
            </div>

            <button style={estilos.boton} onClick={agregarModelo}>
              + Agregar modelo
            </button>

            {actual.modelos.length > 0 && (
              <div style={estilos.formulario}>
                <label style={estilos.campo}>
                  Seleccionar modelo
                  <select
                    style={estilos.input}
                    value={modeloSeleccionado}
                    onChange={(e) => setModeloSeleccionado(e.target.value)}
                  >
                    <option value="">Selecciona un modelo</option>
                    {actual.modelos.map((m) => (
                      <option key={m.id} value={m.id}>{m.nombre}</option>
                    ))}
                  </select>
                </label>
              </div>
            )}

            {modeloActual && (
              <div style={{
                background: '#15171d',
                padding: 16,
                borderRadius: 8,
                marginTop: 15,
              }}>
                <div style={estilos.fila}>
                  <h4>{modeloActual.nombre}</h4>
                  <button
                    style={estilos.borrar}
                    onClick={() => eliminarModelo(modeloActual.id)}
                  >
                    Eliminar modelo
                  </button>
                </div>

                <label style={estilos.campo}>
                  Cambiar nombre del modelo
                  <input
                    style={estilos.input}
                    value={modeloActual.nombre}
                    onChange={(e) =>
                      actualizarModelo(modeloActual.id, {
                        nombre: e.target.value,
                      })
                    }
                  />
                </label>

                <h4>Precios por color de este modelo</h4>

                <div style={estilos.formulario}>
                  <label style={estilos.campo}>
                    Color
                    <input
                      style={estilos.input}
                      value={color}
                      onChange={(e) => setColor(e.target.value)}
                      placeholder="Ej. Negro"
                    />
                  </label>
                  <label style={estilos.campo}>
                    Precio (RD$)
                    <input
                      type="number"
                      min="0"
                      style={estilos.input}
                      value={precio}
                      onChange={(e) => setPrecio(e.target.value)}
                    />
                  </label>
                </div>

                <button style={estilos.boton} onClick={agregarPrecioModelo}>
                  + Agregar precio al modelo
                </button>

                {modeloActual.precios.length > 0 ? (
                  <table style={estilos.tabla}>
                    <thead>
                      <tr>
                        <th style={estilos.etiqueta}>Color</th>
                        <th style={estilos.etiqueta}>Precio</th>
                        <th style={estilos.etiqueta}>Acción</th>
                      </tr>
                    </thead>
                    <tbody>
                      {modeloActual.precios.map((p, i) => (
                        <tr key={`${p.color}-${i}`}>
                          <td>{p.color}</td>
                          <td>{dinero(p.precio)}</td>
                          <td>
                            <button
                              style={estilos.borrar}
                              onClick={() => eliminarPrecioModelo(i)}
                            >
                              Borrar
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <p style={{ color: '#999ba5' }}>
                    Este modelo todavía no tiene precios por color.
                  </p>
                )}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
