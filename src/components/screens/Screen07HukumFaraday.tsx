import React, { useEffect, useState } from 'react';
import { Gauge, Zap, Sliders } from 'lucide-react';
import { useModul } from '../../context/ModulContext';
import { SaveAnswersBar } from '../common/SaveAnswersBar';

export const Screen07HukumFaraday: React.FC = () => {
  const { state, updateState } = useModul();
  const [phase, setPhase] = useState(0);

  // Speed slider controls oscillation frequency
  useEffect(() => {
    const timer = setInterval(() => {
      setPhase((p) => (p + 0.025 * state.faradaySpeed) % (Math.PI * 2));
    }, 30);
    return () => clearInterval(timer);
  }, [state.faradaySpeed]);

  // Physics model: Peak EMF proportional to N * (ΔΦ/Δt) * B
  const peakEmf = (state.faradayTurns / 100) * (state.faradaySpeed * 0.25) * state.faradayB;
  // Magnet moves from x=0 to x=128 so magnet enters deeply into the hollow coil!
  const magnetDisplacement = 64 + Math.sin(phase) * 64;
  // Magnet right edge is 156 + magnetDisplacement; coil starts at x=200 -> active only while magnet is inside coil
  const isInsideCoil = 156 + magnetDisplacement >= 200;
  const instantEmf = isInsideCoil ? peakEmf * Math.cos(phase) : 0;
  const absInstant = Math.abs(instantEmf);
  const ledIntensity = isInsideCoil ? Math.min(1, peakEmf / 12) : 0;

  // Voltmeter needle angle (-60 to +60 deg)
  const needleAngle = Math.max(-65, Math.min(65, (instantEmf / 12) * 65));

  return (
    <div className="space-y-6">
      <div className="card p-6 sm:p-8 space-y-6">
        <div className="space-y-6">
          <div className="space-y-2 border-b border-slate-200 pb-5">
            <div className="badge inline-flex items-center gap-2 px-3.5 py-1.5 bg-brand-50 border-brand-200 text-brand-700 text-xs font-bold font-mono">
              <Zap className="w-4 h-4 text-brand-700" aria-hidden="true" />
              <span>EKSPLORASI KONSEP • HUKUM FARADAY</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-display font-bold text-slate-900">
              GGL Induksi &amp; Hukum Faraday
            </h1>
          </div>

          {/* Sub-bagian: Gaya Gerak Listrik Induksi (GGL) */}
          <section className="space-y-4">
            <div className="space-y-1">
              <h2 className="text-xl sm:text-2xl font-display font-bold text-slate-900">
                Gaya Gerak Listrik Induksi (GGL)
              </h2>
              <h3 className="text-base sm:text-lg font-display font-semibold text-brand-700">
                Apa yang Membuat Air dan Listrik Dapat Mengalir?
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <figure className="space-y-1.5">
                <img
                  src="/media/ggl-pompa.jpeg"
                  alt="Air keluar dari pompa melalui pipa menuju penampungan"
                  className="w-full h-48 object-cover rounded-lg border border-slate-200"
                />
                <figcaption className="text-xs text-slate-600 font-medium">
                  Gambar 4. Air keluar dari pompa melalui pipa
                </figcaption>
              </figure>
              <figure className="space-y-1.5">
                <img
                  src="/media/ggl-baterai.jpeg"
                  alt="Rangkaian baterai, sakelar, dan lampu yang menyala karena arus listrik"
                  className="w-full h-48 object-cover rounded-lg border border-slate-200"
                />
                <figcaption className="text-xs text-slate-600 font-medium">
                  Gambar 5. Lampu menyala karena ada arus listrik
                </figcaption>
              </figure>
            </div>

            <div className="text-sm font-medium text-slate-700 leading-relaxed max-w-3xl space-y-3">
              <p>
                Pernahkah kalian melihat pompa air? Ketika pompa dioperasikan, air dapat mengalir melalui pipa menuju tempat penampungan. Namun, apa yang membuat air tersebut dapat bergerak?
              </p>
              <p>
                Pompa memberikan energi kepada air sehingga air dapat mengalir. Tanpa adanya pompa atau sumber energi yang menghasilkan perbedaan tekanan, air tidak akan mengalir secara terus-menerus melalui sistem tersebut.
              </p>
              <p>Sekarang, perhatikan fenomena yang berbeda.</p>
              <p>
                Ketika sebuah baterai dihubungkan dengan lampu melalui kabel dan sakelar, lampu dapat menyala saat sakelar ditutup. Baterai memberikan energi kepada muatan listrik sehingga muatan dapat bergerak melalui rangkaian dan menghasilkan arus listrik.
              </p>
              <p>
                Kedua fenomena tersebut memiliki kesamaan. Air membutuhkan sumber energi agar dapat mengalir, demikian pula muatan listrik membutuhkan sumber energi agar dapat bergerak dalam rangkaian. Kemampuan sumber listrik memberikan energi kepada setiap satuan muatan disebut <strong className="text-brand-700">Gaya Gerak Listrik (GGL)</strong>.
              </p>
            </div>

            <div className="max-w-xl space-y-3 rounded-xl bg-slate-50 border border-slate-200 p-5">
              <div className="py-4 px-4 rounded-xl bg-white border border-slate-200 text-center font-mono text-2xl font-bold text-brand-700">
                ε = W / q
              </div>
              <div className="text-xs sm:text-sm font-medium text-slate-700 space-y-1">
                <p className="font-bold text-slate-900">Keterangan:</p>
                <ul className="list-disc pl-5 space-y-0.5">
                  <li><strong className="font-mono text-slate-900">ε</strong> = GGL (volt)</li>
                  <li><strong className="font-mono text-slate-900">W</strong> = energi yang diberikan sumber (joule)</li>
                  <li><strong className="font-mono text-slate-900">q</strong> = muatan listrik (coulomb)</li>
                </ul>
              </div>
            </div>

            <div className="text-sm font-medium text-slate-700 leading-relaxed max-w-3xl space-y-3">
              <p>
                Sebagai contoh, baterai dengan GGL 9 volt secara ideal memberikan energi sebesar 9 joule kepada setiap 1 coulomb muatan listrik.
              </p>
              <p>
                Menariknya, sumber GGL tidak hanya berasal dari baterai. Generator juga dapat menghasilkan GGL melalui proses induksi elektromagnetik.
              </p>
            </div>

            <div className="p-5 rounded-xl bg-brand-50 border border-brand-200 space-y-1.5 max-w-3xl">
              <p className="text-sm sm:text-base font-display font-bold text-brand-900">
                Bagaimana sebuah magnet yang digerakkan di dekat kumparan dapat menghasilkan GGL, padahal tidak ada baterai yang dihubungkan ke kumparan?
              </p>
              <p className="text-sm font-medium text-slate-700">
                Pertanyaan inilah yang akan membawa kalian mempelajari GGL induksi dan selanjutnya memahami Hukum Faraday.
              </p>
            </div>
          </section>

          {/* Sub-bagian: Hukum Faraday */}
          <section className="space-y-4 pt-2 border-t border-slate-200">
            <h2 className="text-xl sm:text-2xl font-display font-bold text-slate-900">
              Hukum Faraday
            </h2>
            <p className="text-sm font-medium text-slate-700 leading-relaxed max-w-3xl">
              Pada fenomena sebelumnya, kita telah mengetahui bahwa baterai dapat memberikan energi kepada muatan listrik sehingga menghasilkan arus listrik dalam suatu rangkaian. Namun, ternyata baterai bukan satu-satunya sumber GGL.
            </p>

            <figure className="space-y-1.5 max-w-3xl">
              <img
                src="/media/faraday-senter.jpeg"
                alt="Senter engkol dengan diagram bagian dalam: engkol, magnet berputar, kumparan, dan LED"
                className="w-full max-h-80 object-contain rounded-lg border border-slate-200 bg-white"
              />
              <figcaption className="text-xs text-slate-600 font-medium">
                Gambar 6. Senter Engkol
              </figcaption>
            </figure>

            <div className="text-sm font-medium text-slate-700 leading-relaxed max-w-3xl space-y-3">
              <p>
                Melalui senter engkol, kita dapat melihat bahwa energi listrik juga dapat dihasilkan dari energi mekanik. Ketika engkol diputar, generator di dalam senter bekerja menghasilkan GGL induksi sehingga lampu dapat menyala. Hal ini menunjukkan bahwa perubahan medan magnet yang menembus kumparan dapat menghasilkan GGL. Perubahan tersebut berkaitan dengan perubahan fluks magnetik terhadap waktu.
              </p>
              <div className="space-y-1.5">
                <p className="font-bold text-slate-900">Pertanyaan berikutnya adalah:</p>
                <ul className="list-disc pl-5 space-y-1">
                  <li>Apakah besar GGL induksi selalu sama?</li>
                  <li>Apa yang menentukan besar GGL yang dihasilkan?</li>
                  <li>Apakah semakin cepat perubahan fluks magnetik akan menghasilkan GGL yang semakin besar?</li>
                </ul>
              </div>
              <p>
                Untuk menjawab pertanyaan tersebut, Michael Faraday menemukan hubungan antara perubahan fluks magnetik dan GGL induksi yang kemudian dikenal sebagai <strong className="text-brand-700">Hukum Faraday</strong>.
              </p>
            </div>

            <div className="p-5 rounded-xl bg-brand-50 border border-brand-200 max-w-3xl">
              <p className="text-sm font-medium text-slate-800 leading-relaxed">
                <strong className="text-brand-900">GGL induksi</strong> adalah beda potensial yang timbul ketika fluks magnetik yang melingkupi rangkaian berubah. Jika rangkaian tertutup dan memiliki hambatan, GGL dapat mendorong arus induksi.
              </p>
            </div>

            <p className="text-sm font-medium text-slate-700 leading-relaxed max-w-3xl">
              Hukum Faraday menjelaskan bahwa perubahan fluks magnetik yang menembus kumparan dapat menghasilkan{' '}
              <strong className="text-brand-700 font-bold">Gaya Gerak Listrik (GGL) induksi</strong>. Semakin cepat perubahan fluks magnetik, semakin besar GGL induksi yang dihasilkan.
            </p>
          </section>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Equation & Controls ("Coba ubah!") */}
          <div className="lg:col-span-5 rounded-xl bg-slate-50 border border-slate-200 p-5 space-y-5">
            <div>
              <div className="text-xs font-mono font-bold text-slate-600 mb-2">PERSAMAAN HUKUM FARADAY</div>
              <div className="py-4 px-4 rounded-xl bg-white border border-slate-200 text-center font-mono text-2xl font-bold text-brand-700">
                ε = -N · (ΔΦ / Δt)
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-brand-700">
                <Sliders className="w-4 h-4" />
                <span>Fitur “Coba Ubah!”</span>
              </div>

              {/* N Slider */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-slate-800">Jumlah lilitan (N)</span>
                  <span className="font-mono font-bold text-slate-900">{state.faradayTurns} lilitan</span>
                </div>
                <input
                  type="range"
                  min={100}
                  max={1000}
                  step={50}
                  value={state.faradayTurns}
                  onChange={(e) => updateState('faradayTurns', Number(e.target.value))}
                  className="w-full slider"
                />
              </div>

              {/* Speed ΔΦ/Δt Slider */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-slate-800">Kecepatan gerak (ΔΦ/Δt)</span>
                  <span className="font-mono font-bold text-slate-900">Level {state.faradaySpeed} / 10</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={10}
                  step={1}
                  value={state.faradaySpeed}
                  onChange={(e) => updateState('faradaySpeed', Number(e.target.value))}
                  className="w-full slider"
                />
              </div>

              {/* B Strength Slider */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-slate-800">Kekuatan magnet (B)</span>
                  <span className="font-mono font-bold text-slate-900">{state.faradayB.toFixed(1)} T</span>
                </div>
                <input
                  type="range"
                  min={0.4}
                  max={2.0}
                  step={0.2}
                  value={state.faradayB}
                  onChange={(e) => updateState('faradayB', Number(e.target.value))}
                  className="w-full slider"
                />
              </div>
            </div>

            <div className="p-4 rounded-xl bg-white border border-slate-200 text-xs text-slate-800 space-y-1.5 font-medium">
              <div className="font-bold text-slate-900">Kesimpulan Sistem Real-Time:</div>
              <p>
                Puncak GGL Induksi terukur:{' '}
                <span className="font-mono font-bold text-brand-700">{peakEmf.toFixed(2)} Volt</span>.{' '}
                {peakEmf >= 8
                  ? 'GGL induksi SANGAT BESAR (LED menyala sangat terang)!'
                  : peakEmf >= 3.5
                  ? 'GGL induksi SEDANG (LED menyala cukup terang).'
                  : 'GGL induksi RENDAH (LED redup — coba tambah N, kecepatan, atau B!).'}
              </p>
            </div>
          </div>

          {/* Live Voltmeter + Magnet-Coil Animation */}
          <div className="lg:col-span-7 rounded-xl bg-slate-50 border border-slate-200 p-5 space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <span className="flex items-center gap-2 text-xs font-mono font-bold text-brand-700">
                <Gauge className="w-4 h-4 text-brand-700" />
                <span>GALVANOMETER & SIMULASI GGL INDUKSI</span>
              </span>
              <span className="font-mono text-sm font-bold text-brand-700 bg-white px-3 py-1 rounded-lg border border-slate-200">
                ε(t) = {instantEmf >= 0 ? '+' : ''}{instantEmf.toFixed(2)} V
              </span>
            </div>

            <div className="sim-canvas p-2.5">
              <svg viewBox="0 0 480 250" className="w-full h-auto">
              {/* Hollow Coil Bobbin & Back Windings */}
              <rect x="200" y="110" width="110" height="76" rx="10" fill="#F1F5F9" stroke="#CBD5E1" strokeWidth="1.2" />
              {Array.from({ length: Math.min(12, Math.max(3, Math.round(state.faradayTurns / 90))) }).map((_, i, arr) => {
                const cx = 210 + (i * 90) / Math.max(1, arr.length - 1);
                return (
                  <path
                    key={`back-${i}`}
                    d={`M ${cx} 110 A 7 38 0 0 0 ${cx} 186`}
                    fill="none"
                    stroke="#B45309"
                    strokeWidth="3"
                  />
                );
              })}

              {/* Moving Magnet (Slides INSIDE the coil!) */}
              <g transform={`translate(${magnetDisplacement}, 0)`}>
                <rect x="52" y="131" width="52" height="34" rx="4" fill="#2563EB" stroke="#1D4ED8" strokeWidth="1" />
                <rect x="104" y="131" width="52" height="34" rx="4" fill="#DC2626" stroke="#B91C1C" strokeWidth="1" />
                <text x="78" y="153" textAnchor="middle" fill="#fff" fontSize="13" fontWeight="bold" fontFamily="JetBrains Mono">S</text>
                <text x="130" y="153" textAnchor="middle" fill="#fff" fontSize="13" fontWeight="bold" fontFamily="JetBrains Mono">U</text>
              </g>

              {/* Front Half of Variable Coil Windings */}
              <g>
                {Array.from({ length: Math.min(12, Math.max(3, Math.round(state.faradayTurns / 90))) }).map((_, i, arr) => {
                  const cx = 210 + (i * 90) / Math.max(1, arr.length - 1);
                  return (
                    <path
                      key={`front-${i}`}
                      d={`M ${cx} 110 A 7 38 0 0 1 ${cx} 186`}
                      fill="none"
                      stroke="#D97706"
                      strokeWidth="3.2"
                      strokeLinecap="round"
                    />
                  );
                })}
                <text x="255" y="205" textAnchor="middle" fill="#475569" fontSize="11" fontFamily="JetBrains Mono">
                  N = {state.faradayTurns} Lilitan
                </text>
              </g>

              {/* Analog Galvanometer / Voltmeter */}
              <g transform="translate(365, 65)">
                <rect x="-65" y="-48" width="130" height="86" rx="10" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
                <path d="M -48 16 A 48 48 0 0 1 48 16" fill="none" stroke="#94A3B8" strokeWidth="2" />
                <text x="-45" y="28" fill="#DC2626" fontSize="9" fontFamily="JetBrains Mono">-</text>
                <text x="0" y="-26" textAnchor="middle" fill="#475569" fontSize="9" fontFamily="JetBrains Mono">0V</text>
                <text x="42" y="28" fill="#059669" fontSize="9" fontFamily="JetBrains Mono">+</text>
                <g transform={`translate(0, 18) rotate(${needleAngle})`}>
                  <line x1="0" y1="0" x2="0" y2="-45" stroke="#2563EB" strokeWidth="2.5" strokeLinecap="round" />
                </g>
                <circle cx="0" cy="18" r="4" fill="#0F172A" />
              </g>

              {/* LED Indicator */}
              <g transform="translate(365, 165)">
                <circle cx="0" cy="0" r={22 + ledIntensity * 22} fill="#FBBF24" fillOpacity={(absInstant / Math.max(1, peakEmf)) * ledIntensity * 0.65} />
                <circle cx="0" cy="0" r="14" fill="#F59E0B" fillOpacity={0.25 + ledIntensity * 0.75} stroke="#D97706" strokeWidth="2" />
                <text x="0" y="34" textAnchor="middle" fill="#475569" fontSize="10" fontFamily="JetBrains Mono">
                  LED ({Math.round(ledIntensity * 100)}%)
                </text>
              </g>

              {/* Wires */}
              <path d="M 210 186 L 210 228 L 350 228 L 350 180" fill="none" stroke="#94A3B8" strokeWidth="2" />
              <path d="M 300 186 L 300 218 L 380 218 L 380 180" fill="none" stroke="#94A3B8" strokeWidth="2" />
            </svg>
            </div>
          </div>
        </div>

        {/* Analytical Question */}
        <div className="p-6 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
          <label htmlFor="faraday-question" className="block text-sm font-display font-bold text-slate-900">
            Pertanyaan: Faktor apa yang paling berpengaruh terhadap besar GGL induksi? Berikan alasan berdasarkan hasil eksperimen virtual di atas!
          </label>
          <textarea
            id="faraday-question"
            rows={3}
            value={state.faradayFactorAnswer}
            onChange={(e) => updateState('faradayFactorAnswer', e.target.value)}
            placeholder="Tuliskan analisis hubungan antara N, ΔΦ/Δt, dan B terhadap GGL induksi..."
            className="input w-full p-4 text-sm"
          />
        </div>
        <SaveAnswersBar />
      </div>
    </div>
  );
};

