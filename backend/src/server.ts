import express from 'express';
import { createServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import cors from 'cors';
import dotenv from 'dotenv';
import sesionesRoutes from './routes/sesiones';
import { sesionService } from './services/SesionService';

dotenv.config();

const app = express();
const httpServer = createServer(app);
const io = new SocketIOServer(httpServer, {
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    methods: ['GET', 'POST']
  }
});

// Middleware
app.use(cors());
app.use(express.json());

// Rutas
app.use('/api/sesiones', sesionesRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'Simulador del Congreso - Backend funcionando' });
});

// Socket.IO - Gestión de eventos en tiempo real
io.on('connection', (socket) => {
  console.log(`Cliente conectado: ${socket.id}`);

  // Unirse a una sala de sesión específica
  socket.on('join-session', (sesionId: string) => {
    socket.join(sesionId);
    console.log(`Cliente ${socket.id} se unió a la sesión ${sesionId}`);

    // Enviar el estado actual de la sesión
    const sesion = sesionService.obtenerSesion(sesionId);
    if (sesion) {
      socket.emit('session-state', sesion);
    }
  });

  // Abandonar sala de sesión
  socket.on('leave-session', (sesionId: string) => {
    socket.leave(sesionId);
    console.log(`Cliente ${socket.id} abandonó la sesión ${sesionId}`);
  });

  // Iniciar sesión
  socket.on('start-session', (sesionId: string) => {
    const resultado = sesionService.iniciarSesion(sesionId);
    if (resultado) {
      const sesion = sesionService.obtenerSesion(sesionId);
      io.to(sesionId).emit('session-started', sesion);
    }
  });

  // Avanzar a siguiente pregunta
  socket.on('next-question', (sesionId: string) => {
    const pregunta = sesionService.siguientePregunta(sesionId);
    if (pregunta) {
      io.to(sesionId).emit('question-started', pregunta);
    } else {
      io.to(sesionId).emit('no-more-questions');
    }
  });

  // Avanzar turno
  socket.on('next-turn', ({ sesionId, preguntaId }: { sesionId: string; preguntaId: string }) => {
    const turno = sesionService.siguienteTurno(sesionId, preguntaId);
    const sesion = sesionService.obtenerSesion(sesionId);
    io.to(sesionId).emit('turn-changed', { turno, sesion });
  });

  // Registrar intervención
  socket.on('register-intervention', ({ sesionId, data }: { sesionId: string; data: any }) => {
    const intervencion = sesionService.registrarIntervencion(sesionId, data);
    if (intervencion) {
      io.to(sesionId).emit('intervention-registered', intervencion);
    }
  });

  // Llamada al orden o a la cuestión
  socket.on('call-to-order', ({ sesionId, data }: { sesionId: string; data: any }) => {
    const llamada = sesionService.registrarLlamada(sesionId, data);
    if (llamada) {
      io.to(sesionId).emit('order-called', llamada);
    }
  });

  // Pregunta decaída
  socket.on('question-declined', ({ sesionId, preguntaId, motivo }: { sesionId: string; preguntaId: string; motivo: string }) => {
    const resultado = sesionService.declararPreguntaDecaida(sesionId, preguntaId, motivo);
    if (resultado) {
      io.to(sesionId).emit('question-declined-confirmed', { preguntaId, motivo });
    }
  });

  // Actualización de cronómetro
  socket.on('timer-update', ({ sesionId, preguntaId, tiempo }: { sesionId: string; preguntaId: string; tiempo: number }) => {
    io.to(sesionId).emit('timer-tick', { preguntaId, tiempo });
  });

  // Finalizar sesión
  socket.on('end-session', (sesionId: string) => {
    const resultado = sesionService.finalizarSesion(sesionId);
    if (resultado) {
      const sesion = sesionService.obtenerSesion(sesionId);
      io.to(sesionId).emit('session-ended', sesion);
    }
  });

  // Desconexión
  socket.on('disconnect', () => {
    console.log(`Cliente desconectado: ${socket.id}`);
  });
});

const PORT = process.env.PORT || 3000;

httpServer.listen(PORT, () => {
  console.log(`\n🏛️  Simulador del Congreso de España - Backend`);
  console.log(`📡 Servidor corriendo en puerto ${PORT}`);
  console.log(`🌐 API REST: http://localhost:${PORT}/api`);
  console.log(`🔌 WebSocket: http://localhost:${PORT}`);
  console.log(`\n✅ Listo para simular sesiones de control al Gobierno\n`);
});

export { app, io };
