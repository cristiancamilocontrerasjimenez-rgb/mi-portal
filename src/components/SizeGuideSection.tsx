import { useState } from 'react';
import { UNIVERSAL_SIZE_CHART } from '../shared/types.ts';

export function SizeGuideSection() {
  const [group, setGroup] = useState<'adulto' | 'infantil'>('adulto');
  const [footCm, setFootCm] = useState('');

  const rows = UNIVERSAL_SIZE_CHART.filter((s) =>
    group === 'infantil' ? Number(s.eu) <= 34 : Number(s.eu) >= 35,
  );

  const recommended = (() => {
    const val = Number(footCm.replace(',', '.'));
    if (!Number.isFinite(val) || val < 13 || val > 32) return null;
    // Match closest size >= foot length + 0.5cm comfort margin
    const targetCm = val + 0.4;
    return (
      UNIVERSAL_SIZE_CHART.find((s) => s.cm >= targetCm) ??
      UNIVERSAL_SIZE_CHART[UNIVERSAL_SIZE_CHART.length - 1]
    );
  })();

  return (
    <section id="tallas" className="py-12 sm:py-16 border-t border-black/8 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Explanation & CM Calculator */}
          <div className="lg:col-span-4 space-y-6">
            <div>
              <p className="text-xs font-medium text-[#5A5A63]">
                Conversor universal · Niños, mujer y hombre
              </p>
              <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#111113]">
                Guía de tallas de toda clase
              </h2>
              <p className="mt-3 text-sm text-[#4A4A52] leading-relaxed">
                Cada horma en My Portal incluye equivalencias verificadas entre tallaje Europeo (EU), Estadounidense (US), Británico (UK) y longitud en centímetros (CM).
              </p>
            </div>

            <div className="p-5 bg-[#F7F7F5] rounded-xl border border-black/8 space-y-3">
              <label
                htmlFor="foot-cm-input"
                className="block text-xs font-semibold text-[#111113]"
              >
                Calcula tu talla según la medida de tu pie (cm)
              </label>
              <input
                id="foot-cm-input"
                type="number"
                step="0.1"
                min="13"
                max="32"
                value={footCm}
                onChange={(e) => setFootCm(e.target.value)}
                placeholder="Ej: 26.2"
                className="w-full h-11 px-3.5 bg-white border border-black/10 rounded-lg text-sm font-mono tabular-nums text-[#111113] focus:outline-none focus:border-[#1D4ED8]"
              />
              {recommended ? (
                <div className="pt-2 text-xs text-[#111113] space-y-1">
                  <p className="text-[#5A5A63]">Talla sugerida:</p>
                  <p className="font-mono text-sm font-semibold tabular-nums">
                    EU {recommended.eu} · US {recommended.us} · UK {recommended.uk} ({recommended.cm} cm)
                  </p>
                </div>
              ) : (
                <p className="text-xs text-[#6B6B74]">
                  Ingresa una medida entre 13 cm y 31 cm para obtener la equivalencia recomendada.
                </p>
              )}
            </div>
          </div>

          {/* Right Equivalence Table */}
          <div className="lg:col-span-8 space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div className="inline-flex items-center p-1 bg-[#F2F2EE] rounded-lg">
                <button
                  type="button"
                  onClick={() => setGroup('adulto')}
                  className={`px-4 py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                    group === 'adulto'
                      ? 'bg-white text-[#111113] shadow-xs'
                      : 'text-[#5A5A63] hover:text-[#111113]'
                  }`}
                >
                  Adulto y Juvenil (EU 35–47)
                </button>
                <button
                  type="button"
                  onClick={() => setGroup('infantil')}
                  className={`px-4 py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                    group === 'infantil'
                      ? 'bg-white text-[#111113] shadow-xs'
                      : 'text-[#5A5A63] hover:text-[#111113]'
                  }`}
                >
                  Infantil (EU 24–34)
                </button>
              </div>
            </div>

            <div className="overflow-x-auto border border-black/8 rounded-xl">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#F7F7F5] border-b border-black/8 text-xs font-semibold text-[#5A5A63]">
                    <th className="py-3 px-4">EU</th>
                    <th className="py-3 px-4">US</th>
                    <th className="py-3 px-4">UK</th>
                    <th className="py-3 px-4 text-right">Largo (CM)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/6 text-sm font-mono tabular-nums">
                  {rows.map((row) => (
                    <tr
                      key={row.eu}
                      className={`transition-colors ${
                        recommended?.eu === row.eu
                          ? 'bg-[#1D4ED8]/8 text-[#1D4ED8] font-semibold'
                          : 'hover:bg-[#F7F7F5]/70 text-[#111113]'
                      }`}
                    >
                      <td className="py-2.5 px-4">{row.eu}</td>
                      <td className="py-2.5 px-4">{row.us}</td>
                      <td className="py-2.5 px-4">{row.uk}</td>
                      <td className="py-2.5 px-4 text-right">{row.cm.toFixed(1)} cm</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
