import React, { useState } from 'react';
import { Pregunta, Participante, EstadoSesion, TurnoIntervencion } from '../types/types';
import { Play, Pause, SkipForward, Flag, AlertTriangle, FileText, Check } from 'lucide-react';
import { clsx } from 'clsx';

interface PanelPresidenteProps {
  sesion: {
    id: string;
    estado: EstadoSesion;
    preguntaActualIndex: number;
    preguntas: Pregunta[];
  } | null;
  preguntaActual: Pregunta | null;
  participantes: Participante[];
  onIniciarSesion: () => void;
  onSiguientePregunta: () => void;
  onSiguienteTurno: () => void;
  onPreguntaDecaida: (preguntaId: string, motivo: string) => void;
  onLlamadaOrden: (participanteId: string, tipo: 'orden' | 'cuestion', motivo: string) => void;
  onFinalizarSesion: () => void;
}

export const PanelPresidente: React.FC<PanelPresidenteProps> = ({
  sesion,
  preguntaActual,
  participantes,
  onIniciarSesion,
  onSiguientePregunta,
  onSiguienteTurno,
  onPreguntaDecaida,
  onLlamadaOrden,
  onFinalizarSesion
}) => {
  const [mostrarLlamada, setMostrarLlamada] = useState(false);
  const [participanteSeleccionado, setParticipanteSeleccionado] = useState('');
  const [tipoLlamada, setTipoLlamada] = useState<'orden' | 'cuestion'>('orden');
  const [motivoLlamada, setMotivoLlamada] = useState('');

  const handleLlamada = () => {
    if (!participanteSeleccionado || !motivoLlamada) return;

    onLlamadaOrden(participanteSeleccionado, tipoLlamada, motivoLlamada);
    setMostrarLlamada(false);
    setParticipanteSeleccionado('');
    setMotivoLlamada('');
  };

  const obtenerNombreTurno = (turno?: TurnoIntervencion): string => {
    if (!turno) return 'Sin turno activo';

    const nombres: Record<TurnoIntervencion, string> = {
      [TurnoIntervencion.EXPOSICION_DIPUTADO]: 'Exposición del Diputado',
      [TurnoIntervencion.RESPUESTA_GOBIERNO]: 'Respuesta del Gobierno',
      [TurnoIntervencion.REPLICA_DIPUTADO]: 'Réplica del Diputado',
      [TurnoIntervencion.DUPLICA_GOBIERNO]: 'Dúplica del Gobierno',
      [TurnoIntervencion.POSICION_GRUPO]: 'Posición del Grupo'
    };

    return nombres[turno];
  };

  if (!sesion) {
    return (
      <div className="bg-white p-6 rounded-lg shadow-lg">
        <p className="text-gray-500 text-center">No hay sesión activa</p>
      </div>
    );
  }

  return (
    <div className="bg-white p-6 rounded-lg shadow-lg space-y-6">
      <div className="border-b pb-4">
        <h2 className="text-2xl font-bold text-congreso-azul flex items-center">
          <Flag className="mr-2" />
          Panel de Control del Presidente
        </h2>
        <p className="text-sm text-gray-600 mt-1">
          Estado: <span className="font-semibold">{sesion.estado}</span>
        </p>
      </div>

      {/* Información de la pregunta actual */}
      {preguntaActual && (
        <div className="bg-blue-50 p-4 rounded-lg border-l-4 border-blue-500">
          <h3 className="font-bold text-lg mb-2">Pregunta Actual #{preguntaActual.numero}</h3>
          <div className="space-y-1 text-sm">
            <p><span className="font-semibold">Diputado:</span> {preguntaActual.diputadoNombre} ({preguntaActual.grupoParlamentario})</p>
            <p><span className="font-semibold">Destinatario:</span> {preguntaActual.destinatario}</p>
            <p><span className="font-semibold">Turno actual:</span> {obtenerNombreTurno(preguntaActual.turnoActual)}</p>
            <p className="mt-2 italic text-gray-700">"{preguntaActual.texto}"</p>
          </div>
        </div>
      )}

      {/* Controles principales */}
      <div className="grid grid-cols-2 gap-3">
        {sesion.estado === EstadoSesion.PREPARACION && (
          <button
            onClick={onIniciarSesion}
            className="col-span-2 bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-6 rounded-lg flex items-center justify-center transition"
          >
            <Play className="mr-2" size={20} />
            Iniciar Sesión
          </button>
        )}

        {sesion.estado === EstadoSesion.EN_CURSO && (
          <>
            {preguntaActual && (
              <button
                onClick={onSiguienteTurno}
                className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-4 rounded-lg flex items-center justify-center transition"
              >
                <SkipForward className="mr-2" size={18} />
                Siguiente Turno
              </button>
            )}

            <button
              onClick={onSiguientePregunta}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 px-4 rounded-lg flex items-center justify-center transition"
            >
              <SkipForward className="mr-2" size={18} />
              Siguiente Pregunta
            </button>

            {preguntaActual && (
              <button
                onClick={() => onPreguntaDecaida(preguntaActual.id, 'Diputado ausente del hemiciclo')}
                className="bg-yellow-600 hover:bg-yellow-700 text-white font-semibold py-3 px-4 rounded-lg flex items-center justify-center transition"
              >
                <AlertTriangle className="mr-2" size={18} />
                Pregunta Decaída
              </button>
            )}

            <button
              onClick={() => setMostrarLlamada(!mostrarLlamada)}
              className="bg-red-600 hover:bg-red-700 text-white font-semibold py-3 px-4 rounded-lg flex items-center justify-center transition"
            >
              <AlertTriangle className="mr-2" size={18} />
              Llamada al Orden
            </button>

            <button
              onClick={onFinalizarSesion}
              className="col-span-2 bg-gray-700 hover:bg-gray-800 text-white font-bold py-3 px-6 rounded-lg flex items-center justify-center transition"
            >
              <Flag className="mr-2" size={20} />
              Finalizar Sesión
            </button>
          </>
        )}
      </div>

      {/* Modal de llamada al orden */}
      {mostrarLlamada && (
        <div className="bg-red-50 p-4 rounded-lg border border-red-200">
          <h3 className="font-bold text-red-900 mb-3">Registrar Llamada</h3>

          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Tipo de Llamada
              </label>
              <select
                value={tipoLlamada}
                onChange={(e) => setTipoLlamada(e.target.value as 'orden' | 'cuestion')}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
              >
                <option value="orden">Llamada al Orden</option>
                <option value="cuestion">Llamada a la Cuestión</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Participante
              </label>
              <select
                value={participanteSeleccionado}
                onChange={(e) => setParticipanteSeleccionado(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
              >
                <option value="">Seleccionar participante...</option>
                {participantes.map(p => (
                  <option key={p.id} value={p.id}>
                    {p.nombre} ({p.rol})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Motivo
              </label>
              <textarea
                value={motivoLlamada}
                onChange={(e) => setMotivoLlamada(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
                rows={3}
                placeholder="Describa el motivo de la llamada..."
              />
            </div>

            <div className="flex space-x-2">
              <button
                onClick={handleLlamada}
                disabled={!participanteSeleccionado || !motivoLlamada}
                className={clsx(
                  'flex-1 py-2 px-4 rounded-md font-semibold transition',
                  participanteSeleccionado && motivoLlamada
                    ? 'bg-red-600 hover:bg-red-700 text-white'
                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                )}
              >
                <Check className="inline mr-1" size={16} />
                Confirmar
              </button>
              <button
                onClick={() => setMostrarLlamada(false)}
                className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold py-2 px-4 rounded-md transition"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Progreso de preguntas */}
      <div className="bg-gray-50 p-4 rounded-lg">
        <h3 className="font-semibold mb-2 flex items-center">
          <FileText className="mr-2" size={18} />
          Progreso de Preguntas
        </h3>
        <div className="flex items-center justify-between text-sm">
          <span>
            Pregunta {sesion.preguntaActualIndex + 1} de {sesion.preguntas.length}
          </span>
          <span className="text-gray-600">
            Completadas: {sesion.preguntas.filter(p => p.estado === 'completada').length}
          </span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
          <div
            className="bg-blue-600 h-2 rounded-full transition-all duration-300"
            style={{
              width: `${((sesion.preguntaActualIndex + 1) / sesion.preguntas.length) * 100}%`
            }}
          />
        </div>
      </div>
    </div>
  );
};
