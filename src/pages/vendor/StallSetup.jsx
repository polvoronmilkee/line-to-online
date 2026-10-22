import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";
import { Palette, Upload, ImagePlus } from "lucide-react";
import { supabase } from "../../utils/supabaseClient";
import { stallThemes as THEMES } from "../../components/vendor/stallThemes.js";
import { useImageCrop } from "../../hooks/useImageCrop.jsx";

const BUCKET = "stall-assets";
const LIMITS = { logo: 2, banner: 4 }; // MB

// Dark or white text, whichever reads better on the given hex color
const textOn = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  const lum = (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
  return lum > 0.62 ? "#2B1405" : "#FFFFFF";
};

const tileCls =
  "flex min-h-[104px] flex-col items-center justify-center gap-2 rounded-xl border border-neutral-300 bg-lto-surface p-3 text-sm text-neutral-700 focus-within:ring-2 focus-within:ring-lto-primary-line";

export default function StallSetupPage() {
  const navigate = useNavigate();
  const logoInput = useRef(null);
  const bannerInput = useRef(null);

  const [userId, setUserId] = useState(null);
  const [existing, setExisting] = useState(null); // set when editing an existing stall
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [color, setColor] = useState(THEMES[0].color);
  const [themesOpen, setThemesOpen] = useState(false);
  const [logo, setLogo] = useState({ file: null, url: null });
  const [banner, setBanner] = useState({ file: null, url: null });
  const cropper = useImageCrop();
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  // Prefill when a stall already exists (edit mode)
  useEffect(() => {
    (async () => {
      const { data: auth } = await supabase.auth.getUser();
      if (!auth.user) return navigate("/login", { replace: true });
      setUserId(auth.user.id);
      const { data } = await supabase.from("stalls").select("*").eq("owner_id", auth.user.id).maybeSingle();
      if (data) {
        setExisting(data);
        setName(data.name ?? "");
        setDescription(data.description ?? "");
        setColor(data.layout_theme ?? THEMES[0].color);
        setLogo({ file: null, url: data.logo_url });
        setBanner({ file: null, url: data.banner_url });
      }
      setLoading(false);
    })();
  }, [navigate]);

  // Free local preview URLs
  useEffect(() => () => {
    if (logo.file) URL.revokeObjectURL(logo.url);
    if (banner.file) URL.revokeObjectURL(banner.url);
  }, [logo, banner]);

  const pickFile = (kind, setter) => (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const problem = cropper.open(file, kind, (cropped) => {
      if (cropped.size > LIMITS[kind] * 1024 * 1024) return setError(`The ${kind} must be under ${LIMITS[kind]} MB.`);
      setter({ file: cropped, url: URL.createObjectURL(cropped) });
    });
    setError(problem);
  };

  const upload = async (file, kind) => {
    const ext = file.name.split(".").pop();
    const path = `${userId}/${kind}-${Date.now()}.${ext}`;
    const { error: upErr } = await supabase.storage.from(BUCKET).upload(path, file, { upsert: true });
    if (upErr) throw upErr;
    return supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return setError("Enter your stall name.");
    setSaving(true);
    setError("");
    try {
      const logo_url = logo.file ? await upload(logo.file, "logo") : logo.url;
      const banner_url = banner.file ? await upload(banner.file, "banner") : banner.url;
      const fields = {
        name: name.trim(),
        description: description.trim() || null,
        logo_url,
        banner_url,
        layout_theme: color, // hex string, e.g. "#FF8F4A"
      };
      const { error: dbErr } = existing
        ? await supabase.from("stalls").update(fields).eq("id", existing.id)
        : await supabase.from("stalls").insert({ owner_id: userId, is_open: false, ...fields });
      if (dbErr) throw dbErr;
      navigate("/vendor/stall", { replace: true });
    } catch (err) {
        console.error(err);
      setError("We couldn't save your stall. Check your connection and try again.");
      setSaving(false);
    }
  };

  if (loading) return <div className="min-h-screen animate-pulse bg-lto-cream" />;

  const onBanner = banner.url ? "#FFFFFF" : textOn(color);

  return (
    <div className="min-h-screen bg-lto-cream pb-10 text-neutral-700">
      <header className="bg-lto-primary px-5 pb-6 pt-8 md:px-10">
        <h1 className="mx-auto max-w-5xl font-display mt-10 text-4xl leading-tight text-lto-on-primary md:text-4xl">
          DIGITAL STALL CUSTOMIZATION
        </h1>
      </header>

      <form onSubmit={submit} className="mx-auto mt-6 grid max-w-5xl gap-6 px-5 md:grid-cols-2 md:items-start md:gap-10 md:px-10">
        {/* Live preview */}
        <section aria-label="Stall preview" className="md:sticky md:top-6">
          <div
            className="relative flex h-35 items-center justify-center gap-3 overflow-hidden rounded-2xl px-4 md:h-50"
            style={{ backgroundColor: color }}
          >
            {banner.url && (
              <>
                <img src={banner.url} alt="" className="absolute inset-0 h-full w-full object-cover" />
                <div className="absolute inset-0 bg-black/35" />
              </>
            )}
            <div className="relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white/90 md:h-24 md:w-24">
              {logo.url ? (
                <img src={logo.url} alt="Your logo" className="h-full w-full object-cover" />
              ) : (
                <ImagePlus className="h-7 w-7 text-neutral-400" aria-hidden="true" />
              )}
            </div>
            <p className="relative min-w-0 wrap-break-words font-display text-2xl leading-tight md:text-3xl" style={{ color: onBanner }}>
              {name.trim() || "Your stall"}
            </p>
          </div>
          {description.trim() && <p className="mt-2 text-sm text-neutral-500">{description}</p>}
        </section>

        <div className="space-y-5">
          {/* Tools */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 md:grid-cols-2 lg:grid-cols-4">
            <button type="button" aria-expanded={themesOpen} onClick={() => setThemesOpen((o) => !o)} className={`${tileCls} ${themesOpen ? "border-lto-primary-line bg-lto-primary-soft" : ""}`}>
              <Palette className="h-9 w-9 text-lto-primary-ink" aria-hidden="true" />
              Choose theme
            </button>
            <label className={`${tileCls} cursor-pointer`}>
              <span className="h-9 w-9 rounded-full border border-neutral-300" style={{ backgroundColor: color }} />
              Edit color
              <input type="color" value={color} onChange={(e) => setColor(e.target.value)} className="sr-only" />
            </label>
            <button type="button" onClick={() => logoInput.current.click()} className={tileCls}>
              <Upload className="h-9 w-9" aria-hidden="true" />
              {logo.url ? "Change logo" : "Upload logo"}
            </button>
            <button type="button" onClick={() => bannerInput.current.click()} className={tileCls}>
              <ImagePlus className="h-9 w-9" aria-hidden="true" />
              {banner.url ? "Change banner" : "Upload banner"}
            </button>
            <input ref={logoInput} type="file" accept="image/*" hidden onChange={pickFile("logo", setLogo)} />
            <input ref={bannerInput} type="file" accept="image/*" hidden onChange={pickFile("banner", setBanner)} />
          </div>

          {themesOpen && (
            <div role="group" aria-label="Theme colors" className="grid grid-cols-3 gap-3 rounded-2xl border border-neutral-300 bg-lto-surface p-4 sm:grid-cols-6 md:grid-cols-3 lg:grid-cols-6">
              {THEMES.map((t) => (
                <button key={t.color} type="button" aria-pressed={color === t.color} onClick={() => setColor(t.color)} className="flex flex-col items-center gap-1 text-xs">
                  <span className={`h-11 w-11 rounded-full ${color === t.color ? "ring-2 ring-lto-primary-line ring-offset-2" : "border border-neutral-300"}`} style={{ backgroundColor: t.color }} />
                  {t.name}
                </button>
              ))}
            </div>
          )}

          {/* Details */}
          <label className="block text-sm font-medium">
            Stall name
            <input value={name} onChange={(e) => setName(e.target.value)} maxLength={40} required className="mt-1 h-12 w-full rounded-xl border border-neutral-300 bg-lto-surface px-3 text-base font-normal" />
          </label>
          <label className="block text-sm font-medium">
            Short description <span className="font-normal text-neutral-500">(optional)</span>
            <input value={description} onChange={(e) => setDescription(e.target.value)} maxLength={60} placeholder="Burgers and grill" className="mt-1 h-12 w-full rounded-xl border border-neutral-300 bg-lto-surface px-3 text-base font-normal" />
          </label>

          {error && <p role="alert" className="text-sm text-red-700">{error}</p>}

          <div className="flex flex-col gap-3">
            <button type="submit" disabled={saving} className="h-14 w-full rounded-2xl bg-lto-primary text-lg font-semibold text-lto-on-primary shadow-md disabled:opacity-60">
              {saving ? "Saving…" : existing ? "Save changes" : "Create my stall"}
            </button>
            {existing && (
              <button type="button" onClick={() => navigate("/vendor/profile")} className="h-12 w-full rounded-2xl border border-lto-primary-line text-base text-lto-primary-strong">
                Cancel
              </button>
            )}
          </div>
        </div>
      </form>
      {cropper.element}
    </div>
  );
}