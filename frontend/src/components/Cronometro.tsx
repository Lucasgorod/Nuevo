import React, { useEffect, useState } from 'react';
import { Clock, AlertCircle } from 'lucide-react';
import { clsx } from 'clsx';

interface CronometroProps {
  tiempoInicial: number; // en segundos
  activo: boolean;
  onTiempoAgotado?: () => void;
  onTick?: (tiempo: number) => void;
  avisoAmarillo?: number; // segundos para aviso amarillo
  avisoNaranja?: number; // segundos para aviso naranja
}

export const Cronometro: React.FC<CronometroProps> = ({
  tiempoInicial,
  activo,
  onTiempoAgotado,
  onTick,
  avisoAmarillo = 60,
  avisoNaranja = 70
}) => {
  const [tiempo, setTiempo] = useState(tiempoInicial);

  useEffect(() => {
    setTiempo(tiempoInicial);
  }, [tiempoInicial]);

  useEffect(() => {
    if (!activo) return;

    const intervalo = setInterval(() => {
      setTiempo((t) => {
        const nuevoTiempo = t - 1;

        if (onTick) {
          onTick(nuevoTiempo);
        }

        if (nuevoTiempo <= 0) {
          if (onTiempoAgotado) {
            onTiempoAgotado();
          }
          return 0;
        }

        return nuevoTiempo;
      });
    }, 1000);

    return () => clearInterval(intervalo);
  }, [activo, onTiempoAgotado, onTick]);

  const formatearTiempo = (segundos: number): string => {
    const mins = Math.floor(segundos / 60);
    const secs = segundos % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const obtenerColor = (): string => {
    const tiempoTranscurrido = tiempoInicial - tiempo;

    if (tiempo <= 0) {
      return 'bg-red-600 text-white animate-pulse';
    } else if (tiempoTranscurrido >= avisoNaranja) {
      return 'bg-orange-500 text-white';
    } else if (tiempoTranscurrido >= avisoAmarillo) {
      return 'bg-yellow-500 text-black';
    }

    return 'bg-green-600 text-white';
  };

  const obtenerMensaje = (): string | null => {
    const tiempoTranscurrido = tiempoInicial - tiempo;

    if (tiempo <= 0) {
      return 'TIEMPO AGOTADO';
    } else if (tiempoTranscurrido >= avisoNaranja) {
      return 'Señoría, concluya por favor';
    } else if (tiempoTranscurrido >= avisoAmarillo) {
      return 'Señoría, va a agotar su tiempo';
    }

    return null;
  };

  return (
    <div className="flex flex-col items-center space-y-2">
      <div className={clsx(
        'flex items-center justify-center px-8 py-4 rounded-lg font-mono text-4xl font-bold transition-all duration-300',
        obtenerColor()
      )}>
        <Clock className="mr-3" size={40} />
        {formatearTiempo(tiempo)}
      </div>

      {obtenerMensaje() && (
        <div className={clsx(
          'flex items-center px-4 py-2 rounded-md text-sm font-semibold',
          tiempo <= 0 ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'
        )}>
          <AlertCircle className="mr-2" size={16} />
          {obtenerMensaje()}
        </div>
      )}

      {!activo && (
        <div className="text-sm text-gray-500">
          Cronómetro pausado
        </div>
      )}
    </div>
  );
};
