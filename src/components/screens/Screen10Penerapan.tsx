import React from 'react';
import {
  Zap,
  Bike,
  Waves,
  Plug,
  BatteryCharging,
  Mic,
  Flame,
  Sparkles,
} from 'lucide-react';

const APPLICATIONS = [
  {
    title: 'Genset',
    icon: Zap,
    videoUrl: 'https://drive.google.com/file/d/1kCUKKOMB14mdtlcrFPesMB4jtym0ygfD/preview',
    desc: 'Mesin memutar kumparan di dalam medan magnet sehingga fluks magnetik terus berubah dan menghasilkan GGL induksi.',
  },
  {
    title: 'Dinamo Motor',
    icon: Bike,
    videoUrl: 'https://drive.google.com/file/d/1tW4m3B76OZLsMghbJ62DRoCCJpD8mtgh/preview',
    desc: 'Putaran roda atau mesin memutar magnet di dekat kumparan untuk menghasilkan arus listrik yang mengisi aki dan menyalakan lampu.',
  },
  {
    title: 'PLTA',
    icon: Waves,
    videoUrl: 'https://drive.google.com/file/d/1AIL3ALt7sOrO_ufkrzvo-sAo0rKQbpcm/preview',
    desc: 'Aliran air dari bendungan memutar turbin yang terhubung ke generator sehingga energi gerak berubah menjadi energi listrik.',
  },
  {
    title: 'Transformator',
    icon: Plug,
    videoUrl: 'https://drive.google.com/file/d/1SlxUwnDegrJ4SzUBqn-QsqGw7PY2Lggs/preview',
    desc: 'Arus bolak-balik pada kumparan primer mengubah fluks di inti besi sehingga timbul GGL pada kumparan sekunder untuk menaikkan atau menurunkan tegangan.',
  },
  {
    title: 'Wireless Charging',
    icon: BatteryCharging,
    videoUrl: 'https://drive.google.com/file/d/13nphZhRNtzST6mRBdqcZ00STZ--lKAxS/preview',
    desc: 'Kumparan pemancar menghasilkan medan magnet yang berubah-ubah sehingga menginduksi arus listrik di kumparan penerima pada ponsel.',
  },
  {
    title: 'Mikrofon',
    icon: Mic,
    videoUrl: 'https://drive.google.com/file/d/1YHgy3F9gATL6waFtiW3sN_Prih78MvXg/preview',
    desc: 'Getaran suara menggerakkan kumparan di dekat magnet sehingga menghasilkan sinyal listrik sesuai pola gelombang suara.',
  },
  {
    title: 'Kompor Induksi',
    icon: Flame,
    videoUrl: 'https://drive.google.com/file/d/1s_vnpHMMhHkDVWQAzwsMunenNSJMLEMK/preview',
    desc: 'Medan magnet bolak-balik menginduksi arus pusar di dasar panci logam sehingga panci memanas secara langsung.',
  },
];

export const Screen10Penerapan: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="card p-6 sm:p-8 space-y-6">
        <div className="space-y-2 border-b border-slate-200 pb-5">
          <div className="badge inline-flex items-center gap-2 px-3.5 py-1.5 bg-brand-50 border-brand-200 text-brand-700 text-xs font-mono font-bold">
            <Sparkles className="w-4 h-4 text-brand-700" aria-hidden="true" />
            <span>PENERAPAN KONSEP</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-display font-bold text-slate-900">
            Penerapan Induksi Elektromagnetik dalam Kehidupan Sehari-hari
          </h1>
          <p className="text-sm font-medium text-slate-700 leading-relaxed max-w-3xl">
            Prinsip perubahan fluks magnetik dan GGL induksi tidak hanya ada di laboratorium, tetapi dimanfaatkan pada berbagai perangkat yang kita temui sehari-hari.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {APPLICATIONS.map(({ title, icon: Icon, videoUrl, desc }) => (
            <article key={title} className="card p-5 space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 shrink-0 rounded-xl bg-brand-50 border border-brand-200 flex items-center justify-center">
                  <Icon className="w-5 h-5 text-brand-700" aria-hidden="true" />
                </div>
                <h3 className="text-base font-display font-bold text-slate-900">{title}</h3>
              </div>
              <iframe
                src={videoUrl}
                title={`Video ${title}`}
                loading="lazy"
                className="w-full aspect-video rounded-lg border border-slate-200"
                allow="autoplay"
                allowFullScreen
              />
              <p className="text-sm font-medium text-slate-700 leading-relaxed">{desc}</p>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
};
