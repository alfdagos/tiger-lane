import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { Check, Download, Share } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type InstallPlatform = "android" | "ios";

function getInstallPlatform(): InstallPlatform | null {
  if (/android/i.test(navigator.userAgent)) return "android";
  if (
    /iphone|ipad|ipod/i.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)
  ) {
    return "ios";
  }
  return null;
}

interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

function isInstallPromptEvent(event: Event): event is InstallPromptEvent {
  return "prompt" in event && typeof event.prompt === "function" && "userChoice" in event;
}

interface PwaInstallContextValue {
  canInstall: boolean;
  install: () => Promise<void>;
  installError: string | null;
  isInstalled: boolean;
}

const PwaInstallContext = createContext<PwaInstallContextValue | null>(null);

export function PwaInstallProvider({ children }: { children: ReactNode }) {
  const [installPrompt, setInstallPrompt] = useState<InstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [installError, setInstallError] = useState<string | null>(null);
  const [installPlatform, setInstallPlatform] = useState<InstallPlatform | null>(null);
  const [inviteOpen, setInviteOpen] = useState(false);

  useEffect(() => {
    const handleBeforeInstallPrompt = (event: Event) => {
      if (!isInstallPromptEvent(event)) return;
      event.preventDefault();
      setInstallPrompt(event);
    };
    const handleAppInstalled = () => {
      setInstallPrompt(null);
      setIsInstalled(true);
    };

    const installed =
      window.matchMedia("(display-mode: standalone)").matches ||
      ("standalone" in navigator && navigator.standalone === true);
    const platform = getInstallPlatform();
    setIsInstalled(installed);
    setInstallPlatform(platform);
    const inviteTimeout = !installed && platform && window.isSecureContext
      ? window.setTimeout(() => setInviteOpen(true), 3000)
      : undefined;
    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleAppInstalled);

    return () => {
      if (inviteTimeout !== undefined) window.clearTimeout(inviteTimeout);
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  const install = async () => {
    if (!installPrompt) return;
    setInstallError(null);
    setInstallPrompt(null);

    try {
      await installPrompt.prompt();
      const { outcome } = await installPrompt.userChoice;
      if (outcome === "accepted") setIsInstalled(true);
      setInviteOpen(false);
    } catch (error) {
      console.error("Unable to open the PWA installation prompt.", error);
      setInstallError("Non è stato possibile aprire l’installazione. Usa le istruzioni qui sotto.");
    }
  };

  return (
    <PwaInstallContext.Provider
      value={{ canInstall: installPrompt !== null, install, installError, isInstalled }}
    >
      {children}
      <Dialog
        open={inviteOpen && !isInstalled}
        onOpenChange={setInviteOpen}
      >
        <DialogContent className="border-tile bg-deck text-foreground sm:rounded-[18px]">
          <DialogHeader className="pr-6">
            <DialogTitle className="font-display text-3xl">Installa TIGER LANE</DialogTitle>
            <DialogDescription className="text-sm leading-relaxed">
              Aggiungila alla schermata Home per averla sempre pronta a bordo vasca.
            </DialogDescription>
          </DialogHeader>
          {installPlatform === "ios" ? (
            <p className="flex items-start gap-3 rounded-[14px] border border-tile bg-background/50 p-4 text-sm leading-relaxed text-muted-foreground">
              <Share className="mt-0.5 h-5 w-5 shrink-0 text-pool" />
              <span>
                In Safari tocca <strong className="text-foreground">Condividi</strong>, poi
                <strong className="text-foreground"> Aggiungi alla schermata Home</strong>.
              </span>
            </p>
          ) : (
            <p className="text-sm leading-relaxed text-muted-foreground">
              {installPrompt
                ? "Installa TIGER LANE con il pulsante qui sotto."
                : "Apri il menu ⋮ del browser e scegli “Installa app” o “Aggiungi a schermata Home”."}
            </p>
          )}
          {installError && <p role="alert" className="text-sm text-lane-red">{installError}</p>}
          <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
            {installPlatform === "android" && installPrompt && (
              <button
                type="button"
                onClick={install}
                className="flex min-h-12 items-center justify-center gap-2 rounded-[14px] bg-pool px-5 font-semibold text-abyss"
              >
                <Download className="h-4 w-4" />
                Installa app
              </button>
            )}
            <button
              type="button"
              onClick={() => setInviteOpen(false)}
              className="min-h-12 rounded-[14px] border border-tile px-5 text-sm font-semibold text-muted-foreground hover:text-foreground"
            >
              Non ora
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </PwaInstallContext.Provider>
  );
}

export function PwaInstallCard() {
  const pwaInstall = useContext(PwaInstallContext);
  if (!pwaInstall) throw new Error("PwaInstallCard must be rendered inside PwaInstallProvider.");
  const { canInstall, install, installError, isInstalled } = pwaInstall;

  return (
    <section className="rounded-[16px] border border-tile bg-deck/80 p-5 sm:p-6">
      <div className="flex items-center gap-3">
        {isInstalled ? <Check className="h-5 w-5 text-pool" /> : <Download className="h-5 w-5 text-pool" />}
        <h2 className="font-display text-2xl font-semibold">Installa TIGER LANE</h2>
      </div>
      {isInstalled ? (
        <p className="mt-3 text-sm text-muted-foreground">L’app è installata su questo dispositivo.</p>
      ) : (
        <>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            Aggiungi TIGER LANE alla schermata Home per aprirla come un’app.
          </p>
          {canInstall && (
            <button
              type="button"
              onClick={install}
              className="mt-4 flex min-h-12 w-full items-center justify-center gap-2 rounded-[14px] bg-pool px-4 font-semibold text-abyss"
            >
              <Download className="h-4 w-4" />
              Installa app
            </button>
          )}
          {installError && <p role="alert" className="mt-3 text-sm text-lane-red">{installError}</p>}
          <div className="mt-4 space-y-3 text-sm text-muted-foreground">
            <p className="flex items-start gap-2">
              <Share className="mt-0.5 h-4 w-4 shrink-0 text-pool" />
              <span>
                <strong className="text-foreground">iPhone e iPad:</strong> apri questa pagina in Safari,
                tocca Condividi e scegli “Aggiungi alla schermata Home”.
              </span>
            </p>
            <p>
              <strong className="text-foreground">Android:</strong> usa “Installa app” quando compare,
              oppure apri il menu ⋮ del browser e scegli “Installa app” o “Aggiungi a schermata Home”.
            </p>
          </div>
        </>
      )}
    </section>
  );
}
