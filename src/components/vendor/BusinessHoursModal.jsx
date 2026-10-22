import { useEffect, useState } from "react";
import { Pencil, Trash2, Plus } from "lucide-react";
import { supabase } from "../../utils/supabaseClient";

const NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const ORDER = [1, 2, 3, 4, 5, 6, 0];

const t12 = (s) => {
  const [h, m] = s.split(":").map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h >= 12 ? "PM" : "AM"}`;
};
const fmtDate = (d) =>
  new Date(`${d}T00:00:00`).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
const todayStr = () => new Date().toISOString().slice(0, 10);

const buildWeek = (hours) =>
  ORDER.map((d) => {
    const r = hours.find((h) => h.day_of_week === d);
    return {
      day_of_week: d,
      open_time: (r?.open_time ?? "08:00").slice(0, 5),
      close_time: (r?.close_time ?? "17:00").slice(0, 5),
      is_closed: r ? false : hours.length > 0 || d === 0, // no row = closed once a schedule is saved
    };
  });

const closureStatus = (c) => {
  const today = todayStr();
  if (c.end_date < today) return "Past";
  if (c.start_date > today) return "Upcoming";
  return "Ongoing";
};

const inputCls = "h-11 rounded-lg border border-neutral-300 bg-lto-surface px-2 text-sm";

export default function BusinessHoursModal({ open, stallId, hours, closures, onClose, onSaved }) {
  const [week, setWeek] = useState([]);
  const [list, setList] = useState([]);
  const [removed, setRemoved] = useState([]);
  const [editingDay, setEditingDay] = useState(null);
  const [form, setForm] = useState(null); // { id, title, start_date, end_date }
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Reset the draft each time the modal opens
  useEffect(() => {
    if (!open) return;
    setWeek(buildWeek(hours));
    setList(closures);
    setRemoved([]);
    setEditingDay(null);
    setForm(null);
    setError("");
  }, [open, hours, closures]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const updateDay = (d, patch) =>
    setWeek((w) => w.map((x) => (x.day_of_week === d ? { ...x, ...patch } : x)));

  const saveClosureForm = () => {
    if (!form.title.trim() || !form.start_date || !form.end_date)
      return setFormError("Add a name, start date and end date.");
    if (form.end_date < form.start_date) return setFormError("End date must be on or after the start date.");
    const item = { ...form, title: form.title.trim() };
    setList((l) => {
      const exists = l.some((c) => c.id === item.id);
      const next = exists ? l.map((c) => (c.id === item.id ? item : c)) : [...l, item];
      return next.sort((a, b) => a.start_date.localeCompare(b.start_date));
    });
    setForm(null);
    setFormError("");
  };

  const deleteClosure = (c) => {
    setList((l) => l.filter((x) => x.id !== c.id));
    if (!String(c.id).startsWith("new-")) setRemoved((r) => [...r, c.id]);
  };

  const save = async () => {
    setSaving(true);
    setError("");
    try {
      // Open days are rows; closed days have no row
      const openRows = week
        .filter((w) => !w.is_closed)
        .map((w) => ({ stall_id: stallId, day_of_week: NAMES[w.day_of_week], open_time: w.open_time, close_time: w.close_time }));
      const closedDays = week.filter((w) => w.is_closed).map((w) => NAMES[w.day_of_week]);
      if (openRows.length) {
        const r1 = await supabase.from("operating_schedules").upsert(openRows, { onConflict: "stall_id,day_of_week" });
        if (r1.error) throw r1.error;
      }
      if (closedDays.length) {
        const r1b = await supabase.from("operating_schedules").delete().eq("stall_id", stallId).in("day_of_week", closedDays);
        if (r1b.error) throw r1b.error;
      }

      if (removed.length) {
        const r2 = await supabase.from("scheduled_closures").delete().in("id", removed);
        if (r2.error) throw r2.error;
      }

      const row = (c) => ({
        stall_id: stallId,
        reason: c.title,
        starts_at: new Date(`${c.start_date}T00:00:00`).toISOString(),
        ends_at: new Date(`${c.end_date}T23:59:59`).toISOString(),
      });
      const fresh = list.filter((c) => String(c.id).startsWith("new-")).map(row);
      const existing = list.filter((c) => !String(c.id).startsWith("new-")).map((c) => ({ id: c.id, ...row(c) }));
      if (fresh.length) {
        const r3 = await supabase.from("scheduled_closures").insert(fresh);
        if (r3.error) throw r3.error;
      }
      if (existing.length) {
        const r4 = await supabase.from("scheduled_closures").upsert(existing);
        if (r4.error) throw r4.error;
      }
      onSaved();
    } catch {
      setError("We couldn't save your changes. Try again.");
    } finally {
      setSaving(false);
    }
  };

  const active = list.filter((c) => closureStatus(c) !== "Past");
  const past = list.filter((c) => closureStatus(c) === "Past");

  const ClosureCard = ({ c }) => {
    const s = closureStatus(c);
    return (
      <div className={`rounded-2xl border border-neutral-300 bg-lto-surface p-4 ${s === "Past" ? "opacity-70" : ""}`}>
        <div className="flex items-start justify-between gap-3">
          <p className="text-lg font-semibold">{c.title}</p>
          <span className="rounded-lg bg-neutral-200 px-2.5 py-1 text-xs font-semibold text-neutral-700">{s}</span>
        </div>
        <p className="mt-1 text-sm text-neutral-600">Start Date: {fmtDate(c.start_date)}</p>
        <p className="text-sm text-neutral-600">End Date: {fmtDate(c.end_date)}</p>
        <div className="mt-2 flex gap-1">
          <button type="button" aria-label={`Delete ${c.title}`} onClick={() => deleteClosure(c)} className="flex h-11 w-11 items-center justify-center">
            <Trash2 className="h-5 w-5" />
          </button>
          <button type="button" aria-label={`Edit ${c.title}`} onClick={() => { setForm({ ...c }); setFormError(""); }} className="flex h-11 w-11 items-center justify-center">
            <Pencil className="h-5 w-5" />
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-stretch justify-center bg-black/40 md:items-center md:p-6">
      <div role="dialog" aria-modal="true" aria-label="Business hours and closures" className="flex w-full flex-col overflow-hidden bg-lto-cream md:max-h-full md:max-w-xl md:rounded-2xl">
        <div className="bg-lto-primary px-5 pb-5 pt-7">
          <h2 className="font-display mt-10 text-4xl leading-tight text-lto-on-primary">BUSINESS HOURS 
            <br/> AND CLOSURES
          </h2>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto p-5">
          <section>
            <h3 className="mb-2 text-xl font-bold font-sans text-lto-primary-ink">Weekly Business Hours</h3>
            <div className="divide-y divide-neutral-100 rounded-2xl border border-neutral-300 bg-lto-surface px-4">
              {week.map((w) => (
                <div key={w.day_of_week} className="py-2">
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-semibold">{NAMES[w.day_of_week]}</span>
                    <span className="flex items-center gap-2 text-sm">
                      <span className={w.is_closed ? "text-neutral-500" : ""}>
                        {w.is_closed ? "Closed" : `${t12(w.open_time)} - ${t12(w.close_time)}`}
                      </span>
                      <button type="button" aria-label={`Edit ${NAMES[w.day_of_week]} hours`} onClick={() => setEditingDay(editingDay === w.day_of_week ? null : w.day_of_week)} className="flex h-11 w-11 items-center justify-center">
                        <Pencil className="h-5 w-5" />
                      </button>
                    </span>
                  </div>
                  {editingDay === w.day_of_week && (
                    <div className="flex flex-wrap items-center gap-3 pb-1">
                      <input type="time" aria-label="Opening time" value={w.open_time} disabled={w.is_closed} onChange={(e) => updateDay(w.day_of_week, { open_time: e.target.value })} className={inputCls} />
                      <span>to</span>
                      <input type="time" aria-label="Closing time" value={w.close_time} disabled={w.is_closed} onChange={(e) => updateDay(w.day_of_week, { close_time: e.target.value })} className={inputCls} />
                      <label className="flex h-11 items-center gap-2 text-sm">
                        <input type="checkbox" checked={w.is_closed} onChange={(e) => updateDay(w.day_of_week, { is_closed: e.target.checked })} className="h-5 w-5" />
                        Closed all day
                      </label>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>

          <section className="space-y-3">
            <h3 className="text-xl font-bold font-sans text-lto-primary-strong">Schedule Temporary Closure</h3>
            {form ? (
              <div className="space-y-3 rounded-2xl border border-neutral-300 bg-lto-surface p-4">
                <label className="block text-sm">
                  Closure name
                  <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className={`${inputCls} mt-1 w-full`} />
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <label className="block text-sm">
                    Start date
                    <input type="date" value={form.start_date} onChange={(e) => setForm({ ...form, start_date: e.target.value })} className={`${inputCls} mt-1 w-full`} />
                  </label>
                  <label className="block text-sm">
                    End date
                    <input type="date" value={form.end_date} min={form.start_date} onChange={(e) => setForm({ ...form, end_date: e.target.value })} className={`${inputCls} mt-1 w-full`} />
                  </label>
                </div>
                {formError && <p role="alert" className="text-sm text-red-700">{formError}</p>}
                <div className="flex justify-end gap-2">
                  <button type="button" onClick={() => { setForm(null); setFormError(""); }} className="h-11 rounded-xl border border-lto-primary-line px-4 text-sm text-lto-primary-strong">Cancel</button>
                  <button type="button" onClick={saveClosureForm} className="h-11 rounded-xl bg-lto-primary px-4 text-sm font-medium text-lto-on-primary">Add closure</button>
                </div>
              </div>
            ) : (
              <button type="button" onClick={() => setForm({ id: `new-${Date.now()}`, title: "", start_date: "", end_date: "" })} className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-black text-base font-semibold text-white">
                <Plus className="h-5 w-5" /> Add closure
              </button>
            )}

            {active.map((c) => <ClosureCard key={c.id} c={c} />)}
            {active.length === 0 && !form && <p className="text-sm text-neutral-500">No closures scheduled.</p>}

            {past.length > 0 && (
              <>
                <p className="pt-2 text-xs text-neutral-500">Past closures</p>
                {past.map((c) => <ClosureCard key={c.id} c={c} />)}
              </>
            )}
          </section>
        </div>

        <div className="border-t border-neutral-200 bg-lto-cream p-4">
          {error && <p role="alert" className="mb-2 text-sm text-red-700">{error}</p>}
          <div className="flex gap-3">
            <button type="button" onClick={onClose} className="h-12 flex-1 rounded-xl border border-lto-primary-line text-base text-lto-primary-strong">Cancel</button>
            <button type="button" onClick={save} disabled={saving} className="h-12 flex-[1.4] rounded-xl bg-lto-primary text-base font-semibold text-lto-on-primary disabled:opacity-60">
              {saving ? "Saving…" : "Save changes"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}