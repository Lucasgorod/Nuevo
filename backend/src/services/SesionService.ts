import { v4 as uuidv4 } from 'uuid';
import {
  Sesion,
  Pregunta,
  Participante,
  Intervencion,
  LlamadaOrden,
  Incidencia,
  EstadoSesion,
  EstadoPregunta,
  TurnoIntervencion,
  RolParticipante,
  GrupoParlamentario,
  TipoPregunta,
  TIEMPOS_REGLAMENTARIOS
} from '../models/types';

export class SesionService {
  private sesiones: Map<string, Sesion> = new Map();
  private cronometros: Map<string, NodeJS.Timeout> = new Map();

  /**
   * Crea una nueva sesión de control
   */
  crearSesion(fecha?: Date): Sesion {
    const sesion: Sesion = {
      id: uuidv4(),
      fecha: fecha || new Date(),
      horaInicio: '09:00',
      estado: EstadoSesion.PREPARACION,
      ordenDia: [],
      preguntas: [],
      preguntaActualIndex: -1,
      participantes: [],
      intervenciones: [],
      llamadasOrden: [],
      incidencias: [],
      documentos: {}
    };

    this.sesiones.set(sesion.id, sesion);
    return sesion;
  }

  /**
   * Obtiene una sesión por su ID
   */
  obtenerSesion(sesionId: string): Sesion | undefined {
    return this.sesiones.get(sesionId);
  }

  /**
   * Agrega un participante a la sesión
   */
  agregarParticipante(sesionId: string, participante: Omit<Participante, 'id'>): Participante | null {
    const sesion = this.sesiones.get(sesionId);
    if (!sesion) return null;

    const nuevoParticipante: Participante = {
      id: uuidv4(),
      ...participante
    };

    sesion.participantes.push(nuevoParticipante);
    return nuevoParticipante;
  }

  /**
   * Registra una nueva pregunta
   */
  registrarPregunta(sesionId: string, preguntaData: {
    texto: string;
    diputadoId: string;
    destinatario: string;
    tipo: TipoPregunta;
    grupoParlamentario: GrupoParlamentario;
  }): Pregunta | null {
    const sesion = this.sesiones.get(sesionId);
    if (!sesion) return null;

    const diputado = sesion.participantes.find(p => p.id === preguntaData.diputadoId);
    if (!diputado) return null;

    const pregunta: Pregunta = {
      id: uuidv4(),
      numero: sesion.preguntas.length + 1,
      tipo: preguntaData.tipo,
      texto: preguntaData.texto,
      diputadoId: preguntaData.diputadoId,
      diputadoNombre: diputado.nombre,
      grupoParlamentario: preguntaData.grupoParlamentario,
      destinatario: preguntaData.destinatario,
      estado: EstadoPregunta.PENDIENTE,
      fechaRegistro: new Date(),
      transcripcion: []
    };

    sesion.preguntas.push(pregunta);
    sesion.ordenDia.push(`Pregunta número ${pregunta.numero} dirigida a ${pregunta.destinatario}, formulada por ${pregunta.diputadoNombre} del Grupo ${pregunta.grupoParlamentario}`);

    return pregunta;
  }

  /**
   * Inicia la sesión
   */
  iniciarSesion(sesionId: string): boolean {
    const sesion = this.sesiones.get(sesionId);
    if (!sesion || sesion.estado !== EstadoSesion.PREPARACION) return false;

    sesion.estado = EstadoSesion.EN_CURSO;

    // Registrar incidencia de apertura
    this.registrarIncidencia(sesionId, {
      tipo: 'otro',
      descripcion: 'Se abre la sesión'
    });

    return true;
  }

  /**
   * Avanza a la siguiente pregunta
   */
  siguientePregunta(sesionId: string): Pregunta | null {
    const sesion = this.sesiones.get(sesionId);
    if (!sesion || sesion.estado !== EstadoSesion.EN_CURSO) return null;

    // Completar pregunta actual si existe
    if (sesion.preguntaActualIndex >= 0) {
      const preguntaActual = sesion.preguntas[sesion.preguntaActualIndex];
      if (preguntaActual && preguntaActual.estado === EstadoPregunta.EN_CURSO) {
        preguntaActual.estado = EstadoPregunta.COMPLETADA;
      }
    }

    // Buscar siguiente pregunta pendiente
    let siguienteIndex = sesion.preguntaActualIndex + 1;
    while (siguienteIndex < sesion.preguntas.length) {
      const pregunta = sesion.preguntas[siguienteIndex];
      if (pregunta.estado === EstadoPregunta.PENDIENTE) {
        sesion.preguntaActualIndex = siguienteIndex;
        pregunta.estado = EstadoPregunta.EN_CURSO;
        pregunta.turnoActual = TurnoIntervencion.EXPOSICION_DIPUTADO;
        pregunta.tiempoRestante = TIEMPOS_REGLAMENTARIOS.preguntaOral.exposicionDiputado;
        return pregunta;
      }
      siguienteIndex++;
    }

    return null;
  }

  /**
   * Marca que un diputado no está presente y su pregunta decae
   */
  declararPreguntaDecaida(sesionId: string, preguntaId: string, motivo: string): boolean {
    const sesion = this.sesiones.get(sesionId);
    if (!sesion) return false;

    const pregunta = sesion.preguntas.find(p => p.id === preguntaId);
    if (!pregunta) return false;

    pregunta.estado = EstadoPregunta.DECAIDA;

    this.registrarIncidencia(sesionId, {
      tipo: 'ausencia',
      descripcion: `Pregunta número ${pregunta.numero} decae. ${motivo}`,
      participanteId: pregunta.diputadoId
    });

    return true;
  }

  /**
   * Registra una intervención
   */
  registrarIntervencion(sesionId: string, intervencionData: {
    preguntaId: string;
    participanteId: string;
    tipo: TurnoIntervencion;
    texto: string;
    duracion: number;
    interrumpida?: boolean;
  }): Intervencion | null {
    const sesion = this.sesiones.get(sesionId);
    if (!sesion) return null;

    const participante = sesion.participantes.find(p => p.id === intervencionData.participanteId);
    if (!participante) return null;

    const pregunta = sesion.preguntas.find(p => p.id === intervencionData.preguntaId);
    if (!pregunta) return null;

    const intervencion: Intervencion = {
      id: uuidv4(),
      preguntaId: intervencionData.preguntaId,
      participanteId: intervencionData.participanteId,
      participanteNombre: participante.nombre,
      tipo: intervencionData.tipo,
      texto: intervencionData.texto,
      duracion: intervencionData.duracion,
      timestamp: new Date(),
      interrumpida: intervencionData.interrumpida || false
    };

    sesion.intervenciones.push(intervencion);
    pregunta.transcripcion.push(intervencion);

    return intervencion;
  }

  /**
   * Avanza al siguiente turno de una pregunta
   */
  siguienteTurno(sesionId: string, preguntaId: string): TurnoIntervencion | null {
    const sesion = this.sesiones.get(sesionId);
    if (!sesion) return null;

    const pregunta = sesion.preguntas.find(p => p.id === preguntaId);
    if (!pregunta || !pregunta.turnoActual) return null;

    const siguienteTurno = this.obtenerSiguienteTurno(pregunta.turnoActual, pregunta.tipo);
    if (!siguienteTurno) {
      // Se completó la pregunta
      pregunta.estado = EstadoPregunta.COMPLETADA;
      pregunta.turnoActual = undefined;
      return null;
    }

    pregunta.turnoActual = siguienteTurno;

    // Establecer tiempo para el siguiente turno
    if (pregunta.tipo === TipoPregunta.ORAL_PLENO) {
      pregunta.tiempoRestante = TIEMPOS_REGLAMENTARIOS.preguntaOral.exposicionDiputado;
    }

    return siguienteTurno;
  }

  /**
   * Determina el siguiente turno según el tipo de pregunta
   */
  private obtenerSiguienteTurno(turnoActual: TurnoIntervencion, tipoPregunta: TipoPregunta): TurnoIntervencion | null {
    if (tipoPregunta === TipoPregunta.ORAL_PLENO) {
      switch (turnoActual) {
        case TurnoIntervencion.EXPOSICION_DIPUTADO:
          return TurnoIntervencion.RESPUESTA_GOBIERNO;
        case TurnoIntervencion.RESPUESTA_GOBIERNO:
          return TurnoIntervencion.REPLICA_DIPUTADO;
        case TurnoIntervencion.REPLICA_DIPUTADO:
          return TurnoIntervencion.DUPLICA_GOBIERNO;
        case TurnoIntervencion.DUPLICA_GOBIERNO:
          return null; // Pregunta completada
        default:
          return null;
      }
    }

    // Lógica para interpelaciones (más compleja)
    return null;
  }

  /**
   * Registra una llamada al orden o a la cuestión
   */
  registrarLlamada(sesionId: string, llamadaData: {
    participanteId: string;
    tipo: 'orden' | 'cuestion';
    motivo: string;
  }): LlamadaOrden | null {
    const sesion = this.sesiones.get(sesionId);
    if (!sesion) return null;

    const participante = sesion.participantes.find(p => p.id === llamadaData.participanteId);
    if (!participante) return null;

    // Contar llamadas previas del mismo tipo para este participante
    const llamadasPrevias = sesion.llamadasOrden.filter(
      l => l.participanteId === llamadaData.participanteId && l.tipo === llamadaData.tipo
    ).length;

    const numeroLlamada = llamadasPrevias + 1;
    let sancion: string | undefined;

    // Aplicar sanciones según el Reglamento
    if (numeroLlamada === 3 && llamadaData.tipo === 'orden') {
      sancion = 'Retirada de palabra y expulsión de la sesión';
      participante.presente = false;
    } else if (numeroLlamada === 3 && llamadaData.tipo === 'cuestion') {
      sancion = 'Retirada de palabra';
    }

    const llamada: LlamadaOrden = {
      id: uuidv4(),
      sesionId,
      participanteId: llamadaData.participanteId,
      participanteNombre: participante.nombre,
      tipo: llamadaData.tipo,
      numero: numeroLlamada,
      motivo: llamadaData.motivo,
      timestamp: new Date(),
      sancion
    };

    sesion.llamadasOrden.push(llamada);
    return llamada;
  }

  /**
   * Registra una incidencia en la sesión
   */
  registrarIncidencia(sesionId: string, incidenciaData: {
    tipo: Incidencia['tipo'];
    descripcion: string;
    participanteId?: string;
  }): Incidencia | null {
    const sesion = this.sesiones.get(sesionId);
    if (!sesion) return null;

    const incidencia: Incidencia = {
      id: uuidv4(),
      sesionId,
      tipo: incidenciaData.tipo,
      descripcion: incidenciaData.descripcion,
      timestamp: new Date(),
      participanteId: incidenciaData.participanteId
    };

    sesion.incidencias.push(incidencia);
    return incidencia;
  }

  /**
   * Finaliza la sesión
   */
  finalizarSesion(sesionId: string): boolean {
    const sesion = this.sesiones.get(sesionId);
    if (!sesion) return false;

    sesion.estado = EstadoSesion.FINALIZADA;

    this.registrarIncidencia(sesionId, {
      tipo: 'otro',
      descripcion: 'Se levanta la sesión'
    });

    // Detener todos los cronómetros
    const cronometro = this.cronometros.get(sesionId);
    if (cronometro) {
      clearInterval(cronometro);
      this.cronometros.delete(sesionId);
    }

    return true;
  }

  /**
   * Genera el Diario de Sesiones
   */
  generarDiarioSesiones(sesionId: string): string {
    const sesion = this.sesiones.get(sesionId);
    if (!sesion) return '';

    let diario = `DIARIO DE SESIONES DEL CONGRESO DE LOS DIPUTADOS\n`;
    diario += `PLENO Y DIPUTACIÓN PERMANENTE\n\n`;
    diario += `Año ${sesion.fecha.getFullYear()}\n`;
    diario += `Sesión plenaria número XX\n`;
    diario += `Sesión de control al Gobierno\n`;
    diario += `Celebrada el ${sesion.fecha.toLocaleDateString('es-ES', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}\n\n`;
    diario += `ORDEN DEL DÍA\n\n`;

    sesion.ordenDia.forEach((item, index) => {
      diario += `${index + 1}. ${item}\n`;
    });

    diario += `\n\nDESARROLLO DE LA SESIÓN\n\n`;

    // Agrupar intervenciones por pregunta
    sesion.preguntas.forEach(pregunta => {
      diario += `\nPREGUNTA NÚMERO ${pregunta.numero}\n`;
      diario += `Dirigida a: ${pregunta.destinatario}\n`;
      diario += `Formulada por: ${pregunta.diputadoNombre} (${pregunta.grupoParlamentario})\n`;
      diario += `Estado: ${pregunta.estado}\n\n`;

      pregunta.transcripcion.forEach(intervencion => {
        diario += `${this.obtenerNombreTurno(intervencion.tipo)} - ${intervencion.participanteNombre}:\n`;
        diario += `${intervencion.texto}\n`;
        if (intervencion.censurada) {
          diario += `[Expresiones suprimidas por orden de la Presidencia: ${intervencion.motivoCensura}]\n`;
        }
        if (intervencion.interrumpida) {
          diario += `[Intervención interrumpida]\n`;
        }
        diario += `\n`;
      });
    });

    diario += `\n\nINCIDENCIAS DE LA SESIÓN\n\n`;
    sesion.incidencias.forEach(incidencia => {
      diario += `${incidencia.timestamp.toLocaleTimeString('es-ES')}: ${incidencia.descripcion}\n`;
    });

    if (sesion.llamadasOrden.length > 0) {
      diario += `\n\nLLAMADAS AL ORDEN Y A LA CUESTIÓN\n\n`;
      sesion.llamadasOrden.forEach(llamada => {
        diario += `${llamada.participanteNombre} - Llamada ${llamada.tipo === 'orden' ? 'al orden' : 'a la cuestión'} nº ${llamada.numero}: ${llamada.motivo}\n`;
        if (llamada.sancion) {
          diario += `Sanción aplicada: ${llamada.sancion}\n`;
        }
      });
    }

    sesion.documentos.diarioSesiones = diario;
    return diario;
  }

  /**
   * Genera el acta de la sesión
   */
  generarActa(sesionId: string): string {
    const sesion = this.sesiones.get(sesionId);
    if (!sesion) return '';

    let acta = `ACTA DE LA SESIÓN PLENARIA\n\n`;
    acta += `Fecha: ${sesion.fecha.toLocaleDateString('es-ES')}\n`;
    acta += `Hora de inicio: ${sesion.horaInicio}\n`;
    acta += `Tipo: Sesión de Control al Gobierno\n\n`;

    acta += `ASISTENTES:\n`;
    const presidente = sesion.participantes.find(p => p.rol === RolParticipante.PRESIDENTE);
    if (presidente) acta += `Presidente: ${presidente.nombre}\n`;

    const vicepresidentes = sesion.participantes.filter(p => p.rol === RolParticipante.VICEPRESIDENTE);
    if (vicepresidentes.length > 0) {
      acta += `Vicepresidentes: ${vicepresidentes.map(v => v.nombre).join(', ')}\n`;
    }

    const secretarios = sesion.participantes.filter(p => p.rol === RolParticipante.SECRETARIO);
    if (secretarios.length > 0) {
      acta += `Secretarios: ${secretarios.map(s => s.nombre).join(', ')}\n`;
    }

    acta += `\nDiputados presentes: ${sesion.participantes.filter(p => p.rol === RolParticipante.DIPUTADO && p.presente).length}\n`;
    acta += `Miembros del Gobierno presentes: ${sesion.participantes.filter(p => [RolParticipante.MINISTRO, RolParticipante.PRESIDENTE_GOBIERNO].includes(p.rol) && p.presente).length}\n`;

    acta += `\n\nRESUMEN DE LA SESIÓN:\n`;
    acta += `Total de preguntas en orden del día: ${sesion.preguntas.length}\n`;
    acta += `Preguntas completadas: ${sesion.preguntas.filter(p => p.estado === EstadoPregunta.COMPLETADA).length}\n`;
    acta += `Preguntas decaídas: ${sesion.preguntas.filter(p => p.estado === EstadoPregunta.DECAIDA).length}\n`;
    acta += `Llamadas al orden: ${sesion.llamadasOrden.filter(l => l.tipo === 'orden').length}\n`;
    acta += `Llamadas a la cuestión: ${sesion.llamadasOrden.filter(l => l.tipo === 'cuestion').length}\n`;

    acta += `\n\nDESARROLLO:\n`;
    acta += `Se abrió la sesión a las ${sesion.horaInicio} horas.\n`;
    acta += `Se sustanciaron las preguntas incluidas en el orden del día.\n`;

    if (sesion.incidencias.length > 0) {
      acta += `\nIncidencias relevantes:\n`;
      sesion.incidencias.forEach(inc => {
        if (inc.tipo !== 'otro') {
          acta += `- ${inc.descripcion}\n`;
        }
      });
    }

    acta += `\nSe levantó la sesión.\n`;

    sesion.documentos.acta = acta;
    return acta;
  }

  /**
   * Obtiene el nombre descriptivo de un turno
   */
  private obtenerNombreTurno(turno: TurnoIntervencion): string {
    const nombres: Record<TurnoIntervencion, string> = {
      [TurnoIntervencion.EXPOSICION_DIPUTADO]: 'Exposición del Diputado',
      [TurnoIntervencion.RESPUESTA_GOBIERNO]: 'Respuesta del Gobierno',
      [TurnoIntervencion.REPLICA_DIPUTADO]: 'Réplica del Diputado',
      [TurnoIntervencion.DUPLICA_GOBIERNO]: 'Dúplica del Gobierno',
      [TurnoIntervencion.POSICION_GRUPO]: 'Posición del Grupo Parlamentario'
    };
    return nombres[turno];
  }

  /**
   * Obtiene todas las sesiones
   */
  obtenerTodasSesiones(): Sesion[] {
    return Array.from(this.sesiones.values());
  }

  /**
   * Elimina una sesión
   */
  eliminarSesion(sesionId: string): boolean {
    const cronometro = this.cronometros.get(sesionId);
    if (cronometro) {
      clearInterval(cronometro);
      this.cronometros.delete(sesionId);
    }
    return this.sesiones.delete(sesionId);
  }
}

export const sesionService = new SesionService();
