import { PencilLine, ChevronRight, ChevronLeft } from "lucide-react";
import { Link } from "react-router";

const NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const ORDER = [1, 2, 3, 4, 5, 6, 0]; // Mon -> Sun (day_of_week: 0 = Sunday)

const fmtTime = (s) => {
  const [h, m] = s.split(":").map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h >= 12 ? "PM" : "AM"}`;
};

const fmtDate = (d) =>
  new Date(`${d}T00:00:00`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

function buildRows(hours) {
  return ORDER.map((d) => {
    const r = hours.find((h) => h.day_of_week === d);
    const closed = !r || r.is_closed;
    return {
      name: NAMES[d],
      label: closed ? "Closed" : `${fmtTime(r.open_time)} – ${fmtTime(r.close_time)}`,
      closed,
    };
  });
}

// Groups consecutive days with identical hours: "Monday – Saturday"
function summarize(rows) {
  const groups = [];
  for (const row of rows) {
    const last = groups[groups.length - 1];
    if (last && last.label === row.label) last.to = row.name;
    else groups.push({ from: row.name, to: row.name, label: row.label, closed: row.closed });
  }
  return groups.map((g) => ({
    ...g,
    days: g.from === g.to ? g.from : `${g.from.slice(0, 3)} – ${g.to.slice(0, 3)}`,
  }));
}

function nextClosure(closures) {
  const today = new Date().toISOString().slice(0, 10);
  const upcoming = closures
    .filter((c) => c.end_date >= today)
    .sort((a, b) => a.start_date.localeCompare(b.start_date))[0];
  if (!upcoming) return null;
  return { ...upcoming, ongoing: upcoming.start_date <= today };
}

function Closure({ closure }) {
  if (!closure) return null;
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border border-neutral-300 bg-lto-cream p-4">
      <div>
        <p className="text-xs text-neutral-500">Next closure</p>
        <p className="text-sm font-semibold">{closure.title}</p>
        <p className="text-xs text-neutral-500">
          {fmtDate(closure.start_date)} – {fmtDate(closure.end_date)}
        </p>
      </div>
      <span className="rounded-lg bg-neutral-200 px-2.5 py-1 text-xs font-semibold text-neutral-700">
        {closure.ongoing ? "Ongoing" : "Upcoming"}
      </span>
    </div>
  );
}

function StatusCard({ isOpen, onToggle }) {
  return (
    <section className="flex items-center justify-between rounded-2xl border border-neutral-300 bg-lto-surface p-4 md:px-5">
      <div>
        <p className="text-xs text-neutral-500">Stall status</p>
        <p className={`text-lg font-semibold ${isOpen ? "text-green-700" : "text-neutral-500"}`}>
          {isOpen ? "Open now" : "Closed"}
        </p>
        <p className="text-xs text-neutral-500">Manual override</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={isOpen}
        aria-label="Toggle stall open or closed"
        onClick={onToggle}
        className={`flex h-8 w-14 items-center rounded-full p-0.5 transition-colors ${
          isOpen ? "justify-end bg-[#15803d]" : "justify-start bg-neutral-400"
        }`}
      >
        <span className="h-6.5 w-6.5 rounded-full bg-white" />
      </button>
    </section>
  );
}

// function ThemeCard({ color, onChange }) {
//   return (
//     <section className="flex items-center gap-3 rounded-2xl border border-neutral-300 bg-lto-surface p-4 md:px-5">
//       <span className="h-9 w-9 rounded-full" style={{ backgroundColor: color || "#DE6E27" }} />
//       <div className="flex-1">
//         <p className="text-sm font-semibold">Theme color</p>
//         <p className="text-xs text-neutral-500">{color || "#FF8F4A"}</p>
//       </div>
//       <button
//         type="button"
//         onClick={onChange}
//         className="h-11 rounded-xl border border-lto-primary-line px-4 text-sm text-lto-primary-strong"
//       >
//         Change
//       </button>
//     </section>
//   );
// }

function HoursCard({ rows, closure, onOpen }) {
  const summary = summarize(rows);
  return (
    <section className="rounded-2xl border border-neutral-300 bg-lto-surface md:row-span-2 md:row-start-1 md:col-start-2">
      {/* Mobile: summary, whole card opens the hours modal */}
      <button
        type="button"
        onClick={onOpen}
        aria-label="Open business hours"
        className="flex w-full flex-col gap-3 p-4 text-left md:hidden"
      >
        <span className="flex items-center justify-between">
          <span className="text-base font-semibold text-lto-primary-strong">Business Hours</span>
          <ChevronRight className="h-5 w-5 text-lto-primary-strong" />
        </span>
        {summary.map((g) => (
          <span key={g.days} className="flex justify-between text-sm">
            <span className="font-medium">{g.days}</span>
            <span className={g.closed ? "text-neutral-500" : ""}>{g.label}</span>
          </span>
        ))}
        {closure && <span className="border-t border-neutral-200 pt-3"><Closure closure={closure} /></span>}
      </button>

      {/* Desktop: full list */}
      <div className="hidden flex-col gap-2 p-6 md:flex">
        <div className="mb-1 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-lto-primary-strong">Business Hours</h2>
          <button
            type="button"
            onClick={onOpen}
            className="h-11 rounded-xl bg-lto-primary px-5 text-sm font-medium text-lto-on-primary"
          >
            Edit hours
          </button>
        </div>
        {rows.map((r) => (
          <div key={r.name} className="flex justify-between border-b border-neutral-100 py-1.5 text-[15px] last:border-0">
            <span className="font-medium">{r.name}</span>
            <span className={r.closed ? "text-neutral-500" : ""}>{r.label}</span>
          </div>
        ))}
        <div className="mt-2"><Closure closure={closure} /></div>
      </div>
    </section>
  );
}

export default function StallProfile({
  stall,              
  hours = [],         
  closures = [],     
  onToggleOpen,
  onEditStall,
  onOpenHours,       
  // onChangeTheme,
}) {
  const rows = buildRows(hours);

  return (
    <div className="min-h-screen bg-lto-cream pb-12 text-neutral-700">
      {/* Mobile title band */}
      <div className="h-36 bg-lto-primary px-5 pt-7 md:h-auto md:bg-transparent md:px-6 md:pt-5">
        <Link to="/home" aria-label="Back to home" className="mb-2 inline-flex items-center gap-1 text-sm text-lto-on-primary md:text-lto-primary-strong">
          <ChevronLeft className="h-10" />
          <span>Home</span>
        </Link>
      </div>

      <div className="mx-auto max-w-5xl px-5 md:px-6 md:pt-6">
        {/* Banner */}
        <div className="-mt-16 h-30 overflow-hidden rounded-2xl bg-[#FF8F4A] md:mt-0 md:h-50">
          {stall.banner_url && (
            <img src={stall.banner_url} alt="" className="h-full w-full object-cover" />
          )}
        </div>

        {/* Logo + name + edit */}
        <div className="-mt-10 flex items-end gap-3 md:-mt-11 md:gap-4 md:px-6">
          <div className="h-19 w-19 shrink-0 overflow-hidden rounded-2xl border-4 border-lto-cream bg-lto-primary md:h-26 md:w-26 md:border-[5px]">
            {stall.logo_url && (
              <img src={stall.logo_url} alt={`${stall.name} logo`} className="h-full w-full object-cover" />
            )}
          </div>
          <div className="min-w-0 flex-1 pb-0.5 md:pb-1.5">
            <h2 className="truncate text-2xl font-semibold md:text-3xl">{stall.name}</h2>
            {stall.description && <p className="truncate text-sm text-neutral-500">{stall.description}</p>}
          </div>
          <button
            type="button"
            onClick={onEditStall}
            aria-label="Edit stall details"
            className="flex h-11 w-11 shrink-0 items-center justify-center gap-2 rounded-xl border border-lto-primary-line bg-lto-surface text-sm font-medium text-lto-primary-strong md:w-auto md:px-5"
          >
            <PencilLine className="h-5 w-5" />
            <span className="hidden md:inline">Edit stall details</span>
          </button>
        </div>

        {/* Cards: status, hours, theme on mobile; 2 columns on md+ */}
        <div className="mt-4 grid gap-4 md:mt-6 md:grid-cols-[1fr_2fr] md:items-start md:gap-6">
          <div className="md:col-start-1 md:row-start-1">
            <StatusCard isOpen={stall.is_open} onToggle={onToggleOpen} />
          </div>
          <HoursCard rows={rows} closure={nextClosure(closures)} onOpen={onOpenHours} />
        </div>
      </div>
    </div>
  );
}