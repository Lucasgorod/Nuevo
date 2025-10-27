import { Router } from 'express';
import { sesionController } from '../controllers/SesionController';

const router = Router();

// Rutas de sesiones
router.post('/', (req, res) => sesionController.crearSesion(req, res));
router.get('/', (req, res) => sesionController.obtenerTodasSesiones(req, res));
router.get('/:id', (req, res) => sesionController.obtenerSesion(req, res));
router.delete('/:id', (req, res) => sesionController.eliminarSesion(req, res));

// Gestión de participantes
router.post('/:id/participantes', (req, res) => sesionController.agregarParticipante(req, res));

// Gestión de preguntas
router.post('/:id/preguntas', (req, res) => sesionController.registrarPregunta(req, res));
router.post('/:id/preguntas/:preguntaId/decaida', (req, res) => sesionController.declararPreguntaDecaida(req, res));
router.post('/:id/preguntas/:preguntaId/intervencion', (req, res) => sesionController.registrarIntervencion(req, res));
router.post('/:id/preguntas/:preguntaId/siguiente-turno', (req, res) => sesionController.siguienteTurno(req, res));

// Control de sesión
router.post('/:id/iniciar', (req, res) => sesionController.iniciarSesion(req, res));
router.post('/:id/siguiente-pregunta', (req, res) => sesionController.siguientePregunta(req, res));
router.post('/:id/finalizar', (req, res) => sesionController.finalizarSesion(req, res));

// Llamadas al orden
router.post('/:id/llamadas', (req, res) => sesionController.registrarLlamada(req, res));

// Documentación
router.get('/:id/diario-sesiones', (req, res) => sesionController.generarDiarioSesiones(req, res));
router.get('/:id/acta', (req, res) => sesionController.generarActa(req, res));

export default router;
