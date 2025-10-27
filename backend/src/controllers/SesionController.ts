import { Request, Response } from 'express';
import { sesionService } from '../services/SesionService';
import { TipoPregunta, GrupoParlamentario, RolParticipante } from '../models/types';

export class SesionController {
  /**
   * POST /api/sesiones - Crear una nueva sesión
   */
  async crearSesion(req: Request, res: Response): Promise<void> {
    try {
      const { fecha } = req.body;
      const sesion = sesionService.crearSesion(fecha ? new Date(fecha) : undefined);
      res.status(201).json({ success: true, data: sesion });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Error al crear la sesión' });
    }
  }

  /**
   * GET /api/sesiones/:id - Obtener una sesión específica
   */
  async obtenerSesion(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const sesion = sesionService.obtenerSesion(id);

      if (!sesion) {
        res.status(404).json({ success: false, error: 'Sesión no encontrada' });
        return;
      }

      res.json({ success: true, data: sesion });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Error al obtener la sesión' });
    }
  }

  /**
   * GET /api/sesiones - Obtener todas las sesiones
   */
  async obtenerTodasSesiones(req: Request, res: Response): Promise<void> {
    try {
      const sesiones = sesionService.obtenerTodasSesiones();
      res.json({ success: true, data: sesiones });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Error al obtener las sesiones' });
    }
  }

  /**
   * POST /api/sesiones/:id/participantes - Agregar participante a una sesión
   */
  async agregarParticipante(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { nombre, rol, grupoParlamentario, cargo } = req.body;

      const participante = sesionService.agregarParticipante(id, {
        nombre,
        rol: rol as RolParticipante,
        grupoParlamentario: grupoParlamentario as GrupoParlamentario,
        cargo,
        presente: true
      });

      if (!participante) {
        res.status(400).json({ success: false, error: 'Error al agregar participante' });
        return;
      }

      res.status(201).json({ success: true, data: participante });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Error al agregar participante' });
    }
  }

  /**
   * POST /api/sesiones/:id/preguntas - Registrar una pregunta
   */
  async registrarPregunta(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { texto, diputadoId, destinatario, tipo, grupoParlamentario } = req.body;

      const pregunta = sesionService.registrarPregunta(id, {
        texto,
        diputadoId,
        destinatario,
        tipo: tipo as TipoPregunta,
        grupoParlamentario: grupoParlamentario as GrupoParlamentario
      });

      if (!pregunta) {
        res.status(400).json({ success: false, error: 'Error al registrar pregunta' });
        return;
      }

      res.status(201).json({ success: true, data: pregunta });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Error al registrar pregunta' });
    }
  }

  /**
   * POST /api/sesiones/:id/iniciar - Iniciar la sesión
   */
  async iniciarSesion(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const resultado = sesionService.iniciarSesion(id);

      if (!resultado) {
        res.status(400).json({ success: false, error: 'No se pudo iniciar la sesión' });
        return;
      }

      res.json({ success: true, message: 'Sesión iniciada correctamente' });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Error al iniciar sesión' });
    }
  }

  /**
   * POST /api/sesiones/:id/siguiente-pregunta - Avanzar a la siguiente pregunta
   */
  async siguientePregunta(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const pregunta = sesionService.siguientePregunta(id);

      if (!pregunta) {
        res.status(404).json({ success: false, error: 'No hay más preguntas pendientes' });
        return;
      }

      res.json({ success: true, data: pregunta });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Error al avanzar a siguiente pregunta' });
    }
  }

  /**
   * POST /api/sesiones/:id/preguntas/:preguntaId/intervencion - Registrar intervención
   */
  async registrarIntervencion(req: Request, res: Response): Promise<void> {
    try {
      const { id, preguntaId } = req.params;
      const { participanteId, tipo, texto, duracion, interrumpida } = req.body;

      const intervencion = sesionService.registrarIntervencion(id, {
        preguntaId,
        participanteId,
        tipo,
        texto,
        duracion,
        interrumpida
      });

      if (!intervencion) {
        res.status(400).json({ success: false, error: 'Error al registrar intervención' });
        return;
      }

      res.status(201).json({ success: true, data: intervencion });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Error al registrar intervención' });
    }
  }

  /**
   * POST /api/sesiones/:id/preguntas/:preguntaId/siguiente-turno - Avanzar turno
   */
  async siguienteTurno(req: Request, res: Response): Promise<void> {
    try {
      const { id, preguntaId } = req.params;
      const turno = sesionService.siguienteTurno(id, preguntaId);

      if (!turno) {
        res.json({ success: true, message: 'Pregunta completada', turno: null });
        return;
      }

      res.json({ success: true, data: { turno } });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Error al avanzar turno' });
    }
  }

  /**
   * POST /api/sesiones/:id/preguntas/:preguntaId/decaida - Marcar pregunta como decaída
   */
  async declararPreguntaDecaida(req: Request, res: Response): Promise<void> {
    try {
      const { id, preguntaId } = req.params;
      const { motivo } = req.body;

      const resultado = sesionService.declararPreguntaDecaida(id, preguntaId, motivo);

      if (!resultado) {
        res.status(400).json({ success: false, error: 'Error al declarar pregunta decaída' });
        return;
      }

      res.json({ success: true, message: 'Pregunta marcada como decaída' });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Error al declarar pregunta decaída' });
    }
  }

  /**
   * POST /api/sesiones/:id/llamadas - Registrar llamada al orden/cuestión
   */
  async registrarLlamada(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { participanteId, tipo, motivo } = req.body;

      const llamada = sesionService.registrarLlamada(id, {
        participanteId,
        tipo,
        motivo
      });

      if (!llamada) {
        res.status(400).json({ success: false, error: 'Error al registrar llamada' });
        return;
      }

      res.status(201).json({ success: true, data: llamada });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Error al registrar llamada' });
    }
  }

  /**
   * POST /api/sesiones/:id/finalizar - Finalizar la sesión
   */
  async finalizarSesion(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const resultado = sesionService.finalizarSesion(id);

      if (!resultado) {
        res.status(400).json({ success: false, error: 'Error al finalizar sesión' });
        return;
      }

      res.json({ success: true, message: 'Sesión finalizada correctamente' });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Error al finalizar sesión' });
    }
  }

  /**
   * GET /api/sesiones/:id/diario-sesiones - Generar Diario de Sesiones
   */
  async generarDiarioSesiones(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const diario = sesionService.generarDiarioSesiones(id);

      if (!diario) {
        res.status(404).json({ success: false, error: 'Sesión no encontrada' });
        return;
      }

      res.json({ success: true, data: diario });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Error al generar Diario de Sesiones' });
    }
  }

  /**
   * GET /api/sesiones/:id/acta - Generar Acta
   */
  async generarActa(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const acta = sesionService.generarActa(id);

      if (!acta) {
        res.status(404).json({ success: false, error: 'Sesión no encontrada' });
        return;
      }

      res.json({ success: true, data: acta });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Error al generar Acta' });
    }
  }

  /**
   * DELETE /api/sesiones/:id - Eliminar sesión
   */
  async eliminarSesion(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const resultado = sesionService.eliminarSesion(id);

      if (!resultado) {
        res.status(404).json({ success: false, error: 'Sesión no encontrada' });
        return;
      }

      res.json({ success: true, message: 'Sesión eliminada correctamente' });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Error al eliminar sesión' });
    }
  }
}

export const sesionController = new SesionController();
