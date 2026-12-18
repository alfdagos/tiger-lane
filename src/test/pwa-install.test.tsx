import { useState } from "react";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { PwaInstallCard, PwaInstallProvider } from "@/components/lane/PwaInstallCard";

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function SettingsPage() {
  const [showInstallCard, setShowInstallCard] = useState(false);

  return (
    <PwaInstallProvider>
      <button onClick={() => setShowInstallCard(true)}>Apri impostazioni</button>
      {showInstallCard && <PwaInstallCard />}
    </PwaInstallProvider>
  );
}

describe("PWA installation", () => {
  it("keeps the Android install prompt if it fires before settings open", async () => {
    const prompt = vi.fn().mockResolvedValue(undefined);
    const installEvent = new Event("beforeinstallprompt", { cancelable: true });
    Object.assign(installEvent, {
      prompt,
      userChoice: Promise.resolve({ outcome: "accepted" }),
    });

    render(<SettingsPage />);
    act(() => window.dispatchEvent(installEvent));
    expect(installEvent.defaultPrevented).toBe(true);

    fireEvent.click(screen.getByRole("button", { name: "Apri impostazioni" }));
    fireEvent.click(await screen.findByRole("button", { name: "Installa app" }));

    await waitFor(() => expect(prompt).toHaveBeenCalledOnce());
    expect(screen.getByText("L’app è installata su questo dispositivo.")).toBeInTheDocument();
  });

  it("shows manual installation steps for iOS and Android", () => {
    render(
      <PwaInstallProvider>
        <PwaInstallCard />
      </PwaInstallProvider>,
    );

    expect(screen.getByText(/iPhone e iPad:/)).toBeInTheDocument();
    expect(screen.getByText(/Android:/)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Installa app" })).not.toBeInTheDocument();
  });

  it("automatically invites iOS users to install after the page is ready", async () => {
    vi.useFakeTimers();
    vi.spyOn(navigator, "userAgent", "get").mockReturnValue("iPhone");
    vi.stubGlobal("isSecureContext", true);
    render(
      <PwaInstallProvider>
        <PwaInstallCard />
      </PwaInstallProvider>,
    );

    await act(async () => {
      vi.advanceTimersByTime(3000);
    });

    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByText(/In Safari tocca/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Non ora" }));

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("automatically offers the native Android install prompt when available", async () => {
    vi.useFakeTimers();
    vi.spyOn(navigator, "userAgent", "get").mockReturnValue("Android");
    vi.stubGlobal("isSecureContext", true);
    const prompt = vi.fn().mockResolvedValue(undefined);
    const installEvent = new Event("beforeinstallprompt", { cancelable: true });
    Object.assign(installEvent, {
      prompt,
      userChoice: Promise.resolve({ outcome: "accepted" }),
    });

    render(
      <PwaInstallProvider>
        <PwaInstallCard />
      </PwaInstallProvider>,
    );
    act(() => window.dispatchEvent(installEvent));

    await act(async () => {
      vi.advanceTimersByTime(3000);
    });

    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Installa app" }));
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(prompt).toHaveBeenCalledOnce();
    expect(screen.getByText("L’app è installata su questo dispositivo.")).toBeInTheDocument();
  });
});
