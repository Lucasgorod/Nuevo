import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Plus, Play, Trash2, Calendar, Users } from 'lucide-react';
import { Sesion, RolParticipante, GrupoParlamentario, TipoPregunta } from '../types/types';

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const [sesiones, setSesiones] = useState<Sesion[]>([]);
  const [mostrarCrear, setMostrarCrear] = useState(false);
  const [cargando, setCargando] = useState(false);

  useEffect(() => {
    cargarSesiones();
  }, []);

  const cargarSesiones = async () => {
    try {
      const response = await axios.get('/api/sesiones');
      if (response.data.success) {
        setSesiones(response.data.data);
      }
    } catch (error) {
      console.error('Error al cargar sesiones:', error);
    }
  };

  const crearSesionDemo = async () => {
    setCargando(true);
    try {
      // Crear sesión
      const responseSesion = await axios.post('/api/sesiones', {
        fecha: new Date().toISOString()
      });

      const sesionId = responseSesion.data.data.id;

      // Agregar participantes de la Mesa
      await axios.post(`/api/sesiones/${sesionId}/participantes`, {
        nombre: 'Francina Armengol',
        rol: RolParticipante.PRESIDENTE,
        cargo: 'Presidenta del Congreso'
      });

      await axios.post(`/api/sesiones/${sesionId}/participantes`, {
        nombre: 'Alfonso Rodríguez Gómez de Celis',
        rol: RolParticipante.VICEPRESIDENTE,
        cargo: 'Vicepresidente Primero'
      });

      await axios.post(`/api/sesiones/${sesionId}/participantes`, {
        nombre: 'Ana Pastor',
        rol: RolParticipante.SECRETARIO,
        cargo: 'Secretaria Primera'
      });

      // Agregar miembros del Gobierno
      await axios.post(`/api/sesiones/${sesionId}/participantes`, {
        nombre: 'Pedro Sánchez',
        rol: RolParticipante.PRESIDENTE_GOBIERNO,
        cargo: 'Presidente del Gobierno',
        presente: true
      });

      await axios.post(`/api/sesiones/${sesionId}/participantes`, {
        nombre: 'Félix Bolaños',
        rol: RolParticipante.MINISTRO,
        cargo: 'Ministro de Presidencia, Justicia y Relaciones con las Cortes',
        presente: true
      });

      await axios.post(`/api/sesiones/${sesionId}/participantes`, {
        nombre: 'Fernando Grande-Marlaska',
        rol: RolParticipante.MINISTRO,
        cargo: 'Ministro del Interior',
        presente: true
      });

      // Agregar diputados
      const diputadosDemo = [
        { nombre: 'Alberto Núñez Feijóo', grupo: GrupoParlamentario.PP },
        { nombre: 'Miguel Tellado', grupo: GrupoParlamentario.PP },
        { nombre: 'Cuca Gamarra', grupo: GrupoParlamentario.PP },
        { nombre: 'Patxi López', grupo: GrupoParlamentario.PSOE },
        { nombre: 'Pilar Alegría', grupo: GrupoParlamentario.PSOE },
        { nombre: 'Santiago Abascal', grupo: GrupoParlamentario.VOX },
        { nombre: 'Yolanda Díaz', grupo: GrupoParlamentario.SUMAR },
        { nombre: 'Gabriel Rufián', grupo: GrupoParlamentario.ERC },
        { nombre: 'Míriam Nogueras', grupo: GrupoParlamentario.JUNTS },
        { nombre: 'Mertxe Aizpurua', grupo: GrupoParlamentario.EH_BILDU },
        { nombre: 'Aitor Esteban', grupo: GrupoParlamentario.PNV }
      ];

      for (const dip of diputadosDemo) {
        await axios.post(`/api/sesiones/${sesionId}/participantes`, {
          nombre: dip.nombre,
          rol: RolParticipante.DIPUTADO,
          grupoParlamentario: dip.grupo,
          presente: true
        });
      }

      // Obtener participantes para las preguntas
      const responseParticipantes = await axios.get(`/api/sesiones/${sesionId}`);
      const participantes = responseParticipantes.data.data.participantes;

      // Crear preguntas de demostración
      const preguntasDemo = [
        {
          diputado: 'Alberto Núñez Feijóo',
          grupo: GrupoParlamentario.PP,
          destinatario: 'Presidente del Gobierno',
          texto: '¿Cuáles son las medidas concretas que piensa tomar el Gobierno para abordar la crisis de vivienda en España?'
        },
        {
          diputado: 'Patxi López',
          grupo: GrupoParlamentario.PSOE,
          destinatario: 'Presidente del Gobierno',
          texto: '¿Podría el Presidente informar sobre los avances en las negociaciones con la Unión Europea respecto a los fondos Next Generation?'
        },
        {
          diputado: 'Santiago Abascal',
          grupo: GrupoParlamentario.VOX,
          destinatario: 'Ministro del Interior',
          texto: '¿Qué acciones está tomando el Ministerio del Interior para garantizar la seguridad en las fronteras españolas?'
        },
        {
          diputado: 'Yolanda Díaz',
          grupo: GrupoParlamentario.SUMAR,
          destinatario: 'Presidente del Gobierno',
          texto: '¿Cuándo planea el Gobierno implementar la reducción de la jornada laboral a 37,5 horas semanales?'
        },
        {
          diputado: 'Gabriel Rufián',
          grupo: GrupoParlamentario.ERC,
          destinatario: 'Presidente del Gobierno',
          texto: '¿Cuál es el calendario previsto para la aplicación de la Ley de Amnistía en Catalunya?'
        }
      ];

      for (const pregunta of preguntasDemo) {
        const diputado = participantes.find((p: any) => p.nombre === pregunta.diputado);
        if (diputado) {
          await axios.post(`/api/sesiones/${sesionId}/preguntas`, {
            texto: pregunta.texto,
            diputadoId: diputado.id,
            destinatario: pregunta.destinatario,
            tipo: TipoPregunta.ORAL_PLENO,
            grupoParlamentario: pregunta.grupo
          });
        }
      }

      setCargando(false);
      setMostrarCrear(false);
      await cargarSesiones();
      alert('Sesión de demostración creada exitosamente');
    } catch (error) {
      console.error('Error al crear sesión:', error);
      setCargando(false);
      alert('Error al crear la sesión');
    }
  };

  const eliminarSesion = async (id: string) => {
    if (!window.confirm('¿Está seguro de que desea eliminar esta sesión?')) return;

    try {
      await axios.delete(`/api/sesiones/${id}`);
      await cargarSesiones();
    } catch (error) {
      console.error('Error al eliminar sesión:', error);
      alert('Error al eliminar la sesión');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-100 to-gray-200">
      {/* Header */}
      <div className="bg-congreso-azul text-white shadow-lg">
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold mb-2">
                🏛️ Simulador del Congreso de España
              </h1>
              <p className="text-congreso-oro text-lg">
                Sesiones de Control al Gobierno - Plataforma Educativa
              </p>
            </div>
            <button
              onClick={() => setMostrarCrear(!mostrarCrear)}
              className="bg-congreso-oro hover:bg-yellow-500 text-congreso-azul font-bold py-3 px-6 rounded-lg flex items-center transition shadow-lg"
            >
              <Plus className="mr-2" size={24} />
              Nueva Sesión Demo
            </button>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Información */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-3">
            Bienvenido al Simulador de Sesiones de Control
          </h2>
          <p className="text-gray-700 mb-4">
            Esta aplicación permite simular de manera realista las sesiones de control al Gobierno
            que se celebran cada miércoles en el Congreso de los Diputados, siguiendo fielmente el
            Reglamento del Congreso y los procedimientos parlamentarios españoles.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
            <div className="bg-blue-50 p-4 rounded-lg">
              <div className="text-blue-600 font-bold text-lg mb-2">✓ Autenticidad</div>
              <p className="text-sm text-gray-700">
                Cronómetros reglamentarios, llamadas al orden, turnos de intervención según el Reglamento
              </p>
            </div>
            <div className="bg-green-50 p-4 rounded-lg">
              <div className="text-green-600 font-bold text-lg mb-2">✓ Tiempo Real</div>
              <p className="text-sm text-gray-700">
                Sincronización en tiempo real mediante WebSockets para múltiples participantes
              </p>
            </div>
            <div className="bg-purple-50 p-4 rounded-lg">
              <div className="text-purple-600 font-bold text-lg mb-2">✓ Documentación</div>
              <p className="text-sm text-gray-700">
                Generación automática del Diario de Sesiones y Actas oficiales
              </p>
            </div>
          </div>
        </div>

        {/* Modal de creación */}
        {mostrarCrear && (
          <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
            <h3 className="text-xl font-bold mb-4">Crear Sesión de Demostración</h3>
            <p className="text-gray-700 mb-4">
              Se creará una sesión completa con participantes reales de la XV Legislatura
              (Francina Armengol como Presidenta, Pedro Sánchez, Feijóo, Abascal, etc.) y
              preguntas de ejemplo sobre temas actuales.
            </p>
            <div className="flex space-x-3">
              <button
                onClick={crearSesionDemo}
                disabled={cargando}
                className="bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white font-bold py-2 px-6 rounded-lg transition"
              >
                {cargando ? 'Creando...' : 'Crear Sesión Demo'}
              </button>
              <button
                onClick={() => setMostrarCrear(false)}
                className="bg-gray-300 hover:bg-gray-400 text-gray-700 font-bold py-2 px-6 rounded-lg transition"
              >
                Cancelar
              </button>
            </div>
          </div>
        )}

        {/* Lista de sesiones */}
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Sesiones Disponibles</h2>

          {sesiones.length === 0 ? (
            <div className="bg-white rounded-lg shadow p-12 text-center">
              <Calendar className="mx-auto text-gray-400 mb-4" size={64} />
              <p className="text-gray-500 text-lg">
                No hay sesiones creadas. Crea una sesión de demostración para comenzar.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {sesiones.map((sesion) => (
                <div key={sesion.id} className="bg-white rounded-lg shadow-lg overflow-hidden hover:shadow-xl transition">
                  <div className="bg-gradient-to-r from-congreso-azul to-blue-700 text-white p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-semibold">
                        {sesion.fecha ? new Date(sesion.fecha).toLocaleDateString('es-ES') : 'Sin fecha'}
                      </span>
                      <span className={`px-2 py-1 rounded text-xs font-bold ${
                        sesion.estado === 'en_curso'
                          ? 'bg-green-500'
                          : sesion.estado === 'finalizada'
                          ? 'bg-gray-500'
                          : 'bg-yellow-500'
                      }`}>
                        {sesion.estado}
                      </span>
                    </div>
                    <h3 className="text-lg font-bold">Sesión de Control</h3>
                  </div>

                  <div className="p-4">
                    <div className="space-y-3 mb-4">
                      <div className="flex items-center text-sm text-gray-600">
                        <Users className="mr-2" size={16} />
                        <span>{sesion.participantes.length} participantes</span>
                      </div>
                      <div className="flex items-center text-sm text-gray-600">
                        <Calendar className="mr-2" size={16} />
                        <span>{sesion.preguntas.length} preguntas</span>
                      </div>
                    </div>

                    <div className="flex space-x-2">
                      <button
                        onClick={() => navigate(`/sesion/${sesion.id}`)}
                        className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg flex items-center justify-center transition"
                      >
                        <Play className="mr-1" size={16} />
                        Abrir
                      </button>
                      <button
                        onClick={() => eliminarSesion(sesion.id)}
                        className="bg-red-600 hover:bg-red-700 text-white font-semibold py-2 px-3 rounded-lg transition"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer informativo */}
        <div className="mt-12 bg-white rounded-lg shadow-lg p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-3">Características del Simulador</h3>
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm text-gray-700">
            <li>✓ Cronómetros reglamentarios (1'15" por turno, 5' total)</li>
            <li>✓ Avisos automáticos: amarillo a 60", naranja a 70"</li>
            <li>✓ Llamadas al orden y a la cuestión</li>
            <li>✓ Sistema de sanciones escalonado (3 llamadas = expulsión)</li>
            <li>✓ Registro de preguntas decaídas por ausencia</li>
            <li>✓ Generación de Diario de Sesiones oficial</li>
            <li>✓ Generación de Acta de sesión</li>
            <li>✓ Sincronización en tiempo real con WebSockets</li>
          </ul>
        </div>
      </div>
    </div>
  );
};
