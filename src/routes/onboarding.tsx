import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Check, Timer, Waves } from "lucide-react";
import { toast } from "sonner";
import { useLane } from "@/components/lane/LaneProvider";
import { Chip, LaneLine, LaneLogo } from "@/components/lane/signature";
import { cssFromTest, fmtTime, parseTime } from "@/lib/lane/format";
import { ATHLETE_TYPES, EQUIPMENT, GOALS, LEVELS, STROKES } from "@/lib/lane/labels";
import { createSampleProfile } from "@/lib/lane/sample";
import type { AthleteProfile, Equipment, Stroke } from "@/lib/lane/types";

export const Route = createFileRoute("/onboarding")({
  head: () => ({ meta: [
    { title: "Prepara il tuo profilo – TIGER LANE" },
    { name: "description", content: "Configura livello, obiettivi, stili, attrezzi e ritmo CSS nel tuo swim coach personale." },
    { property: "og:title", content: "Benvenuto in TIGER LANE" },
    { property: "og:description", content: "Quattro passaggi per rendere ogni allenamento davvero tuo." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: OnboardingPage,
});

function OnboardingPage() {
  const { state, updateProfile } = useLane();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [profile, setProfile] = useState<AthleteProfile>(() => state.profile ?? createSampleProfile());
  const [time400, setTime400] = useState(profile.css400 ? fmtTime(profile.css400) : "");
  const [time200, setTime200] = useState(profile.css200 ? fmtTime(profile.css200) : "");
  const patch = (next: Partial<AthleteProfile>) => setProfile((current) => ({ ...current, ...next }));
  const parsed400 = parseTime(time400);
  const parsed200 = parseTime(time200);
  const css = parsed400 !== null && parsed200 !== null ? cssFromTest(parsed400, parsed200) : null;

  const finish = async () => {
    updateProfile({
      ...profile,
      ...(parsed400 !== null ? { css400: parsed400 } : {}),
      ...(parsed200 !== null ? { css200: parsed200 } : {}),
      ...(css !== null ? { cssPer100: css } : {}),
    });
    toast.success("Profilo pronto. La corsia è tua.");
    await navigate({ to: "/" });
  };

  const next = () => {
    if (step === 2 && profile.strokes.length === 0) {
      toast.error("Scegli almeno uno stile");
      return;
    }
    setStep((current) => Math.min(3, current + 1));
  };

  return (
    <div className="min-h-screen bg-background bg-tiles px-4 py-6 sm:px-8">
      <div className="mx-auto max-w-3xl">
        <div className="flex items-center justify-between"><LaneLogo /><Link to="/" className="text-xs text-muted-foreground hover:text-pool">Esci</Link></div>
        <div className="mt-10"><LaneLine progress={(step + 1) / 4} /><div className="mt-3 flex justify-between font-mono text-[10px] uppercase tracking-widest text-muted-foreground"><span>Profilo atleta</span><span>0{step + 1} / 04</span></div></div>
        <div className="mt-9 animate-wave" key={step}>
          {step === 0 && <>
            <p className="font-mono text-xs uppercase tracking-widest text-pool">Prima bracciata</p><h1 className="mt-2 font-display text-5xl font-bold sm:text-6xl">Chi c’è in corsia?</h1><p className="mt-3 text-sm text-muted-foreground">Useremo queste informazioni per calibrare volumi e recuperi.</p>
            <div className="mt-8"><label htmlFor="name" className="mb-2 block text-sm font-semibold">Come ti chiami?</label><input id="name" value={profile.name} onChange={(event) => patch({ name: event.target.value })} className="min-h-14 w-full rounded-[14px] border border-tile bg-deck px-4 text-lg" /></div>
            <p className="mb-3 mt-7 text-sm font-semibold">Il tuo livello</p><div className="grid grid-cols-2 gap-2 sm:grid-cols-4">{LEVELS.map((level) => <Chip key={level.value} selected={profile.level === level.value} onClick={() => patch({ level: level.value })}>{level.label}</Chip>)}</div>
            <p className="mb-3 mt-7 text-sm font-semibold">Che tipo di atleta sei?</p><div className="flex flex-wrap gap-2">{ATHLETE_TYPES.map((type) => <Chip key={type.value} selected={profile.type === type.value} onClick={() => patch({ type: type.value })}>{type.label}</Chip>)}</div>
          </>}
          {step === 1 && <>
            <p className="font-mono text-xs uppercase tracking-widest text-pool">Direzione</p><h1 className="mt-2 font-display text-5xl font-bold sm:text-6xl">Dove vuoi arrivare?</h1><p className="mt-3 text-sm text-muted-foreground">Il tuo obiettivo principale guida la scelta delle serie.</p>
            <div className="mt-8 grid grid-cols-2 gap-2">{GOALS.map((goal) => <Chip key={goal.value} selected={profile.goal === goal.value} onClick={() => patch({ goal: goal.value })} className="min-h-16">{goal.label}</Chip>)}</div>
            <p className="mb-3 mt-8 text-sm font-semibold">La tua vasca abituale</p><div className="grid grid-cols-3 gap-2">{([25, 50, "ow"] as const).map((pool) => <Chip key={pool} selected={profile.pool === pool} onClick={() => patch({ pool })} className="font-mono">{pool === "ow" ? "Acque libere" : `${pool} m`}</Chip>)}</div>
          </>}
          {step === 2 && <>
            <p className="font-mono text-xs uppercase tracking-widest text-pool">Attrezzatura</p><h1 className="mt-2 font-display text-5xl font-bold sm:text-6xl">Cosa porti in acqua?</h1><p className="mt-3 text-sm text-muted-foreground">Niente serie impossibili: vedrai solo ciò che puoi nuotare.</p>
            <p className="mb-3 mt-8 text-sm font-semibold">Stili padroneggiati</p><div className="flex flex-wrap gap-2">{STROKES.map((stroke) => <Chip key={stroke.value} selected={profile.strokes.includes(stroke.value)} onClick={() => patch({ strokes: profile.strokes.includes(stroke.value) ? profile.strokes.filter((item) => item !== stroke.value) : [...profile.strokes, stroke.value] as Stroke[] })}><Waves className="h-4 w-4" />{stroke.label}</Chip>)}</div>
            <p className="mb-3 mt-8 text-sm font-semibold">Attrezzi disponibili</p><div className="grid grid-cols-2 gap-2 sm:grid-cols-3">{EQUIPMENT.map((item) => <Chip key={item.value} selected={profile.equipment.includes(item.value)} onClick={() => patch({ equipment: profile.equipment.includes(item.value) ? profile.equipment.filter((value) => value !== item.value) : [...profile.equipment, item.value] as Equipment[] })}>{item.label}</Chip>)}</div>
          </>}
          {step === 3 && <>
            <p className="font-mono text-xs uppercase tracking-widest text-pool">Ritmo soglia · facoltativo</p><h1 className="mt-2 font-display text-5xl font-bold sm:text-6xl">Trova il tuo CSS</h1><p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground">Dopo un buon riscaldamento, nuota 400 m al massimo ritmo sostenibile, recupera e poi nuota 200 m. Inserisci i due tempi.</p>
            <div className="mt-8 grid grid-cols-2 gap-3"><div><label htmlFor="time400" className="mb-2 block text-sm font-semibold">Tempo 400 m</label><input id="time400" inputMode="numeric" placeholder="es. 7:28" value={time400} onChange={(event) => setTime400(event.target.value)} className="min-h-16 w-full rounded-[14px] border border-tile bg-deck px-4 font-mono text-2xl" /></div><div><label htmlFor="time200" className="mb-2 block text-sm font-semibold">Tempo 200 m</label><input id="time200" inputMode="numeric" placeholder="es. 4:04" value={time200} onChange={(event) => setTime200(event.target.value)} className="min-h-16 w-full rounded-[14px] border border-tile bg-deck px-4 font-mono text-2xl" /></div></div>
            <div className="mt-6 flex items-center gap-5 rounded-[16px] border border-pool/40 bg-pool/5 p-5"><span className="flex h-14 w-14 items-center justify-center rounded-full bg-pool text-abyss"><Timer className="h-7 w-7" /></span><div><p className="text-xs uppercase tracking-wide text-muted-foreground">Ritmo CSS calcolato</p><p className="mt-1 font-mono text-3xl font-bold text-pool">{css ? `${fmtTime(css)}/100m` : "—"}</p></div></div>
            <p className="mt-4 text-xs leading-relaxed text-muted-foreground">Puoi saltare questo passaggio: TIGER LANE userà il valore attuale e potrai ripetere il test dal profilo.</p>
          </>}
        </div>
        <div className="mt-10 flex gap-3 pb-8">
          {step > 0 && <button type="button" onClick={() => setStep((current) => current - 1)} className="flex min-h-16 items-center justify-center gap-2 rounded-[14px] border border-tile bg-deck px-5 font-semibold"><ArrowLeft className="h-5 w-5" />Indietro</button>}
          {step < 3 ? <button type="button" onClick={next} className="flex min-h-16 flex-1 items-center justify-center gap-2 rounded-[14px] bg-pool px-6 font-display text-2xl font-bold text-abyss">Continua<ArrowRight className="h-6 w-6" /></button> : <button type="button" onClick={finish} disabled={!profile.name.trim()} className="flex min-h-16 flex-1 items-center justify-center gap-2 rounded-[14px] bg-pool px-6 font-display text-2xl font-bold text-abyss disabled:opacity-50"><Check className="h-6 w-6" />Entra in corsia</button>}
        </div>
      </div>
    </div>
  );
}
