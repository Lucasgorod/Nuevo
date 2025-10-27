import React from 'react';
import { Participante, GrupoParlamentario, RolParticipante } from '../types/types';
import { Users, Crown, Gavel } from 'lucide-react';

interface HemicicloProps {
  participantes: Participante[];
}

const coloresGrupos: Record<GrupoParlamentario, string> = {
  [GrupoParlamentario.PSOE]: 'bg-red-500',
  [GrupoParlamentario.PP]: 'bg-blue-600',
  [GrupoParlamentario.VOX]: 'bg-green-700',
  [GrupoParlamentario.SUMAR]: 'bg-pink-500',
  [GrupoParlamentario.ERC]: 'bg-yellow-500',
  [GrupoParlamentario.JUNTS]: 'bg-yellow-400',
  [GrupoParlamentario.EH_BILDU]: 'bg-green-500',
  [GrupoParlamentario.PNV]: 'bg-green-600',
  [GrupoParlamentario.MIXTO]: 'bg-gray-400'
};

export const Hemiciclo: React.FC<HemicicloProps> = ({ participantes }) => {
  const mesa = participantes.filter(p =>
    [RolParticipante.PRESIDENTE, RolParticipante.VICEPRESIDENTE, RolParticipante.SECRETARIO].includes(p.rol)
  );

  const gobierno = participantes.filter(p =>
    [RolParticipante.PRESIDENTE_GOBIERNO, RolParticipante.MINISTRO].includes(p.rol)
  );

  const diputados = participantes.filter(p => p.rol === RolParticipante.DIPUTADO);

  const diputadosPorGrupo = diputados.reduce((acc, dip) => {
    if (!dip.grupoParlamentario) return acc;
    if (!acc[dip.grupoParlamentario]) {
      acc[dip.grupoParlamentario] = [];
    }
    acc[dip.grupoParlamentario].push(dip);
    return acc;
  }, {} as Record<GrupoParlamentario, Participante[]>);

  const renderParticipante = (p: Participante, showIcon = false) => (
    <div
      key={p.id}
      className={`flex items-center space-x-2 px-3 py-2 rounded-md text-sm ${
        p.presente ? 'bg-white shadow' : 'bg-gray-200 opacity-50'
      }`}
      title={`${p.nombre}${p.cargo ? ` - ${p.cargo}` : ''}`}
    >
      {showIcon && p.rol === RolParticipante.PRESIDENTE_GOBIERNO && (
        <Crown size={16} className="text-yellow-600" />
      )}
      <span className={`font-medium ${!p.presente ? 'line-through' : ''}`}>
        {p.nombre}
      </span>
      {!p.presente && <span className="text-xs text-red-600">(Ausente)</span>}
    </div>
  );

  return (
    <div className="w-full space-y-6">
      {/* Mesa del Congreso */}
      <div className="bg-congreso-azul text-white p-6 rounded-lg shadow-lg">
        <div className="flex items-center justify-center mb-4">
          <Gavel className="mr-2" size={24} />
          <h3 className="text-xl font-bold">Mesa del Congreso</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {mesa.map(p => (
            <div key={p.id} className="bg-white/10 p-3 rounded">
              <div className="text-xs text-congreso-oro font-semibold mb-1">
                {p.rol.toUpperCase()}
              </div>
              <div className="font-medium">{p.nombre}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Gobierno */}
        <div className="bg-purple-50 p-4 rounded-lg shadow">
          <div className="flex items-center mb-3">
            <Crown className="mr-2 text-purple-700" size={20} />
            <h3 className="text-lg font-bold text-purple-900">Banco del Gobierno</h3>
          </div>
          <div className="space-y-2">
            {gobierno.length > 0 ? (
              gobierno.map(p => renderParticipante(p, true))
            ) : (
              <p className="text-sm text-gray-500 italic">No hay miembros del Gobierno</p>
            )}
          </div>
        </div>

        {/* Hemiciclo - Grupos Parlamentarios */}
        <div className="lg:col-span-2 bg-gray-50 p-4 rounded-lg shadow">
          <div className="flex items-center mb-3">
            <Users className="mr-2 text-gray-700" size={20} />
            <h3 className="text-lg font-bold text-gray-900">Grupos Parlamentarios</h3>
          </div>

          <div className="space-y-4">
            {Object.entries(diputadosPorGrupo).map(([grupo, dips]) => (
              <div key={grupo}>
                <div className="flex items-center mb-2">
                  <div className={`w-4 h-4 rounded-full mr-2 ${coloresGrupos[grupo as GrupoParlamentario]}`} />
                  <h4 className="font-bold text-sm">{grupo}</h4>
                  <span className="ml-2 text-xs text-gray-500">({dips.length})</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 pl-6">
                  {dips.map(p => renderParticipante(p))}
                </div>
              </div>
            ))}
          </div>

          {diputados.length === 0 && (
            <p className="text-sm text-gray-500 italic">No hay diputados registrados</p>
          )}
        </div>
      </div>

      {/* Resumen */}
      <div className="bg-blue-50 p-4 rounded-lg">
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <div className="text-2xl font-bold text-blue-900">{mesa.length}</div>
            <div className="text-sm text-blue-700">Mesa</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-purple-900">{gobierno.length}</div>
            <div className="text-sm text-purple-700">Gobierno</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-gray-900">{diputados.length}</div>
            <div className="text-sm text-gray-700">Diputados</div>
          </div>
        </div>
      </div>
    </div>
  );
};
