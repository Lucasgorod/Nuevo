# 🏛️ Simulador del Congreso de España - Sesiones de Control al Gobierno

Aplicación web completa para simular las sesiones de control al Gobierno del Congreso de los Diputados de España, diseñada con fines educativos y siguiendo fielmente el Reglamento del Congreso.

## 📋 Índice

- [Características](#características)
- [Requisitos](#requisitos)
- [Instalación](#instalación)
- [Uso](#uso)
- [Arquitectura](#arquitectura)
- [Marco Legal](#marco-legal)
- [Componentes Principales](#componentes-principales)
- [API](#api)
- [WebSocket Events](#websocket-events)
- [Licencia](#licencia)

## ✨ Características

### Autenticidad Reglamentaria

- **Cronómetros precisos**: 1'15" por turno de intervención (5 minutos totales por pregunta)
- **Avisos automáticos**: Luz amarilla a los 60", naranja a los 70"
- **Estructura de turnos**: Exposición → Respuesta → Réplica → Dúplica
- **Llamadas al orden y a la cuestión**: Sistema de sanciones escalonado conforme al Reglamento
- **Preguntas decaídas**: Por ausencia del diputado formulante
- **Distribución proporcional**: 26 preguntas por sesión distribuidas según tamaño de grupos parlamentarios

### Funcionalidades Técnicas

- **Tiempo real**: Sincronización mediante WebSockets (Socket.io)
- **Múltiples roles**: Presidente, Vicepresidentes, Secretarios, Diputados, Ministros, Gobierno
- **Hemiciclo visual**: Representación gráfica de grupos parlamentarios con códigos de color
- **Documentación oficial**: Generación automática de Diario de Sesiones y Actas
- **Gestión completa**: Desde preparación hasta finalización de sesión

### Características Educativas

- **Sesiones demo**: Creación automática con participantes reales (Francina Armengol, Pedro Sánchez, Feijóo, etc.)
- **Preguntas realistas**: Basadas en temas actuales (vivienda, economía, DANA, etc.)
- **Interfaz intuitiva**: Diseño profesional con Tailwind CSS
- **Responsive**: Funciona en desktop, tablet y móvil

## 📦 Requisitos

- **Node.js**: >= 18.x
- **npm** o **yarn**
- Navegador web moderno (Chrome, Firefox, Safari, Edge)

## 🚀 Instalación

### 1. Clonar el repositorio

```bash
git clone <repository-url>
cd Nuevo
```

### 2. Instalar dependencias del backend

```bash
cd backend
npm install
```

### 3. Configurar variables de entorno del backend

```bash
cp .env.example .env
```

Edita `.env` si necesitas cambiar el puerto (por defecto 3000):

```env
PORT=3000
FRONTEND_URL=http://localhost:5173
NODE_ENV=development
```

### 4. Instalar dependencias del frontend

```bash
cd ../frontend
npm install
```

### 5. Configurar variables de entorno del frontend

```bash
cp .env.example .env
```

Si el backend está en un puerto diferente, edita `.env`:

```env
VITE_BACKEND_URL=http://localhost:3000
```

## 🎯 Uso

### Iniciar el backend

```bash
cd backend
npm run dev
```

El servidor estará disponible en `http://localhost:3000`

### Iniciar el frontend

En otra terminal:

```bash
cd frontend
npm run dev
```

La aplicación estará disponible en `http://localhost:5173`

### Crear una sesión de demostración

1. Abre `http://localhost:5173` en tu navegador
2. Haz clic en "Nueva Sesión Demo"
3. Haz clic en "Crear Sesión Demo" y espera unos segundos
4. Se creará una sesión completa con:
   - Mesa del Congreso (Francina Armengol como Presidenta)
   - Gobierno (Pedro Sánchez, Félix Bolaños, Grande-Marlaska)
   - 11 diputados de todos los grupos parlamentarios
   - 5 preguntas sobre temas actuales

### Ejecutar una sesión

1. En la página principal, haz clic en "Abrir" en la sesión creada
2. Verás:
   - **Panel del Presidente**: Para controlar la sesión
   - **Cronómetro**: Control de tiempos reglamentario
   - **Orden del Día**: Lista de preguntas
   - **Hemiciclo**: Visualización de participantes

3. Haz clic en "Iniciar Sesión" (solo disponible para el Presidente)
4. Usa "Siguiente Pregunta" para avanzar
5. El cronómetro se activará automáticamente para cada turno
6. Usa "Siguiente Turno" para pasar al siguiente orador
7. Botones adicionales:
   - **Pregunta Decaída**: Si el diputado no está presente
   - **Llamada al Orden**: Para sancionar conductas inadecuadas
   - **Finalizar Sesión**: Termina la sesión

### Generar documentación

Una vez finalizada la sesión:

1. Haz clic en "Generar Diario de Sesiones" para obtener la transcripción completa
2. Haz clic en "Generar Acta" para obtener el resumen oficial
3. Puedes descargar ambos documentos en formato texto

## 🏗️ Arquitectura

### Stack Tecnológico

**Backend:**
- Node.js + Express
- TypeScript
- Socket.io (WebSocket)
- Arquitectura en capas (Modelos → Servicios → Controladores → Rutas)

**Frontend:**
- React 18
- TypeScript
- Vite (build tool)
- Tailwind CSS
- Socket.io Client
- Zustand (state management)
- React Router
- Axios (HTTP client)
- Lucide React (iconos)

### Estructura del Proyecto

```
Nuevo/
├── backend/
│   ├── src/
│   │   ├── models/
│   │   │   └── types.ts              # Tipos TypeScript
│   │   ├── services/
│   │   │   └── SesionService.ts      # Lógica de negocio
│   │   ├── controllers/
│   │   │   └── SesionController.ts   # Controladores HTTP
│   │   ├── routes/
│   │   │   └── sesiones.ts           # Rutas API
│   │   └── server.ts                 # Servidor Express + Socket.io
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Cronometro.tsx        # Cronómetro reglamentario
│   │   │   ├── Hemiciclo.tsx         # Visualización de participantes
│   │   │   └── PanelPresidente.tsx   # Panel de control
│   │   ├── pages/
│   │   │   ├── HomePage.tsx          # Página principal
│   │   │   └── SesionPage.tsx        # Página de sesión
│   │   ├── contexts/
│   │   │   └── SocketContext.tsx     # Context de WebSocket
│   │   ├── hooks/
│   │   │   └── useSesionStore.ts     # Store Zustand
│   │   ├── types/
│   │   │   └── types.ts              # Tipos TypeScript
│   │   ├── styles/
│   │   │   └── index.css             # Estilos globales
│   │   ├── App.tsx                   # Componente raíz
│   │   └── main.tsx                  # Entry point
│   ├── index.html
│   ├── package.json
│   ├── vite.config.ts
│   ├── tailwind.config.js
│   └── tsconfig.json
└── README.md
```

## ⚖️ Marco Legal

Esta aplicación simula fielmente los procedimientos establecidos en:

### Constitución Española de 1978

- **Art. 66.2**: Las Cortes controlan la acción del Gobierno
- **Art. 108**: El Gobierno responde ante el Congreso
- **Art. 111.1**: Sometimiento a interpelaciones y preguntas con "tiempo mínimo semanal"

### Reglamento del Congreso de los Diputados

- **Título IX** (Arts. 180-192): Control parlamentario
- **Art. 188.3**: Tiempo total de 5 minutos por pregunta oral
- **Art. 102**: Llamadas a la cuestión
- **Art. 103-104**: Llamadas al orden y sanciones
- **Art. 186.2**: Inadmisibilidad de preguntas

### Práctica Parlamentaria (XV Legislatura)

- **26 preguntas** por sesión de control
- **Miércoles 9:00h**: Horario habitual
- **Distribución proporcional**: PSOE 9, PP 6, VOX 2, Sumar 2, otros 1
- **Avisos temporales**: Amarillo 60", naranja 70", rojo 75"

## 🧩 Componentes Principales

### Backend

#### `SesionService`
Servicio principal que gestiona toda la lógica de negocio:
- Creación y gestión de sesiones
- Registro de preguntas y participantes
- Control de turnos y cronómetros
- Llamadas al orden
- Generación de Diario de Sesiones y Actas

#### `SesionController`
Controlador HTTP para operaciones REST.

#### WebSocket Server
Gestiona eventos en tiempo real:
- Sincronización de estado entre clientes
- Actualizaciones de cronómetro
- Notificaciones de cambios

### Frontend

#### `Cronometro`
Componente de cronómetro con:
- Conteo regresivo preciso
- Avisos visuales y textuales
- Colores según tiempo restante
- Mensajes reglamentarios

#### `Hemiciclo`
Visualización de participantes:
- Mesa del Congreso
- Banco del Gobierno
- Grupos parlamentarios con colores identificativos
- Estado de presencia/ausencia

#### `PanelPresidente`
Panel de control con:
- Botones de gestión de sesión
- Información de pregunta actual
- Sistema de llamadas al orden
- Progreso visual

#### `SesionPage`
Página principal de la sesión que integra todos los componentes y gestiona la comunicación WebSocket.

## 📡 API

### Endpoints REST

#### Sesiones

```
POST   /api/sesiones                           Crear sesión
GET    /api/sesiones                           Listar sesiones
GET    /api/sesiones/:id                       Obtener sesión
DELETE /api/sesiones/:id                       Eliminar sesión
```

#### Participantes

```
POST   /api/sesiones/:id/participantes         Agregar participante
```

#### Preguntas

```
POST   /api/sesiones/:id/preguntas             Registrar pregunta
POST   /api/sesiones/:id/preguntas/:preguntaId/decaida
                                               Marcar pregunta decaída
POST   /api/sesiones/:id/preguntas/:preguntaId/intervencion
                                               Registrar intervención
POST   /api/sesiones/:id/preguntas/:preguntaId/siguiente-turno
                                               Avanzar turno
```

#### Control de Sesión

```
POST   /api/sesiones/:id/iniciar               Iniciar sesión
POST   /api/sesiones/:id/siguiente-pregunta    Siguiente pregunta
POST   /api/sesiones/:id/finalizar             Finalizar sesión
POST   /api/sesiones/:id/llamadas              Registrar llamada
```

#### Documentación

```
GET    /api/sesiones/:id/diario-sesiones       Generar Diario de Sesiones
GET    /api/sesiones/:id/acta                  Generar Acta
```

## 🔌 WebSocket Events

### Client → Server

```typescript
'join-session'        (sesionId: string)
'leave-session'       (sesionId: string)
'start-session'       (sesionId: string)
'next-question'       (sesionId: string)
'next-turn'           ({ sesionId, preguntaId })
'register-intervention' ({ sesionId, data })
'call-to-order'       ({ sesionId, data })
'question-declined'   ({ sesionId, preguntaId, motivo })
'timer-update'        ({ sesionId, preguntaId, tiempo })
'end-session'         (sesionId: string)
```

### Server → Client

```typescript
'session-state'       (sesion: Sesion)
'session-started'     (sesion: Sesion)
'question-started'    (pregunta: Pregunta)
'turn-changed'        ({ turno, sesion })
'intervention-registered' (intervencion: Intervencion)
'order-called'        (llamada: LlamadaOrden)
'question-declined-confirmed' ({ preguntaId, motivo })
'timer-tick'          ({ preguntaId, tiempo })
'session-ended'       (sesion: Sesion)
'no-more-questions'   ()
```

## 🎓 Uso Educativo

Esta aplicación es ideal para:

- **Universidades**: Clases de Derecho Constitucional, Ciencia Política
- **Másteres**: Derecho Parlamentario, Estudios Legislativos
- **Simulaciones**: Modelo de Congreso de los Diputados (estilo SICE, MEP)
- **Formación**: Capacitación de funcionarios de las Cortes
- **Divulgación**: Educación cívica y comprensión del sistema democrático

### Ventajas Pedagógicas

1. **Aprendizaje vivencial**: Los participantes experimentan directamente el funcionamiento parlamentario
2. **Rigor procedimental**: Fidelidad al Reglamento real
3. **Documentación**: Generación de documentos oficiales reales
4. **Flexibilidad**: Adaptable a diferentes niveles educativos
5. **Escalabilidad**: Desde 5 hasta 350 participantes simultáneos

## 📚 Referencias

- [Constitución Española de 1978](https://www.boe.es/buscar/act.php?id=BOE-A-1978-31229)
- [Reglamento del Congreso de los Diputados](https://www.congreso.es/web/guest/cem/normas/reglamento)
- [Sesiones de Control - Congreso.es](https://www.congreso.es/)
- [Diario de Sesiones del Congreso](https://www.congreso.es/busqueda-de-diarios-de-sesiones)

## 🤝 Contribuciones

Las contribuciones son bienvenidas. Por favor:

1. Fork el repositorio
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📄 Licencia

Este proyecto está bajo licencia MIT.

## 👥 Autores

Proyecto desarrollado como herramienta educativa para la comprensión del funcionamiento del Congreso de los Diputados de España.

## 🙏 Agradecimientos

- Al Congreso de los Diputados por la documentación pública
- A SICE Asociación por su modelo de simulación parlamentaria
- A la comunidad educativa por el feedback y sugerencias

---

**Nota**: Esta es una aplicación con fines exclusivamente educativos. No tiene afiliación oficial con el Congreso de los Diputados ni con las Cortes Generales de España.

🏛️ **¡Viva la democracia parlamentaria!** 🇪🇸