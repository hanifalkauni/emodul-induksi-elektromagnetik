// Tab Hasil Siswa di halaman /admin: melihat progres, jawaban pribadi, dan isian kelompok
// lintas semua sekolah atau per sekolah/kelas, plus ekspor XLSX keseluruhan.
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Download, Eye, Loader2, Plus, RefreshCw, School, Users } from 'lucide-react';
import { staffApi, staffClient } from './staffClient';
import { CopyButton, Notice, formatDateTime } from './StaffShell';
import { ClassDashboard, GroupCard, GroupDetail, STATUS_CLS, StudentAnswers } from './ClassDashboard';
import {
  answersSheet, fileSlug, progressSheet, screenLabel, studentStatus,
  type Dict, type GroupSummary, type ProgressRow,
} from './dashboardData';
import { downloadXlsx } from './exportXlsx';

interface SchoolRow { id: string; name: string; school_code: string; is_test: boolean }
interface ClassRow { id: string; school_id: string; name: string; join_code: string; archived: boolean }

const PAGE_SIZE = 1000;
const today = () => new Date().toISOString().slice(0, 10);

async function fetchAll<T>(
  buildQuery: (from: number, to: number) => PromiseLike<{ data: unknown[] | null; error: unknown }>,
): Promise<T[]> {
  const out: T[] = [];
  for (let from = 0; ; from += PAGE_SIZE) {
    const { data, error } = await buildQuery(from, from + PAGE_SIZE - 1);
    if (error) throw new Error('load');
    const chunk = (data ?? []) as T[];
    out.push(...chunk);
    if (chunk.length < PAGE_SIZE) break;
  }
  return out;
}

export const AdminResultsTab: React.FC<{ schools: SchoolRow[] }> = ({ schools }) => {
  const [classes, setClasses] = useState<ClassRow[]>([]);
  const [schoolFilter, setSchoolFilter] = useState('all');
  const [classFilter, setClassFilter] = useState('all');
  const [subTab, setSubTab] = useState<'progress' | 'groups'>('progress');
  const [search, setSearch] = useState('');
  const [rows, setRows] = useState<ProgressRow[]>([]);
  const [groups, setGroups] = useState<GroupSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [exporting, setExporting] = useState<'progress' | 'answers' | 'full' | null>(null);
  const [newClassName, setNewClassName] = useState('');
  const [creatingClass, setCreatingClass] = useState(false);
  const [rotatingCode, setRotatingCode] = useState(false);
  const [student, setStudent] = useState<ProgressRow | null>(null);
  const [group, setGroup] = useState<GroupSummary | null>(null);

  const schoolMap = useMemo(() => {
    const m: Record<string, SchoolRow> = {};
    for (const s of schools) m[s.id] = s;
    return m;
  }, [schools]);

  const schoolNames = useMemo(() => {
    const m: Record<string, string> = {};
    for (const s of schools) m[s.id] = s.name;
    return m;
  }, [schools]);

  const classMap = useMemo(() => {
    const m: Record<string, ClassRow> = {};
    for (const c of classes) m[c.id] = c;
    return m;
  }, [classes]);

  const classNames = useMemo(() => {
    const m: Record<string, string> = {};
    for (const c of classes) m[c.id] = c.name;
    return m;
  }, [classes]);

  const filteredClasses = useMemo(
    () => (schoolFilter === 'all' ? classes : classes.filter((c) => c.school_id === schoolFilter)),
    [classes, schoolFilter],
  );

  const selectedClass = classFilter !== 'all' ? classMap[classFilter] ?? null : null;
  const selectedClassSchool = selectedClass ? schoolMap[selectedClass.school_id] ?? null : null;
  const activeSchool = schoolFilter !== 'all' ? schoolMap[schoolFilter] ?? null : selectedClassSchool;

  const loadClasses = useCallback(async () => {
    if (!staffClient) return;
    try {
      const list = await fetchAll<ClassRow>((from, to) =>
        staffClient!.from('classes').select('id, school_id, name, join_code, archived').order('name').range(from, to),
      );
      setClasses(list);
    } catch {
      setError('Gagal memuat daftar kelas.');
    }
  }, []);

  useEffect(() => {
    void loadClasses();
  }, [loadClasses]);

  const loadOverview = useCallback(async () => {
    if (!staffClient || classFilter !== 'all') return;
    setLoading(true);
    setError('');
    try {
      const classIds = schoolFilter === 'all' ? null : classes.filter((c) => c.school_id === schoolFilter).map((c) => c.id);
      const [p, g] = await Promise.all([
        fetchAll<ProgressRow>((from, to) => {
          let q = staffClient!.from('v_class_progress').select('*').order('student_name').range(from, to);
          if (schoolFilter !== 'all') q = q.eq('school_id', schoolFilter);
          return q;
        }),
        classIds && classIds.length === 0
          ? Promise.resolve([] as GroupSummary[])
          : fetchAll<GroupSummary>((from, to) => {
              let q = staffClient!.from('v_group_summary').select('*').order('name').range(from, to);
              if (classIds) q = q.in('class_id', classIds);
              return q;
            }),
      ]);
      setRows(p);
      setGroups(g);
    } catch {
      setError('Gagal memuat hasil siswa. Coba muat ulang.');
    } finally {
      setLoading(false);
    }
  }, [schoolFilter, classFilter, classes]);

  useEffect(() => {
    void loadOverview();
  }, [loadOverview]);

  const stats = useMemo(() => {
    const active = rows.filter((r) => r.status === 'active');
    const avg = active.length ? Math.round(active.reduce((a, r) => a + r.completion_percent, 0) / active.length) : 0;
    return {
      total: rows.length,
      avg,
      done: active.filter((r) => r.completion_percent >= 100).length,
      locked: rows.filter((r) => studentStatus(r).key === 'locked').length,
    };
  }, [rows]);

  const visibleRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((r) => {
      const sName = (r.school_id && schoolNames[r.school_id]) || '';
      const cName = (r.class_id && classNames[r.class_id]) || '';
      return (
        r.student_name.toLowerCase().includes(q) ||
        r.nis.toLowerCase().includes(q) ||
        (r.group_name ?? '').toLowerCase().includes(q) ||
        sName.toLowerCase().includes(q) ||
        cName.toLowerCase().includes(q)
      );
    });
  }, [rows, search, schoolNames, classNames]);

  const exportSlug = () =>
    schoolFilter === 'all' ? 'semua-sekolah' : fileSlug(schoolNames[schoolFilter] ?? 'sekolah');

  const fetchAnswersData = async () => {
    const st = await fetchAll<{ id: string; student_state: { data: Dict } | { data: Dict }[] | null }>((from, to) => {
      let q = staffClient!.from('students').select('id, student_state(data)').order('id').range(from, to);
      if (schoolFilter !== 'all') q = q.eq('school_id', schoolFilter);
      return q;
    });
    const personal: Record<string, Dict> = {};
    for (const s of st) {
      const ss = Array.isArray(s.student_state) ? s.student_state[0] : s.student_state;
      personal[s.id] = ss?.data ?? {};
    }
    const groupData: Record<string, Dict> = {};
    const groupIds = Array.from(new Set(rows.map((r) => r.group_id).filter((id): id is string => Boolean(id))));
    for (let i = 0; i < groupIds.length; i += 200) {
      const batch = groupIds.slice(i, i + 200);
      const { data, error: gErr } = await staffClient!.from('group_state').select('group_id, data').in('group_id', batch);
      if (gErr) throw new Error('load');
      for (const g of (data ?? []) as { group_id: string; data: Dict }[]) groupData[g.group_id] = g.data ?? {};
    }
    return { personal, groupData };
  };

  const createClass = async (e: React.FormEvent) => {
    e.preventDefault();
    const name = newClassName.replace(/\s+/g, ' ').trim();
    if (!activeSchool || !name) return;
    setCreatingClass(true);
    setError('');
    try {
      const res = await staffApi<{ class: ClassRow }>('teacher/create-class', { schoolId: activeSchool.id, name });
      setNewClassName('');
      await loadClasses();
      setClassFilter(res.class.id);
    } catch (err) {
      setError((err as Error).message || 'Gagal membuat kelas.');
    } finally {
      setCreatingClass(false);
    }
  };

  const rotateJoinCode = async (klass: ClassRow) => {
    if (!window.confirm(`Ganti kode kelas ${klass.name}? Kode lama langsung tidak berlaku untuk pendaftaran baru. Siswa yang sudah terdaftar tidak terpengaruh.`)) return;
    setRotatingCode(true);
    setError('');
    try {
      await staffApi('teacher/rotate-join-code', { classId: klass.id });
      await loadClasses();
    } catch (err) {
      setError((err as Error).message || 'Gagal mengganti kode kelas.');
    } finally {
      setRotatingCode(false);
    }
  };

  const handleExport = async (mode: 'progress' | 'answers' | 'full') => {
    if (!staffClient) return;
    setExporting(mode);
    setError('');
    try {
      const opts = { schoolNames, classNames, includeSchool: true };
      const slug = exportSlug();
      const date = today();
      if (mode === 'progress') {
        await downloadXlsx(`progres-${slug}-${date}.xlsx`, [progressSheet(rows, opts)]);
      } else {
        const { personal, groupData } = await fetchAnswersData();
        if (mode === 'answers') {
          await downloadXlsx(`jawaban-${slug}-${date}.xlsx`, [answersSheet(rows, personal, groupData, opts)]);
        } else {
          await downloadXlsx(`rekap-lengkap-${slug}-${date}.xlsx`, [
            progressSheet(rows, opts),
            answersSheet(rows, personal, groupData, opts),
          ]);
        }
      }
    } catch {
      setError('Gagal menyiapkan berkas Excel. Coba lagi.');
    } finally {
      setExporting(null);
    }
  };

  return (
    <div className="space-y-4">
      <section className="card p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_auto] gap-3 items-end">
          <label htmlFor="admin-res-school" className="block space-y-1">
            <span className="text-xs font-bold text-slate-700">Sekolah</span>
            <select
              id="admin-res-school"
              value={schoolFilter}
              onChange={(e) => { setSchoolFilter(e.target.value); setClassFilter('all'); }}
              className="input w-full px-3 py-2 text-sm"
            >
              <option value="all">Semua sekolah ({schools.length})</option>
              {schools.map((s) => (
                <option key={s.id} value={s.id}>{s.name}{s.is_test ? ' (uji)' : ''}</option>
              ))}
            </select>
          </label>
          <label htmlFor="admin-res-class" className="block space-y-1">
            <span className="text-xs font-bold text-slate-700">Kelas</span>
            <select
              id="admin-res-class"
              value={classFilter}
              onChange={(e) => setClassFilter(e.target.value)}
              className="input w-full px-3 py-2 text-sm"
            >
              <option value="all">Semua kelas ({filteredClasses.length})</option>
              {filteredClasses.map((c) => (
                <option key={c.id} value={c.id}>
                  {schoolFilter === 'all' && schoolNames[c.school_id] ? `${schoolNames[c.school_id]} — ` : ''}{c.name}{c.archived ? ' (arsip)' : ''}
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            onClick={() => { void loadClasses(); void loadOverview(); }}
            className="btn btn-secondary px-4 min-h-0 h-[42px] text-xs"
          >
            <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" /> Muat ulang
          </button>
        </div>

        {error && <Notice tone="error">{error}</Notice>}

        {activeSchool && (
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3 min-w-0">
              <School className="w-5 h-5 text-brand-700 shrink-0" aria-hidden="true" />
              <div className="min-w-0">
                <div className="text-sm font-display font-bold text-slate-900 truncate">{activeSchool.name}</div>
                <div className="text-xs text-slate-600">
                  Kode Sekolah <span className="font-mono font-semibold text-slate-900">{activeSchool.school_code}</span> · dipakai siswa bila diminta saat masuk
                </div>
              </div>
              <CopyButton value={activeSchool.school_code} label="Salin Kode Sekolah" />
            </div>
            <form onSubmit={createClass} className="flex flex-wrap sm:flex-nowrap items-center gap-2">
              <input
                value={newClassName}
                onChange={(e) => setNewClassName(e.target.value.slice(0, 80))}
                placeholder="Nama kelas baru (mis. XII MIPA 1)"
                aria-label="Nama kelas baru"
                className="input px-3 py-2 text-xs sm:text-sm min-w-[200px]"
              />
              <button
                type="submit"
                disabled={creatingClass || !newClassName.trim()}
                className="btn btn-primary px-4 min-h-0 h-[38px] text-xs whitespace-nowrap"
              >
                {creatingClass ? <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" /> : <Plus className="w-3.5 h-3.5" aria-hidden="true" />}
                Buat Kelas
              </button>
            </form>
          </div>
        )}

        {selectedClass && selectedClassSchool ? (
          <div className="pt-4 border-t border-slate-200 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
              <div className="space-y-0.5 min-w-0">
                <div className="flex items-center gap-2">
                  <Users className="w-5 h-5 text-brand-700 shrink-0" aria-hidden="true" />
                  <h2 className="text-lg font-display font-bold text-slate-900 truncate">{selectedClass.name}</h2>
                </div>
                <p className="text-xs text-slate-600">{selectedClassSchool.name}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs text-slate-600">Kode kelas</span>
                <span className="px-3 py-1 rounded-lg bg-slate-50 border border-slate-200 font-mono text-lg font-bold tracking-widest text-slate-900">
                  {selectedClass.join_code}
                </span>
                <CopyButton value={selectedClass.join_code} />
                <button
                  type="button"
                  disabled={rotatingCode}
                  onClick={() => void rotateJoinCode(selectedClass)}
                  className="btn btn-secondary px-3 min-h-0 h-8 text-xs"
                >
                  {rotatingCode ? <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" /> : <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />}
                  Ganti kode
                </button>
              </div>
            </div>
            <p className="text-xs text-slate-600">
              Siswa mendaftar di halaman utama: pilih <strong>Daftar Baru</strong>, isi kode kelas di atas, NIS, nama, kelompok, dan PIN.
            </p>
            <ClassDashboard
              key={selectedClass.id}
              klass={selectedClass}
              schoolName={selectedClassSchool.name}
              schoolCode={selectedClassSchool.school_code}
            />
          </div>
        ) : (
          <div className="space-y-4 pt-2 border-t border-slate-200">
            <dl className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                ['Siswa', String(stats.total)],
                ['Rata-rata progres', `${stats.avg}%`],
                ['Selesai (100%)', String(stats.done)],
                ['Terkunci', String(stats.locked)],
              ].map(([k, v]) => (
                <div key={k} className="p-3 rounded-xl border border-slate-200 bg-slate-50">
                  <dt className="text-[11px] font-semibold text-slate-600">{k}</dt>
                  <dd className="text-xl font-display font-bold text-slate-900">{v}</dd>
                </div>
              ))}
            </dl>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex gap-1 p-1 rounded-lg bg-slate-100" role="tablist" aria-label="Tampilan rekap admin">
                {(['progress', 'groups'] as const).map((id) => (
                  <button
                    key={id}
                    type="button"
                    role="tab"
                    aria-selected={subTab === id}
                    onClick={() => setSubTab(id)}
                    className={`px-4 py-2 rounded-md text-sm font-semibold cursor-pointer ${subTab === id ? 'bg-white text-brand-700 border border-slate-200' : 'text-slate-600 hover:text-slate-900'}`}
                  >
                    {id === 'progress' ? 'Progres' : 'Kelompok'}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => void handleExport('progress')}
                  disabled={!rows.length || exporting !== null}
                  className="btn btn-secondary px-3 min-h-0 h-9 text-xs"
                >
                  {exporting === 'progress' ? <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" /> : <Download className="w-3.5 h-3.5" aria-hidden="true" />}
                  Unduh Progres (XLSX)
                </button>
                <button
                  type="button"
                  onClick={() => void handleExport('answers')}
                  disabled={!rows.length || exporting !== null}
                  className="btn btn-secondary px-3 min-h-0 h-9 text-xs"
                >
                  {exporting === 'answers' ? <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" /> : <Download className="w-3.5 h-3.5" aria-hidden="true" />}
                  Unduh Jawaban (XLSX)
                </button>
                <button
                  type="button"
                  onClick={() => void handleExport('full')}
                  disabled={!rows.length || exporting !== null}
                  className="btn btn-primary px-3 min-h-0 h-9 text-xs"
                >
                  {exporting === 'full' ? <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" /> : <Download className="w-3.5 h-3.5" aria-hidden="true" />}
                  Unduh Rekap Lengkap (XLSX)
                </button>
              </div>
            </div>

            {loading ? (
              <p role="status" className="text-sm text-slate-600">Memuat hasil siswa...</p>
            ) : subTab === 'progress' ? (
              <div className="space-y-3">
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Cari nama, NIS, kelompok, kelas, atau sekolah..."
                  aria-label="Cari siswa"
                  className="input w-full max-w-md px-3 py-2 text-sm"
                />
                {visibleRows.length === 0 ? (
                  <Notice>Tidak ada data siswa yang cocok.</Notice>
                ) : (
                  <div className="overflow-x-auto rounded-xl border border-slate-200">
                    <table className="w-full min-w-[860px] text-sm text-left">
                      <thead className="bg-slate-50 text-xs text-slate-600">
                        <tr>
                          <th scope="col" className="px-3 py-2">Sekolah</th>
                          <th scope="col" className="px-3 py-2">Kelas</th>
                          <th scope="col" className="px-3 py-2">Siswa</th>
                          <th scope="col" className="px-3 py-2">Kelompok</th>
                          <th scope="col" className="px-3 py-2 w-36">Progres</th>
                          <th scope="col" className="px-3 py-2">Layar</th>
                          <th scope="col" className="px-3 py-2">Status</th>
                          <th scope="col" className="px-3 py-2"><span className="sr-only">Aksi</span></th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {visibleRows.map((r) => {
                          const st = studentStatus(r);
                          return (
                            <tr key={r.student_id} data-nis={r.nis}>
                              <td className="px-3 py-2 text-xs text-slate-700">{(r.school_id && schoolNames[r.school_id]) || '-'}</td>
                              <td className="px-3 py-2 text-xs text-slate-700">{(r.class_id && classNames[r.class_id]) || '-'}</td>
                              <td className="px-3 py-2">
                                <div className="font-semibold text-slate-900">{r.student_name}</div>
                                <div className="text-[11px] font-mono text-slate-600">{r.nis}</div>
                              </td>
                              <td className="px-3 py-2 text-xs text-slate-700">{r.group_name ?? <span className="text-slate-500">Tanpa kelompok</span>}</td>
                              <td className="px-3 py-2">
                                <div className="flex items-center gap-2">
                                  <div className="flex-1 h-2 rounded-full bg-slate-100 overflow-hidden" role="progressbar" aria-valuenow={r.completion_percent} aria-valuemin={0} aria-valuemax={100} aria-label={`Progres ${r.student_name}`}>
                                    <div className="h-full bg-brand-600" style={{ width: `${r.completion_percent}%` }} />
                                  </div>
                                  <span className="text-xs font-mono font-semibold text-slate-800 w-9 text-right">{r.completion_percent}%</span>
                                </div>
                              </td>
                              <td className="px-3 py-2 text-xs text-slate-700">{screenLabel(r.current_screen)}</td>
                              <td className="px-3 py-2">
                                <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold whitespace-nowrap ${STATUS_CLS[st.key]}`}>{st.text}</span>
                              </td>
                              <td className="px-3 py-2 text-right">
                                <button type="button" onClick={() => setStudent(r)} className="btn btn-secondary px-3 min-h-0 h-8 text-xs" aria-label={`Lihat jawaban ${r.student_name}`}>
                                  <Eye className="w-3.5 h-3.5" aria-hidden="true" /> Lihat
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            ) : groups.length === 0 ? (
              <Notice>Belum ada kelompok pada filter ini.</Notice>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {groups.map((g) => {
                  const cls = classMap[g.class_id];
                  const sch = cls ? schoolMap[cls.school_id] : undefined;
                  return (
                    <div key={g.group_id} className="space-y-1.5">
                      <div className="flex flex-wrap gap-1.5 text-[11px] font-semibold">
                        {sch && <span className="px-2 py-0.5 rounded-md bg-brand-50 text-brand-700 border border-brand-200">{sch.name}</span>}
                        {cls && <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 border border-slate-200">{cls.name}</span>}
                        {g.state_updated_at && <span className="text-slate-500 self-center font-normal">Diperbarui {formatDateTime(g.state_updated_at)}</span>}
                      </div>
                      <GroupCard g={g} onOpen={() => setGroup(g)} />
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </section>

      {student && <StudentAnswers row={student} onClose={() => setStudent(null)} />}
      {group && <GroupDetail g={group} onClose={() => setGroup(null)} />}
    </div>
  );
};
