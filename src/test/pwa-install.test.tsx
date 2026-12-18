import { useState } from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { PwaInstallCard, PwaInstallProvider } from "@/components/lane/PwaInstallCard";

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
    window.dispatchEvent(installEvent);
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
});
