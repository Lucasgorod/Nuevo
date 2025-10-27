import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSocket } from '../contexts/SocketContext';
import { useSesionStore } from '../hooks/useSesionStore';
import { Cronometro } from '../components/Cronometro';
import { Hemiciclo } from '../components/Hemiciclo';
import { PanelPresidente } from '../components/PanelPresidente';
import { FileText, Download } from 'lucide-react';
import axios from 'axios';
import { Sesion, Pregunta, EstadoSesion, TIEMPOS_REGLAMENTARIOS } from '../types/types';

export const SesionPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { socket, connected } = useSocket();
  const {
    sesion,
    preguntaActual,
    tiempoRestante,
    cronometroActivo,
    setSesion,
    setPreguntaActual,
    setTiempoRestante,
    setCronometroActivo,
    agregarIntervencion,
    agregarLlamada
  } = useSesionStore();

  const [mostrarDiario, setMostrarDiario] = useState(false);
  const [mostrarActa, setMostrarActa] = useState(false);
  const [diarioSesiones, setDiarioSesiones] = useState('');
  const [acta, setActa] = useState('');

  // Cargar sesión inicial
  useEffect(() => {
    if (!id) return;

    const cargarSesion = async () => {
      try {
        const response = await axios.get(`/api/sesiones/${id}`);
        if (response.data.success) {
          setSesion(response.data.data);
        }
      } catch (error) {
        console.error('Error al cargar sesión:', error);
      }
    };

    cargarSesion();
  }, [id, setSesion]);

  // Conectar a WebSocket
  useEffect(() => {
    if (!socket || !connected || !id) return;

    socket.emit('join-session', id);

    // Escuchar eventos
    socket.on('session-state', (sesionData: Sesion) => {
      setSesion(sesionData);
    });

    socket.on('session-started', (sesionData: Sesion) => {
      setSesion(sesionData);
    });

    socket.on('question-started', (pregunta: Pregunta) => {
      setPreguntaActual(pregunta);
      setTiempoRestante(TIEMPOS_REGLAMENTARIOS.preguntaOral.exposicionDiputado);
      setCronometroActivo(true);
    });

    socket.on('turn-changed', ({ turno, sesion: sesionActualizada }: { turno: any; sesion: Sesion }) => {
      setSesion(sesionActualizada);
      if (turno) {
        setTiempoRestante(TIEMPOS_REGLAMENTARIOS.preguntaOral.exposicionDiputado);
      } else {
        setCronometroActivo(false);
      }
    });

    socket.on('intervention-registered', (intervencion: any) => {
      agregarIntervencion(intervencion);
    });

    socket.on('order-called', (llamada: any) => {
      agregarLlamada(llamada);
    });

    socket.on('session-ended', (sesionData: Sesion) => {
      setSesion(sesionData);
      setCronometroActivo(false);
      alert('La sesión ha finalizado');
    });

    return () => {
      socket.off('session-state');
      socket.off('session-started');
      socket.off('question-started');
      socket.off('turn-changed');
      socket.off('intervention-registered');
      socket.off('order-called');
      socket.off('session-ended');
      socket.emit('leave-session', id);
    };
  }, [socket, connected, id]);

  const handleIniciarSesion = () => {
    if (!socket || !id) return;
    socket.emit('start-session', id);
  };

  const handleSiguientePregunta = () => {
    if (!socket || !id) return;
    socket.emit('next-question', id);
  };

  const handleSiguienteTurno = () => {
    if (!socket || !id || !preguntaActual) return;
    socket.emit('next-turn', { sesionId: id, preguntaId: preguntaActual.id });
  };

  const handlePreguntaDecaida = (preguntaId: string, motivo: string) => {
    if (!socket || !id) return;
    socket.emit('question-declined', { sesionId: id, preguntaId, motivo });
  };

  const handleLlamadaOrden = (participanteId: string, tipo: 'orden' | 'cuestion', motivo: string) => {
    if (!socket || !id) return;
    socket.emit('call-to-order', {
      sesionId: id,
      data: { participanteId, tipo, motivo }
    });
  };

  const handleFinalizarSesion = () => {
    if (!socket || !id) return;
    if (window.confirm('¿Está seguro de que desea finalizar la sesión?')) {
      socket.emit('end-session', id);
    }
  };

  const handleGenerarDiario = async () => {
    try {
      const response = await axios.get(`/api/sesiones/${id}/diario-sesiones`);
      if (response.data.success) {
        setDiarioSesiones(response.data.data);
        setMostrarDiario(true);
      }
    } catch (error) {
      console.error('Error al generar diario:', error);
    }
  };

  const handleGenerarActa = async () => {
    try {
      const response = await axios.get(`/api/sesiones/${id}/acta`);
      if (response.data.success) {
        setActa(response.data.data);
        setMostrarActa(true);
      }
    } catch (error) {
      console.error('Error al generar acta:', error);
    }
  };

  const handleDescargarDocumento = (contenido: string, nombre: string) => {
    const blob = new Blob([contenido], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = nombre;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!sesion) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-congreso-azul mx-auto mb-4"></div>
          <p className="text-gray-600">Cargando sesión...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 py-8">
      <div className="container mx-auto px-4 space-y-6">
        {/* Encabezado */}
        <div className="bg-congreso-azul text-white p-6 rounded-lg shadow-lg">
          <h1 className="text-3xl font-bold mb-2">
            Sesión de Control al Gobierno
          </h1>
          <p className="text-congreso-oro">
            {sesion.fecha ? new Date(sesion.fecha).toLocaleDateString('es-ES', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric'
            }) : 'Fecha no especificada'}
          </p>
          <div className="mt-2 flex items-center space-x-4 text-sm">
            <span>Estado: <strong>{sesion.estado}</strong></span>
            <span>•</span>
            <span>
              Pregunta {sesion.preguntaActualIndex + 1} de {sesion.preguntas.length}
            </span>
            {!connected && (
              <>
                <span>•</span>
                <span className="text-red-300">⚠️ Desconectado</span>
              </>
            )}
          </div>
        </div>

        {/* Cronómetro */}
        {sesion.estado === EstadoSesion.EN_CURSO && preguntaActual && (
          <div className="bg-white p-6 rounded-lg shadow-lg">
            <Cronometro
              tiempoInicial={tiempoRestante}
              activo={cronometroActivo}
              onTiempoAgotado={() => {
                alert('Se ha agotado el tiempo. Señoría, se retira la palabra.');
                setCronometroActivo(false);
              }}
              onTick={(tiempo) => {
                setTiempoRestante(tiempo);
                if (socket && id && preguntaActual) {
                  socket.emit('timer-update', {
                    sesionId: id,
                    preguntaId: preguntaActual.id,
                    tiempo
                  });
                }
              }}
              avisoAmarillo={TIEMPOS_REGLAMENTARIOS.preguntaOral.avisoAmarillo}
              avisoNaranja={TIEMPOS_REGLAMENTARIOS.preguntaOral.avisoNaranja}
            />
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Panel del Presidente */}
          <PanelPresidente
            sesion={sesion}
            preguntaActual={preguntaActual}
            participantes={sesion.participantes}
            onIniciarSesion={handleIniciarSesion}
            onSiguientePregunta={handleSiguientePregunta}
            onSiguienteTurno={handleSiguienteTurno}
            onPreguntaDecaida={handlePreguntaDecaida}
            onLlamadaOrden={handleLlamadaOrden}
            onFinalizarSesion={handleFinalizarSesion}
          />

          {/* Orden del Día */}
          <div className="bg-white p-6 rounded-lg shadow-lg">
            <h2 className="text-xl font-bold text-congreso-azul mb-4 flex items-center">
              <FileText className="mr-2" />
              Orden del Día
            </h2>
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {sesion.preguntas.map((pregunta, index) => (
                <div
                  key={pregunta.id}
                  className={`p-3 rounded-lg border ${
                    index === sesion.preguntaActualIndex
                      ? 'bg-blue-100 border-blue-500'
                      : pregunta.estado === 'completada'
                      ? 'bg-green-50 border-green-300'
                      : pregunta.estado === 'decaida'
                      ? 'bg-red-50 border-red-300'
                      : 'bg-gray-50 border-gray-300'
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="font-semibold text-sm">
                        Pregunta #{pregunta.numero}
                      </div>
                      <div className="text-xs text-gray-600 mt-1">
                        {pregunta.diputadoNombre} ({pregunta.grupoParlamentario})
                      </div>
                      <div className="text-xs text-gray-500 mt-1">
                        → {pregunta.destinatario}
                      </div>
                    </div>
                    <div className={`px-2 py-1 rounded text-xs font-semibold ${
                      pregunta.estado === 'completada'
                        ? 'bg-green-600 text-white'
                        : pregunta.estado === 'en_curso'
                        ? 'bg-blue-600 text-white'
                        : pregunta.estado === 'decaida'
                        ? 'bg-red-600 text-white'
                        : 'bg-gray-400 text-white'
                    }`}>
                      {pregunta.estado}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Hemiciclo */}
        <Hemiciclo participantes={sesion.participantes} />

        {/* Documentación */}
        {sesion.estado === EstadoSesion.FINALIZADA && (
          <div className="bg-white p-6 rounded-lg shadow-lg">
            <h2 className="text-xl font-bold text-congreso-azul mb-4">Documentación</h2>
            <div className="flex space-x-4">
              <button
                onClick={handleGenerarDiario}
                className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg flex items-center transition"
              >
                <FileText className="mr-2" size={18} />
                Generar Diario de Sesiones
              </button>
              <button
                onClick={handleGenerarActa}
                className="bg-green-600 hover:bg-green-700 text-white font-semibold py-2 px-4 rounded-lg flex items-center transition"
              >
                <FileText className="mr-2" size={18} />
                Generar Acta
              </button>
            </div>
          </div>
        )}

        {/* Modal Diario de Sesiones */}
        {mostrarDiario && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[80vh] overflow-hidden">
              <div className="p-6 border-b">
                <h2 className="text-2xl font-bold">Diario de Sesiones</h2>
              </div>
              <div className="p-6 overflow-y-auto max-h-96">
                <pre className="whitespace-pre-wrap text-sm font-mono">{diarioSesiones}</pre>
              </div>
              <div className="p-6 border-t flex justify-end space-x-3">
                <button
                  onClick={() => handleDescargarDocumento(diarioSesiones, 'diario-sesiones.txt')}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg flex items-center"
                >
                  <Download className="mr-2" size={18} />
                  Descargar
                </button>
                <button
                  onClick={() => setMostrarDiario(false)}
                  className="bg-gray-300 hover:bg-gray-400 text-gray-700 font-semibold py-2 px-4 rounded-lg"
                >
                  Cerrar
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Modal Acta */}
        {mostrarActa && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[80vh] overflow-hidden">
              <div className="p-6 border-b">
                <h2 className="text-2xl font-bold">Acta de la Sesión</h2>
              </div>
              <div className="p-6 overflow-y-auto max-h-96">
                <pre className="whitespace-pre-wrap text-sm font-mono">{acta}</pre>
              </div>
              <div className="p-6 border-t flex justify-end space-x-3">
                <button
                  onClick={() => handleDescargarDocumento(acta, 'acta-sesion.txt')}
                  className="bg-green-600 hover:bg-green-700 text-white font-semibold py-2 px-4 rounded-lg flex items-center"
                >
                  <Download className="mr-2" size={18} />
                  Descargar
                </button>
                <button
                  onClick={() => setMostrarActa(false)}
                  className="bg-gray-300 hover:bg-gray-400 text-gray-700 font-semibold py-2 px-4 rounded-lg"
                >
                  Cerrar
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
