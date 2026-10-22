import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { supabase } from "../../utils/supabaseClient";
import StallProfile from "../../components/vendor/StallProfile";
import BusinessHoursModal from "../../components/vendor/BusinessHoursModal";

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const localDate = (ts) => {
  const d = new Date(ts);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

export default function StallProfilePage() {
  const navigate = useNavigate();
  const [stall, setStall] = useState(null);
  const [hours, setHours] = useState([]);
  const [closures, setClosures] = useState([]);
  const [status, setStatus] = useState("loading");
  const [hoursOpen, setHoursOpen] = useState(false);

  const load = useCallback(async () => {
    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) return navigate("/login", { replace: true });

    const { data: stallRow, error } = await supabase
      .from("stalls")
      .select("*")
      .eq("owner_id", auth.user.id)
      .maybeSingle();

    if (error) return setStatus("error");
    // First login: no stall details yet -> setup page
    if (!stallRow) return navigate("/vendor/setup", { replace: true });

    const [h, c] = await Promise.all([
      supabase.from("operating_schedules").select("*").eq("stall_id", stallRow.id),
      supabase.from("scheduled_closures").select("*").eq("stall_id", stallRow.id).order("starts_at"),
    ]);
    if (h.error || c.error) return setStatus("error");

    setStall(stallRow);
    
    setHours(h.data.map((r) => ({ ...r, day_of_week: DAYS.indexOf(r.day_of_week), is_closed: false })));
    setClosures(
      c.data.map((r) => ({ id: r.id, title: r.reason, start_date: localDate(r.starts_at), end_date: localDate(r.ends_at) }))
    );
    setStatus("ready");
  }, [navigate]);

  useEffect(() => {
    load();
  }, [load]);

  const toggleOpen = async () => {
    const next = !stall.is_open;
    setStall((s) => ({ ...s, is_open: next })); // optimistic
    const { error } = await supabase.from("stalls").update({ is_open: next }).eq("id", stall.id);
    if (error) setStall((s) => ({ ...s, is_open: !next })); // revert
  };

  if (status === "loading") {
    return (
      <div className="min-h-screen bg-lto-cream p-5">
        <div className="mx-auto max-w-5xl animate-pulse space-y-4">
          <div className="h-30 rounded-2xl bg-neutral-200 md:h-50" />
          <div className="h-24 rounded-2xl bg-neutral-200" />
          <div className="h-48 rounded-2xl bg-neutral-200" />
        </div>
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-lto-cream p-5 text-center">
        <p className="text-neutral-700">We couldn't load your stall.</p>
        <button
          type="button"
          onClick={() => { setStatus("loading"); load(); }}
          className="h-11 rounded-xl bg-lto-primary px-5 text-sm font-medium text-lto-on-primary"
        >
          Try again
        </button>
      </div>
    );
  }

  return (
    <>
      <StallProfile
        stall={stall}
        hours={hours}
        closures={closures}
        onToggleOpen={toggleOpen}
        onEditStall={() => navigate("/vendor/setup")}
        onChangeTheme={() => navigate("/vendor/setup")}
        onOpenHours={() => setHoursOpen(true)}
      />
      <BusinessHoursModal
        open={hoursOpen}
        stallId={stall.id}
        hours={hours}
        closures={closures}
        onClose={() => setHoursOpen(false)}
        onSaved={() => { setHoursOpen(false); load(); }}
      />
    </>
  );
}