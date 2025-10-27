import { create } from 'zustand';
import { Sesion, Pregunta, Participante, Intervencion, LlamadaOrden } from '../types/types';

interface SesionStore {
  sesion: Sesion | null;
  preguntaActual: Pregunta | null;
  tiempoRestante: number;
  cronometroActivo: boolean;

  setSesion: (sesion: Sesion) => void;
  updateSesion: (updater: (sesion: Sesion) => Sesion) => void;
  setPreguntaActual: (pregunta: Pregunta | null) => void;
  setTiempoRestante: (tiempo: number) => void;
  setCronometroActivo: (activo: boolean) => void;
  agregarIntervencion: (intervencion: Intervencion) => void;
  agregarLlamada: (llamada: LlamadaOrden) => void;
  reset: () => void;
}

export const useSesionStore = create<SesionStore>((set) => ({
  sesion: null,
  preguntaActual: null,
  tiempoRestante: 75,
  cronometroActivo: false,

  setSesion: (sesion) => set({ sesion }),

  updateSesion: (updater) => set((state) => {
    if (!state.sesion) return state;
    return { sesion: updater(state.sesion) };
  }),

  setPreguntaActual: (pregunta) => set({ preguntaActual: pregunta }),

  setTiempoRestante: (tiempo) => set({ tiempoRestante: tiempo }),

  setCronometroActivo: (activo) => set({ cronometroActivo: activo }),

  agregarIntervencion: (intervencion) => set((state) => {
    if (!state.sesion) return state;
    return {
      sesion: {
        ...state.sesion,
        intervenciones: [...state.sesion.intervenciones, intervencion]
      }
    };
  }),

  agregarLlamada: (llamada) => set((state) => {
    if (!state.sesion) return state;
    return {
      sesion: {
        ...state.sesion,
        llamadasOrden: [...state.sesion.llamadasOrden, llamada]
      }
    };
  }),

  reset: () => set({
    sesion: null,
    preguntaActual: null,
    tiempoRestante: 75,
    cronometroActivo: false
  })
}));
