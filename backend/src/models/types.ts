/**
 * Tipos de datos para el simulador del Congreso de España
 */

export enum GrupoParlamentario {
  PSOE = 'PSOE',
  PP = 'PP',
  VOX = 'VOX',
  SUMAR = 'Sumar',
  ERC = 'ERC',
  JUNTS = 'Junts',
  EH_BILDU = 'EH Bildu',
  PNV = 'PNV',
  MIXTO = 'Mixto'
}

export enum RolParticipante {
  PRESIDENTE = 'presidente',
  VICEPRESIDENTE = 'vicepresidente',
  SECRETARIO = 'secretario',
  DIPUTADO = 'diputado',
  MINISTRO = 'ministro',
  PRESIDENTE_GOBIERNO = 'presidente_gobierno',
  LETRADO = 'letrado',
  OBSERVADOR = 'observador'
}

export enum EstadoPregunta {
  PENDIENTE = 'pendiente',
  EN_CURSO = 'en_curso',
  COMPLETADA = 'completada',
  DECAIDA = 'decaida',
  APLAZADA = 'aplazada'
}

export enum TipoPregunta {
  ORAL_PLENO = 'oral_pleno',
  INTERPELACION = 'interpelacion',
  ESCRITA = 'escrita'
}

export enum TurnoIntervencion {
  EXPOSICION_DIPUTADO = 'exposicion_diputado',
  RESPUESTA_GOBIERNO = 'respuesta_gobierno',
  REPLICA_DIPUTADO = 'replica_diputado',
  DUPLICA_GOBIERNO = 'duplica_gobierno',
  POSICION_GRUPO = 'posicion_grupo'
}

export enum EstadoSesion {
  PREPARACION = 'preparacion',
  EN_CURSO = 'en_curso',
  PAUSADA = 'pausada',
  FINALIZADA = 'finalizada'
}

export interface Participante {
  id: string;
  nombre: string;
  rol: RolParticipante;
  grupoParlamentario?: GrupoParlamentario;
  cargo?: string; // Ej: "Ministro de Interior", "Portavoz del Grupo"
  presente: boolean;
}

export interface Pregunta {
  id: string;
  numero: number;
  tipo: TipoPregunta;
  texto: string;
  diputadoId: string;
  diputadoNombre: string;
  grupoParlamentario: GrupoParlamentario;
  destinatario: string; // "Presidente del Gobierno", "Ministro de X"
  destinatarioId?: string;
  estado: EstadoPregunta;
  fechaRegistro: Date;
  turnoActual?: TurnoIntervencion;
  tiempoRestante?: number; // en segundos
  transcripcion: Intervencion[];
  sustituida?: boolean;
  motivoSustitucion?: string;
}

export interface Intervencion {
  id: string;
  preguntaId: string;
  participanteId: string;
  participanteNombre: string;
  tipo: TurnoIntervencion;
  texto: string;
  duracion: number; // en segundos
  timestamp: Date;
  interrumpida?: boolean;
  censurada?: boolean;
  motivoCensura?: string;
}

export interface LlamadaOrden {
  id: string;
  sesionId: string;
  participanteId: string;
  participanteNombre: string;
  tipo: 'orden' | 'cuestion';
  numero: number; // 1, 2 o 3
  motivo: string;
  timestamp: Date;
  sancion?: string;
}

export interface Sesion {
  id: string;
  fecha: Date;
  horaInicio: string;
  estado: EstadoSesion;
  ordenDia: string[];
  preguntas: Pregunta[];
  preguntaActualIndex: number;
  participantes: Participante[];
  intervenciones: Intervencion[];
  llamadasOrden: LlamadaOrden[];
  incidencias: Incidencia[];
  documentos: {
    diarioSesiones?: string;
    acta?: string;
  };
}

export interface Incidencia {
  id: string;
  sesionId: string;
  tipo: 'ausencia' | 'sustitucion' | 'aplazamiento' | 'alteracion_orden' | 'otro';
  descripcion: string;
  timestamp: Date;
  participanteId?: string;
}

export interface ConfiguracionTiempos {
  preguntaOral: {
    exposicionDiputado: number; // 75 segundos
    respuestaGobierno: number; // 75 segundos
    replicaDiputado: number; // 75 segundos
    duplicaGobierno: number; // 75 segundos
    avisoAmarillo: number; // a los 60 segundos
    avisoNaranja: number; // a los 70 segundos
  };
  interpelacion: {
    primeraIntervencion: number; // 600 segundos (10 min)
    replicas: number; // 300 segundos (5 min)
    posicionGrupo: number; // 300 segundos (5 min)
  };
}

export interface EstadisticasSesion {
  totalPreguntas: number;
  preguntasCompletadas: number;
  preguntasDecaidas: number;
  duracionTotal: number; // en minutos
  interventoresPorGrupo: Record<GrupoParlamentario, number>;
  llamadasOrdenTotal: number;
  llamadasCuestionTotal: number;
}

// Configuración por defecto de tiempos según el Reglamento
export const TIEMPOS_REGLAMENTARIOS: ConfiguracionTiempos = {
  preguntaOral: {
    exposicionDiputado: 75,
    respuestaGobierno: 75,
    replicaDiputado: 75,
    duplicaGobierno: 75,
    avisoAmarillo: 60,
    avisoNaranja: 70
  },
  interpelacion: {
    primeraIntervencion: 600,
    replicas: 300,
    posicionGrupo: 300
  }
};

// Distribución de preguntas por grupo parlamentario (XV Legislatura)
export const DISTRIBUCION_PREGUNTAS: Record<GrupoParlamentario, number> = {
  [GrupoParlamentario.PSOE]: 9,
  [GrupoParlamentario.PP]: 6,
  [GrupoParlamentario.VOX]: 2,
  [GrupoParlamentario.SUMAR]: 2,
  [GrupoParlamentario.ERC]: 1,
  [GrupoParlamentario.JUNTS]: 1,
  [GrupoParlamentario.EH_BILDU]: 1,
  [GrupoParlamentario.PNV]: 1,
  [GrupoParlamentario.MIXTO]: 1
};
