import React, { useState } from 'react';
import { HelpCircle, Sparkles, CheckCircle2, Video } from 'lucide-react';
import { useModul } from '../../context/ModulContext';

const GUIDING_QUESTIONS = [
  'Mengapa ketiga alat tersebut (dinamo sepeda, genset, dan PLTA) dapat menghasilkan energi listrik?',
  'Apa hubungan antara gerakan atau putaran dengan proses menghasilkan listrik?',
  'Menurut kalian, bagaimana peran magnet dan kumparan dalam menghasilkan listrik?',
  'Apakah semakin cepat gerakan atau putaran akan memengaruhi listrik yang dihasilkan? Mengapa?',
];

const VIDEO_SLOTS = [
  { key: 'dinamo', title: 'Dinamo Sepeda', url: 'https://drive.google.com/file/d/1_7D1Fk89QTn0PVD0kj2mCAEAK9HcsQOu/preview' },
  { key: 'genset', title: 'Genset', url: 'https://drive.google.com/file/d/1I5xZ2FOtoccxkzkjo6JPftLXFZPg08JP/preview' },
  { key: 'plta', title: 'PLTA', url: 'https://drive.google.com/file/d/12U8N7ZbA8hExirRec7Tyn0w4nyoI0oPi/preview' },
];

export const Screen05Pemantik: React.FC = () => {
  const { state, updateState, nextScreen } = useModul();
  const [savedNotice, setSavedNotice] = useState(false);

  const handleLockHypothesis = () => {
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Main Phenomenon Card */}
      <div className="card p-6 sm:p-8 space-y-6">
        <div className="space-y-2 border-b border-slate-200 pb-5">
          <div className="badge inline-flex items-center gap-2 px-3.5 py-1.5 bg-brand-50 border-brand-200 text-brand-700 text-xs font-mono font-bold">
            <Sparkles className="w-4 h-4 text-brand-700" />
            <span>FENOMENA PEMANTIK</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-display font-bold text-slate-900">
            Dari Gerakan Menjadi Energi Listrik
          </h1>
          <div className="p-4 rounded-xl bg-brand-50 border border-brand-200 space-y-1">
            <div className="text-xs font-mono font-bold text-brand-700 uppercase tracking-wider">Pertanyaan Esensial</div>
            <p className="text-base sm:text-lg font-display font-bold text-brand-900">
              Bagaimana energi gerak dapat diubah menjadi energi listrik melalui sistem magnet dan kumparan?
            </p>
          </div>
          <div className="text-sm font-medium text-slate-700 leading-relaxed max-w-3xl space-y-3">
            <p>
              Pernahkah kalian memperhatikan lampu sepeda yang dapat menyala tanpa menggunakan baterai? Atau melihat genset yang mampu menyediakan listrik ketika terjadi pemadaman? Bagaimana pula air yang mengalir dari bendungan dapat dimanfaatkan untuk menghasilkan energi listrik bagi kehidupan sehari-hari?
            </p>
            <p>
              Ketiga fenomena tersebut menunjukkan bahwa energi listrik dapat dihasilkan dengan memanfaatkan gerakan. Namun, <strong className="text-slate-900">bagaimana sebenarnya gerakan dapat menghasilkan listrik?</strong>
            </p>
          </div>
        </div>

        {/* Ayo Amati Fenomenanya: 3 video */}
        <div className="space-y-3">
          <h2 className="text-lg sm:text-xl font-display font-bold text-slate-900">Ayo Amati Fenomenanya!</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {VIDEO_SLOTS.map((v) => (
              <div key={v.key} className="card p-3 space-y-2">
                {v.url ? (
                  <iframe
                    src={v.url}
                    title={`Video ${v.title}`}
                    loading="lazy"
                    className="w-full aspect-video rounded-lg border border-slate-200"
                    allow="autoplay"
                    allowFullScreen
                  />
                ) : (
                  <div className="w-full aspect-video rounded-lg border-2 border-dashed border-slate-300 bg-slate-50 flex flex-col items-center justify-center gap-2 text-slate-600">
                    <Video className="w-8 h-8 text-brand-700" aria-hidden="true" />
                    <span className="text-xs font-bold">Video segera hadir</span>
                  </div>
                )}
                <p className="text-sm font-display font-bold text-slate-900 text-center">Video: {v.title}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Guiding Questions */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-sm font-display font-bold text-slate-900">
            <HelpCircle className="w-4 h-4 text-brand-700" />
            <span>Pertanyaan Diskusi: Dari Gerakan Menjadi Energi Listrik</span>
          </div>
          <p className="text-sm font-medium text-slate-700">Setelah mengamati video dinamo sepeda, genset, dan PLTA, diskusikan pertanyaan berikut bersama kelompokmu!</p>
          <div className="grid grid-cols-1 gap-3.5">
            {GUIDING_QUESTIONS.map((q, idx) => (
              <div key={idx} className="p-4 card space-y-2.5">
                <p className="text-sm font-bold text-slate-900">
                  {idx + 1}. {q}
                </p>
                <textarea
                  rows={3}
                  aria-label={`Jawaban pertanyaan diskusi ${idx + 1}`}
                  value={state.guidingAnswers[idx] || ''}
                  onChange={(e) =>
                    updateState('guidingAnswers', { ...state.guidingAnswers, [idx]: e.target.value })
                  }
                  placeholder="Tulis jawabanmu..."
                  className="input w-full p-3 text-sm"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Ayo Temukan Rahasianya */}
        <div className="p-6 rounded-xl bg-brand-50 border border-brand-200 space-y-2">
          <h2 className="text-lg sm:text-xl font-display font-bold text-brand-900">Ayo Temukan Rahasianya!</h2>
          <p className="text-sm font-medium text-slate-800 leading-relaxed">
            Ternyata, gerakan yang kita temukan pada dinamo sepeda, genset, dan PLTA dapat dimanfaatkan untuk menghasilkan energi listrik. Namun, bagaimana gerakan tersebut dapat menghasilkan listrik melalui magnet dan kumparan? Mari kita selidiki fenomena induksi elektromagnetik dan temukan bagaimana energi gerak dapat diubah menjadi energi listrik!
          </p>
        </div>

        {/* Initial Hypothesis Editor */}
        <div className="p-6 rounded-xl bg-slate-50 border border-slate-200 space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <label htmlFor="hypothesis-input" className="text-sm font-display font-bold text-slate-900">
              Tuliskan Hipotesis Awalmu (Dugaan Sementara):
            </label>
            {savedNotice && (
              <span className="inline-flex items-center gap-1 text-xs font-mono font-bold text-emerald-700">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Hipotesis tersimpan!
              </span>
            )}
          </div>
          <textarea
            id="hypothesis-input"
            rows={4}
            value={state.initialHypothesis}
            onChange={(e) => updateState('initialHypothesis', e.target.value)}
            placeholder="Tuliskan hipotesis awalmu tentang mengapa lampu LED bisa menyala saat magnet digerakkan keluar-masuk kumparan..."
            className="input w-full p-4 text-sm"
          />
          <div className="flex flex-wrap items-center justify-end gap-3">
            <button
              type="button"
              onClick={handleLockHypothesis}
              className="btn btn-secondary px-5 py-2.5 text-xs"
            >
              Simpan Hipotesis Awal
            </button>
            <button
              type="button"
              onClick={nextScreen}
              className="btn btn-primary px-6 py-2.5 text-xs font-bold"
            >
              <span>Uji Hipotesis melalui Eksplorasi Konsep →</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
