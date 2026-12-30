import React, { useEffect, useRef, useState } from 'react';
import { Compass, ArrowLeft, ArrowRight, RotateCw, RotateCcw, Play, Pause, Lightbulb } from 'lucide-react';
import { useModul } from '../../context/ModulContext';
import { SaveAnswersBar } from '../common/SaveAnswersBar';

const COIL_X_LIST = [220, 234, 248, 262, 276, 290];
const COIL_CY = 93;
const COIL_RX = 8;
const COIL_RY = 34;
// Magnet right edge = 135 + magnetPos; coil starts at x = 212 -> magnet enters coil when magnetPos >= 78
const COIL_ENTRY_POS = 78;

export const Screen08HukumLenz: React.FC = () => {
  const { state, updateState } = useModul();
  const [isPlaying, setIsPlaying] = useState(true);
  // magnetPos: 0 (di luar kiri) s.d. 160 (masuk penuh ke dalam kumparan)
  const [magnetPos, setMagnetPos] = useState(80);
  const [ledIntensity, setLedIntensity] = useState(0);
  const [motionDir, setMotionDir] = useState<'in' | 'out'>('in');

  const prevPosRef = useRef(80);
  const phaseRef = useRef(0);

  // Hitung intensitas nyala LED: HANYA menyala jika magnet berada DI DALAM kumparan DAN sedang bergerak
  const updateLedFromMotion = (nextPos: number) => {
    const delta = Math.abs(nextPos - prevPosRef.current);
    if (nextPos > prevPosRef.current) {
      setMotionDir('in');
    } else if (nextPos < prevPosRef.current) {
      setMotionDir('out');
    }
    prevPosRef.current = nextPos;

    if (nextPos < COIL_ENTRY_POS) {
      setLedIntensity(0);
      return;
    }

    const pulse = delta > 0.15 ? Math.min(1, delta / 5.5) : 0;
    setLedIntensity((curr) => {
      const decayed = curr < 0.02 ? 0 : curr * 0.82;
      return Math.max(decayed, pulse);
    });
  };

  // Loop animasi otomatis + peluruhan cahaya LED saat magnet berhenti bergerak
  useEffect(() => {
    const timer = setInterval(() => {
      if (isPlaying) {
        phaseRef.current = (phaseRef.current + 0.065) % (Math.PI * 2);
        const nextPos = 80 + Math.sin(phaseRef.current) * 80; // 0 .. 160
        setMotionDir(Math.cos(phaseRef.current) >= 0 ? 'in' : 'out');
        setMagnetPos(nextPos);
        updateLedFromMotion(nextPos);
      } else {
        setLedIntensity((curr) => {
          if (prevPosRef.current < COIL_ENTRY_POS) return 0;
          return curr < 0.02 ? 0 : curr * 0.82;
        });
      }
    }, 30);
    return () => clearInterval(timer);
  }, [isPlaying]);

  const handleManualSlide = (nextPos: number) => {
    setIsPlaying(false);
    if (nextPos > magnetPos) {
      setMotionDir('in');
    } else if (nextPos < magnetPos) {
      setMotionDir('out');
    }
    setMagnetPos(nextPos);
    updateLedFromMotion(nextPos);
  };

  const isInsideCoil = magnetPos >= COIL_ENTRY_POS;
  const activeLed = isInsideCoil ? ledIntensity : 0;
  const isLit = activeLed > 0.14;

  // Determine induced pole facing magnet based on Lenz's Law:
  // If magnet approaches -> coil creates SAME pole to oppose approach (repel)
  // If magnet recedes -> coil creates OPPOSITE pole to oppose receding (attract)
  const facingInducedPole: 'N' | 'S' =
    state.lenzMotion === 'approach'
      ? state.lenzPole
      : state.lenzPole === 'N'
      ? 'S'
      : 'N';

  // Right-hand grip rule: if facing pole is North (U), current seen from magnet side is Counter-Clockwise (Berlawanan Jarum Jam)
  const isCCW = facingInducedPole === 'N';

  return (
    <div className="space-y-6">
      <div className="card p-6 sm:p-8 space-y-6">
        <div className="space-y-4">
          <div className="space-y-2">
            <div className="badge inline-flex items-center gap-2 px-3.5 py-1.5 bg-brand-50 border-brand-200 text-brand-700 text-xs font-bold font-mono">
              <Compass className="w-4 h-4 text-brand-700" aria-hidden="true" />
              <span>EKSPLORASI KONSEP • HUKUM LENZ</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-display font-bold text-slate-900">
              Hukum Lenz
            </h1>
            <h2 className="text-lg sm:text-xl font-display font-semibold text-brand-700">
              Mengapa Kumparan Seolah-olah Melawan Gerakan Magnet?
            </h2>
          </div>

          <div className="text-sm font-medium text-slate-700 leading-relaxed max-w-3xl space-y-3">
            <p>
              Pada pembelajaran sebelumnya, kalian telah mengetahui bahwa perubahan fluks magnetik dapat menghasilkan GGL induksi. Namun, tahukah kalian bahwa arus induksi yang muncul juga memiliki arah tertentu? Cobalah dekatkan magnet batang ke sebuah kumparan. Amati arah simpangan jarum galvanometer. Kemudian, tarik magnet menjauhi kumparan dan amati kembali jarumnya. Kalian akan menemukan bahwa arah simpangan jarum galvanometer berubah ketika arah gerakan magnet dibalik.
            </p>
            <p>
              Mengapa hal tersebut terjadi? Apakah kumparan memiliki cara tertentu untuk merespons perubahan medan magnet? Mengapa medan magnet yang dihasilkan oleh arus induksi justru menentang perubahan yang terjadi?
            </p>
            <p>
              Ternyata, arah arus induksi tidak muncul secara sembarangan. Ada prinsip fisika yang menjelaskan bagaimana arah arus induksi terbentuk, yaitu <strong className="text-brand-700">Hukum Lenz</strong>.
            </p>
          </div>

          <div className="p-5 rounded-xl bg-brand-50 border border-brand-200 max-w-3xl">
            <p className="text-sm font-medium text-slate-800 leading-relaxed">
              <strong className="text-brand-900">Arah arus induksi sedemikian rupa sehingga medan magnet yang dihasilkannya menentang perubahan fluks yang menyebabkannya.</strong> Hukum ini konsisten dengan kekekalan energi: untuk menghasilkan energi listrik, sistem memerlukan usaha atau energi masukan.
            </p>
          </div>

          <div className="rounded-xl bg-slate-50 border border-slate-200 p-5 max-w-3xl space-y-2">
            <h3 className="text-sm font-display font-bold text-slate-900">Langkah menentukan arah:</h3>
            <ol className="list-decimal pl-5 space-y-1 text-sm font-medium text-slate-700">
              <li>tentukan arah medan luar melalui loop;</li>
              <li>tentukan apakah fluks bertambah atau berkurang;</li>
              <li>tentukan arah medan induksi yang menentang perubahan;</li>
              <li>gunakan kaidah tangan kanan untuk menentukan arah arus.</li>
            </ol>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Interactive Controls & Reference Image */}
          <div className="lg:col-span-5 space-y-4">
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-5 space-y-4">
              <div className="text-xs font-mono font-bold text-brand-700 uppercase tracking-wider">
                ATUR SKENARIO KUTUB & GERAK MAGNET
              </div>

              <div className="space-y-2">
                <div className="text-xs font-bold text-slate-800">1. Pilih Kutub Magnet Menghadap Kumparan:</div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => updateState('lenzPole', 'N')}
                    className={`py-2.5 px-3 rounded-lg border text-xs font-bold cursor-pointer transition-colors ${
                      state.lenzPole === 'N'
                        ? 'bg-brand-50 border-brand-500 text-brand-800 ring-1 ring-brand-500'
                        : 'bg-white border-slate-300 text-slate-700 hover:border-brand-400'
                    }`}
                  >
                    Kutub Utara (U / N)
                  </button>
                  <button
                    type="button"
                    onClick={() => updateState('lenzPole', 'S')}
                    className={`py-2.5 px-3 rounded-lg border text-xs font-bold cursor-pointer transition-colors ${
                      state.lenzPole === 'S'
                        ? 'bg-brand-50 border-brand-500 text-brand-800 ring-1 ring-brand-500'
                        : 'bg-white border-slate-300 text-slate-700 hover:border-brand-400'
                    }`}
                  >
                    Kutub Selatan (S)
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-bold text-slate-800">2. Pilih Arah Gerak Magnet:</div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => updateState('lenzMotion', 'approach')}
                    className={`py-2.5 px-3 rounded-lg border text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                      state.lenzMotion === 'approach'
                        ? 'bg-brand-50 border-brand-500 text-brand-800 ring-1 ring-brand-500'
                        : 'bg-white border-slate-300 text-slate-700 hover:border-brand-400'
                    }`}
                  >
                    <span>Didekatkan</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => updateState('lenzMotion', 'recede')}
                    className={`py-2.5 px-3 rounded-lg border text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                      state.lenzMotion === 'recede'
                        ? 'bg-brand-50 border-brand-500 text-brand-800 ring-1 ring-brand-500'
                        : 'bg-white border-slate-300 text-slate-700 hover:border-brand-400'
                    }`}
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Dijauhkan</span>
                  </button>
                </div>
              </div>

              {/* Reasoning Summary */}
              <div className="p-3.5 rounded-lg bg-white border border-slate-200 space-y-1.5 text-xs">
                <div className="font-semibold text-brand-700">Hasil Analisis Hukum Lenz:</div>
                <p className="text-slate-700 leading-relaxed">
                  Magnet kutub <strong>{state.lenzPole === 'N' ? 'Utara (U)' : 'Selatan (S)'}</strong> sedang{' '}
                  <strong>{state.lenzMotion === 'approach' ? 'didekatkan (fluks bertambah)' : 'dijauhkan (fluks berkurang)'}</strong>.
                  Untuk menentangnya, sisi kumparan membentuk kutub{' '}
                  <strong className={facingInducedPole === 'N' ? 'text-red-600' : 'text-brand-700'}>
                    {facingInducedPole === 'N' ? 'Utara (U)' : 'Selatan (S)'}
                  </strong>{' '}
                  sehingga arus induksi mengalir{' '}
                  <strong className="text-slate-900">
                    {isCCW ? 'Berlawanan Arah Jarum Jam (CCW)' : 'Searah Jarum Jam (CW)'}
                  </strong>{' '}
                  bila dilihat dari sisi magnet.
                </p>
              </div>
            </div>

            <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-2">
              <div className="text-[11px] font-mono font-semibold text-slate-600">DIAGRAM REFERENSI STORYBOARD</div>
              <img
                src="/media/image5.png"
                alt="Diagram Arah Arus Induksi Hukum Lenz"
                className="w-full rounded-lg bg-[#fff] border border-slate-200 object-contain max-h-44"
              />
            </div>
          </div>

          {/* Interactive SVG Animation */}
          <div className="lg:col-span-7 rounded-xl bg-slate-50 border border-slate-200 p-5 flex flex-col space-y-4">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-brand-700 font-bold">SIMULASI VEKTOR HUKUM LENZ</span>
              <span className="inline-flex items-center gap-1.5 text-slate-800 font-bold">
                {isCCW ? <RotateCcw className="w-3.5 h-3.5 text-brand-700" /> : <RotateCw className="w-3.5 h-3.5 text-brand-700" />}
                <span>{isCCW ? 'Arus Berlawanan Jarum Jam' : 'Arus Searah Jarum Jam'}</span>
              </span>
            </div>

            <div className="sim-canvas p-2.5">
              <svg viewBox="0 0 460 240" className="w-full h-auto">
              {/* Coil Back Shell & Back Windings */}
              <g transform="translate(245, 117)">
                <rect x="-12" y="-56" width="135" height="112" rx="14" fill="#F1F5F9" stroke="#CBD5E1" />
                {[0, 1, 2, 3, 4, 5].map((i) => (
                  <path
                    key={`back-${i}`}
                    d={`M ${i * 20} -42 A 8 42 0 0 0 ${i * 20} 42`}
                    fill="none"
                    stroke="#B45309"
                    strokeWidth="3.5"
                  />
                ))}
              </g>

              {/* Bar Magnet (Slides into coil mouth when approaching) */}
              <g transform={`translate(${state.lenzMotion === 'approach' ? 110 : 15}, 0)`}>
                <rect
                  x="30"
                  y="98"
                  width="55"
                  height="38"
                  rx="4"
                  fill={state.lenzPole === 'N' ? '#2563EB' : '#DC2626'}
                />
                <rect
                  x="85"
                  y="98"
                  width="55"
                  height="38"
                  rx="4"
                  fill={state.lenzPole === 'N' ? '#DC2626' : '#2563EB'}
                />
                <text x="57" y="123" textAnchor="middle" fill="#fff" fontSize="15" fontWeight="bold" fontFamily="JetBrains Mono">
                  {state.lenzPole === 'N' ? 'S' : 'U'}
                </text>
                <text x="112" y="123" textAnchor="middle" fill="#fff" fontSize="15" fontWeight="bold" fontFamily="JetBrains Mono">
                  {state.lenzPole === 'N' ? 'U' : 'S'}
                </text>

                {/* Velocity Arrow */}
                {state.lenzMotion === 'approach' ? (
                  <g>
                    <line x1="65" y1="75" x2="125" y2="75" stroke="#059669" strokeWidth="3" />
                    <polygon points="133,75 122,69 122,81" fill="#059669" />
                    <text x="95" y="64" textAnchor="middle" fill="#059669" fontSize="10" fontFamily="JetBrains Mono">v (Mendekat)</text>
                  </g>
                ) : (
                  <g>
                    <line x1="125" y1="75" x2="65" y2="75" stroke="#D97706" strokeWidth="3" />
                    <polygon points="57,75 68,69 68,81" fill="#D97706" />
                    <text x="95" y="64" textAnchor="middle" fill="#B45309" fontSize="10" fontFamily="JetBrains Mono">v (Menjauh)</text>
                  </g>
                )}
              </g>

              {/* Front Windings & Induced Magnet Pole Badge on Coil */}
              <g transform="translate(245, 117)">
                {[0, 1, 2, 3, 4, 5].map((i) => (
                  <path
                    key={`front-${i}`}
                    d={`M ${i * 20} -42 A 8 42 0 0 1 ${i * 20} 42`}
                    fill="none"
                    stroke="#D97706"
                    strokeWidth="3.8"
                    strokeLinecap="round"
                  />
                ))}

                {/* Current direction arrows directly on FRONT windings (tepat pada kawat bagian depan yang dilingkari merah) */}
                {[0, 1, 2, 3, 4, 5].map((i) => {
                  const cx = i * 20 + 8; // Titik puncak kawat depan
                  return (
                    <g key={`arrow-front-${i}`}>
                      <circle cx={cx} cy={0} r="10" fill="#10B981" fillOpacity="0.3" />
                      <polygon
                        points={
                          isCCW
                            ? `${cx},-11 ${cx - 7},6 ${cx + 7},6` // Panah menunjuk ke ATAS
                            : `${cx},11 ${cx - 7},-6 ${cx + 7},-6` // Panah menunjuk ke BAWAH
                        }
                        fill="#10B981"
                        stroke="#064E3B"
                        strokeWidth="1.8"
                      />
                    </g>
                  );
                })}

                {/* Label penjelas panah arus di kawat depan */}
                <text x="50" y="58" textAnchor="middle" fill="#047857" fontSize="10" fontWeight="bold" fontFamily="JetBrains Mono">
                  ▲ Panah Arus (I) pada Kawat Depan ({isCCW ? 'Ke Atas / CCW' : 'Ke Bawah / CW'})
                </text>

                {/* Induced Pole Labels (placed neatly on coil shoulder so magnet slides cleanly inside) */}
                <circle cx="-16" cy="-48" r="13" fill={facingInducedPole === 'N' ? '#DC2626' : '#2563EB'} stroke="#FFFFFF" strokeWidth="2" />
                <text x="-16" y="-43" textAnchor="middle" fill="#fff" fontSize="12" fontWeight="bold" fontFamily="JetBrains Mono">
                  {facingInducedPole === 'N' ? 'U' : 'S'}
                </text>

                <circle cx="118" cy="-48" r="13" fill={facingInducedPole === 'N' ? '#2563EB' : '#DC2626'} stroke="#FFFFFF" strokeWidth="2" />
                <text x="118" y="-43" textAnchor="middle" fill="#fff" fontSize="12" fontWeight="bold" fontFamily="JetBrains Mono">
                  {facingInducedPole === 'N' ? 'S' : 'U'}
                </text>

                {/* Opposing Force / Induced B arrow */}
                <line x1="25" y1="-72" x2="-35" y2="-72" stroke="#0891B2" strokeWidth="2.5" strokeDasharray="4 3" />
                <polygon points="-43,-72 -33,-77 -33,-67" fill="#0891B2" />
                <text x="15" y="-82" textAnchor="middle" fill="#0891B2" fontSize="10" fontFamily="JetBrains Mono">
                  B induksi (menentang ΔΦ)
                </text>
              </g>

              <text x="230" y="222" textAnchor="middle" fill="#334155" fontSize="11" fontWeight="bold">
                {state.lenzMotion === 'approach'
                  ? 'Kumparan menolak magnet yang mendekat (Kutub Sejenis)'
                  : 'Kumparan menarik magnet yang menjauh (Kutub Berlawanan)'}
              </text>
            </svg>
            </div>
          </div>
        </div>

        {/* Interactive Phenomenon Simulation */}
        <div className="rounded-xl bg-slate-50 border border-slate-200 p-5 space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <span className="text-xs font-mono font-bold text-brand-700 uppercase tracking-wider">
              ANIMASI FENOMENA INTERAKTIF
            </span>
            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              className="btn btn-secondary px-3.5 py-1.5 min-h-0 h-9 text-xs"
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5 text-brand-700" /> : <Play className="w-3.5 h-3.5 text-brand-700" />}
              <span>{isPlaying ? 'Jeda Gerakan' : 'Putar Animasi'}</span>
            </button>
          </div>

          {/* Simulation canvas */}
          <div className="sim-canvas p-2.5">
            <svg viewBox="0 0 460 195" className="w-full h-auto" role="img" aria-label="Simulasi fenomena kumparan dan magnet">
              <defs>
                <radialGradient id="pemantikLedGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#FBBF24" stopOpacity={activeLed} />
                  <stop offset="65%" stopColor="#F59E0B" stopOpacity={activeLed * 0.4} />
                  <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
                </radialGradient>
              </defs>

              {/* Hollow Coil Bobbin Core */}
              <rect
                x="212"
                y={COIL_CY - COIL_RY + 2}
                width="86"
                height={COIL_RY * 2 - 4}
                rx="8"
                fill="#F1F5F9"
                stroke="#CBD5E1"
                strokeWidth="1"
              />

              {/* 1. Back Half of Copper Windings (Behind Magnet) */}
              {COIL_X_LIST.map((cx, i) => (
                <path
                  key={`back-${i}`}
                  d={`M ${cx} ${COIL_CY - COIL_RY} A ${COIL_RX} ${COIL_RY} 0 0 0 ${cx} ${COIL_CY + COIL_RY}`}
                  fill="none"
                  stroke="#B45309"
                  strokeWidth="3.5"
                />
              ))}

              {/* 2. Moving Bar Magnet & Magnetic Flux Lines (Slides INSIDE the coil!) */}
              <g transform={`translate(${magnetPos}, 0)`}>
                <path
                  d="M 135 84 C 165 65, 190 65, 212 84"
                  fill="none"
                  stroke="#0891B2"
                  strokeOpacity={0.7}
                  strokeWidth="1.5"
                  strokeDasharray="4 3"
                />
                <path
                  d="M 135 93 L 216 93"
                  fill="none"
                  stroke="#0891B2"
                  strokeOpacity={0.85}
                  strokeWidth="1.8"
                  strokeDasharray="5 3"
                />
                <path
                  d="M 135 102 C 165 121, 190 121, 212 102"
                  fill="none"
                  stroke="#0891B2"
                  strokeOpacity={0.7}
                  strokeWidth="1.5"
                  strokeDasharray="4 3"
                />

                <rect x="35" y="77" width="50" height="32" rx="4" fill="#2563EB" stroke="#1D4ED8" strokeWidth="1.2" />
                <rect x="85" y="77" width="50" height="32" rx="4" fill="#DC2626" stroke="#B91C1C" strokeWidth="1.2" />
                <text x="60" y="98" textAnchor="middle" fill="#FFFFFF" fontSize="13" fontWeight="bold" fontFamily="JetBrains Mono">S</text>
                <text x="110" y="98" textAnchor="middle" fill="#FFFFFF" fontSize="13" fontWeight="bold" fontFamily="JetBrains Mono">U</text>
              </g>

              {/* 3. Front Half of Copper Windings */}
              {COIL_X_LIST.map((cx, i) => (
                <path
                  key={`front-${i}`}
                  d={`M ${cx} ${COIL_CY - COIL_RY} A ${COIL_RX} ${COIL_RY} 0 0 1 ${cx} ${COIL_CY + COIL_RY}`}
                  fill="none"
                  stroke="#D97706"
                  strokeWidth="3.8"
                  strokeLinecap="round"
                />
              ))}

              {/* 4. Green Current Arrows on Front Windings */}
              {COIL_X_LIST.map((cx, i) => {
                const fx = cx + COIL_RX;
                const fy = COIL_CY;
                const isArrowUp = motionDir === 'in';
                return (
                  <g key={`arrow-${i}`}>
                    <circle cx={fx} cy={fy} r="9" fill="#10B981" fillOpacity={isLit ? 0.35 : 0.15} />
                    <polygon
                      points={
                        isArrowUp
                          ? `${fx},${fy - 9} ${fx - 6.5},${fy + 6} ${fx + 6.5},${fy + 6}`
                          : `${fx},${fy + 9} ${fx - 6.5},${fy - 6} ${fx + 6.5},${fy - 6}`
                      }
                      fill="#10B981"
                      stroke="#064E3B"
                      strokeWidth="1.8"
                    />
                  </g>
                );
              })}

              {/* Label Indikator Panah Arus Induksi */}
              <g transform="translate(255, 48)">
                <rect x="-75" y="-13" width="150" height="22" rx="11" fill="#ECFDF5" stroke="#059669" strokeWidth="1.2" />
                <text x="0" y="2" textAnchor="middle" fill="#047857" fontSize="9.5" fontWeight="bold" fontFamily="JetBrains Mono">
                  ▲ ARUS INDUKSI (I) {motionDir === 'in' ? '↑ NAIK' : '↓ TURUN'}
                </text>
              </g>

              <text x="255" y="144" textAnchor="middle" fill="#334155" fontSize="10.5" fontWeight="bold">
                Kumparan Berongga
              </text>

              {/* Status Position Label */}
              <text x="115" y="144" textAnchor="middle" fill={isInsideCoil ? '#1D4ED8' : '#334155'} fontSize="11" fontWeight="bold" fontFamily="JetBrains Mono">
                {isInsideCoil ? 'Magnet di DALAM kumparan' : 'Magnet di LUAR kumparan'}
              </text>

              {/* Circuit Wires to LED */}
              <path d="M 220 127 L 220 166 L 372 166 L 372 112" fill="none" stroke={isLit ? '#10B981' : '#94A3B8'} strokeWidth="2.5" />
              <path d="M 290 127 L 290 152 L 392 152 L 392 112" fill="none" stroke={isLit ? '#10B981' : '#94A3B8'} strokeWidth="2.5" />

              {/* Animated Current Arrows on Circuit Wires */}
              <polygon points="300,166 291,161 291,171" fill={isLit ? '#10B981' : '#94A3B8'} stroke={isLit ? '#064E3B' : 'transparent'} strokeWidth="1" />
              <polygon points="340,152 349,147 349,157" fill={isLit ? '#10B981' : '#94A3B8'} stroke={isLit ? '#064E3B' : 'transparent'} strokeWidth="1" />

              {/* LED */}
              <circle cx="382" cy="85" r="38" fill="url(#pemantikLedGlow)" />
              <path
                d="M 369 108 L 369 86 A 13 13 0 0 1 395 86 L 395 108 Z"
                fill={isLit ? '#FBBF24' : '#E2E8F0'}
                fillOpacity={isLit ? 0.35 + activeLed * 0.65 : 1}
                stroke="#F59E0B"
                strokeWidth="2"
              />
              <rect x="366" y="108" width="32" height="6" rx="2" fill="#94A3B8" />
              <text x="382" y="40" textAnchor="middle" fill={isLit ? '#B45309' : '#64748B'} fontSize="12" fontWeight="bold" fontFamily="JetBrains Mono">
                {isLit ? 'LED MENYALA!' : 'LED PADAM'}
              </text>
              <text x="382" y="182" textAnchor="middle" fill="#334155" fontSize="10" fontWeight="bold">
                {isLit
                  ? 'Fluks berubah di kumparan!'
                  : !isInsideCoil
                  ? 'Magnet masih di luar kumparan'
                  : 'Magnet diam di dalam (dΦ/dt = 0)'}
              </text>
            </svg>
          </div>

          {/* Slider Controls */}
          <div className="space-y-2 pt-1">
            <div className="flex items-center justify-between text-xs font-bold text-slate-800">
              <span>Geser manual magnet keluar-masuk ke dalam kumparan:</span>
              <span className="font-mono font-bold text-brand-700 bg-brand-50 px-2.5 py-0.5 rounded-lg border border-brand-200">
                {magnetPos.toFixed(0)} mm ({isInsideCoil ? 'Masuk Kumparan' : 'Di Luar'})
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={160}
              value={magnetPos}
              onChange={(e) => handleManualSlide(Number(e.target.value))}
              className="w-full slider"
            />
            <p className="text-xs text-slate-600 font-medium">
              <Lightbulb className="inline w-3.5 h-3.5 text-brand-700 -mt-0.5 mr-1" aria-hidden="true" /><strong>Tip Penyelidikan:</strong> Gerakkan slider bolak-balik keluar-masuk kumparan untuk melihat LED menyala. Jika magnet dibiarkan diam (walaupun berada di dalam kumparan), LED akan tetap padam!
            </p>
          </div>
        </div>

        {/* Question */}
        <div className="p-6 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
          <label htmlFor="lenz-question" className="block text-sm font-display font-bold text-slate-900">
            Pertanyaan: Ketika kutub magnet didekatkan atau dijauhkan terhadap kumparan, bagaimana arah arus induksi?
          </label>
          <textarea
            id="lenz-question"
            rows={3}
            value={state.lenzAnswer}
            onChange={(e) => updateState('lenzAnswer', e.target.value)}
            placeholder="Jelaskan perubahan arah arus induksi saat kutub magnet didekatkan vs dijauhkan..."
            className="input w-full p-4 text-sm"
          />
        </div>
        <SaveAnswersBar />
      </div>
    </div>
  );
};

