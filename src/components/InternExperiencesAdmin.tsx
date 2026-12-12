import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

type Experience = {
  id: string; application_id: string; full_name: string; intern_id: string;
  program: string | null; message: string; consent_public: boolean;
  status: 'pending' | 'approved' | 'rejected'; submitted_at: string; reviewed_at: string | null;
};

const dateLabel = (value?: string | null) => value
  ? new Date(value).toLocaleString('en-PK', { dateStyle: 'medium', timeStyle: 'short' }) : '—';

export default function InternExperiencesAdmin() {
  const [items, setItems] = useState<Experience[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const load = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const { data, error: invokeError } = await supabase.functions.invoke('intern-experiences', { body: { action: 'list_admin' } });
      if (invokeError) throw invokeError;
      if (!data?.success) throw new Error(data?.error || 'Experiences could not be loaded.');
      setItems((data.experiences || []) as Experience[]);
    } catch (e: any) { setError(e?.message || 'Unable to load intern experiences.'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { void load(); }, [load]);

  const review = async (item: Experience, status: 'approved' | 'rejected') => {
    const promptText = status === 'approved'
      ? (item.consent_public ? 'Approve this message? It will be eligible for public display.' : 'Approve this message for admin records only? The intern did not consent to public display.')
      : 'Reject this intern experience message?';
    if (!window.confirm(promptText)) return;
    setBusyId(item.id); setError(''); setNotice('');
    try {
      const { data, error: invokeError } = await supabase.functions.invoke('intern-experiences', { body: { action: 'review', id: item.id, status } });
      if (invokeError) throw invokeError;
      if (!data?.success) throw new Error(data?.error || 'Review could not be saved.');
      setNotice(`Experience ${status}.`);
      await load();
    } catch (e: any) { setError(e?.message || 'Review could not be saved.'); }
    finally { setBusyId(null); }
  };

  return <section className="space-y-4">
    <div className="flex flex-wrap items-center justify-between gap-3 border border-[#DFE8DC] bg-white p-4">
      <div><h2 className="text-sm font-bold text-[#24452B]">Intern Experiences</h2><p className="mt-1 text-xs text-slate-500">Review messages shared by interns after their internship journey.</p></div>
      <button onClick={() => void load()} disabled={loading} className="border border-[#355E3B] px-3 py-2 text-xs font-bold text-[#355E3B] disabled:opacity-50">{loading ? 'Refreshing…' : 'Refresh'}</button>
    </div>
    {notice && <p className="border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">{notice}</p>}
    {error && <p className="border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
    {loading ? <p className="p-8 text-center text-sm text-slate-500">Loading intern experiences…</p> : items.length === 0 ? <div className="border border-[#DFE8DC] bg-white p-10 text-center text-sm text-slate-500">No intern messages have been submitted yet.</div> : items.map((item) => <article key={item.id} className="border border-[#DFE8DC] bg-white p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3"><div><h3 className="text-sm font-bold text-slate-900">{item.full_name}</h3><p className="mt-1 text-xs font-semibold text-[#355E3B]">{item.intern_id} · {item.program || 'Program not specified'}</p><p className="mt-1 text-[11px] text-slate-400">Submitted: {dateLabel(item.submitted_at)}</p></div><span className={`border px-2.5 py-1 text-[10px] font-bold ${item.status === 'approved' ? 'border-emerald-200 bg-emerald-50 text-emerald-800' : item.status === 'rejected' ? 'border-rose-200 bg-rose-50 text-rose-700' : 'border-amber-200 bg-amber-50 text-amber-800'}`}>{item.status.replace(/_/g, ' ').toUpperCase()}</span></div>
      <p className="mt-4 whitespace-pre-wrap rounded-lg border border-slate-100 bg-slate-50 p-4 text-sm leading-7 text-slate-700">{item.message}</p>
      <p className="mt-3 text-xs text-slate-500">Public display consent: <strong>{item.consent_public ? 'Granted' : 'Not granted — admin only'}</strong></p>
      {item.reviewed_at && <p className="mt-1 text-[11px] text-slate-400">Reviewed: {dateLabel(item.reviewed_at)}</p>}
      {item.status === 'pending' && <div className="mt-4 flex justify-end gap-2 border-t border-slate-100 pt-3"><button disabled={busyId === item.id} onClick={() => void review(item, 'rejected')} className="border border-rose-300 px-4 py-2 text-xs font-bold text-rose-700 disabled:opacity-50">Reject</button><button disabled={busyId === item.id} onClick={() => void review(item, 'approved')} className="bg-[#355E3B] px-4 py-2 text-xs font-bold text-white disabled:opacity-50">{busyId === item.id ? 'Please wait…' : 'Approve'}</button></div>}
    </article>)}
  </section>;
}
