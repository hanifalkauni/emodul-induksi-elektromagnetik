import React, { useState } from 'react';
import { AlertCircle, CheckCircle2, Loader2, Save } from 'lucide-react';
import { useModul } from '../../context/ModulContext';

interface SaveAnswersBarProps {
  label?: string;
  extraAction?: React.ReactNode;
}

export const SaveAnswersBar: React.FC<SaveAnswersBarProps> = ({
  label = 'Simpan Jawaban',
  extraAction,
}) => {
  const { saveNow } = useModul();
  const [saving, setSaving] = useState(false);
  const [result, setResult] = useState<{ kind: 'saved' | 'local' | 'error'; time: string } | null>(null);

  const handleSave = async () => {
    setSaving(true);
    const kind = await saveNow();
    const time = new Date().toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    setResult({ kind, time });
    setSaving(false);
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-200">
      <div role="status" aria-live="polite" className="text-xs font-medium flex items-center gap-1.5">
        {saving ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin text-brand-700 shrink-0" aria-hidden="true" />
            <span className="text-slate-700">Menyimpan jawaban...</span>
          </>
        ) : result?.kind === 'saved' ? (
          <>
            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
            <span className="text-emerald-700 font-semibold">
              Jawaban tersimpan &amp; tersinkron ({result.time})
            </span>
          </>
        ) : result?.kind === 'local' ? (
          <>
            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
            <span className="text-emerald-700 font-semibold">
              Jawaban tersimpan di perangkat ({result.time})
            </span>
          </>
        ) : result?.kind === 'error' ? (
          <>
            <AlertCircle className="w-4 h-4 text-amber-700 shrink-0" aria-hidden="true" />
            <span className="text-amber-700 font-semibold">
              Tersimpan di perangkat; akan dicoba sinkron ulang otomatis ({result.time})
            </span>
          </>
        ) : (
          <span className="text-slate-600">
            Klik Simpan Jawaban untuk memastikan perubahanmu tercatat.
          </span>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={() => void handleSave()}
          disabled={saving}
          className="btn btn-success px-5 py-2.5 text-xs sm:text-sm"
        >
          {saving ? (
            <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
          ) : (
            <Save className="w-4 h-4" aria-hidden="true" />
          )}
          <span>{label}</span>
        </button>
        {extraAction}
      </div>
    </div>
  );
};
