// @vitest-environment jsdom

import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { BbDesktopInfo, BbDesktopServer } from "@bb/desktop-contract";
import { TooltipProvider } from "@bb/shared-ui/tooltip";
import { createBbDesktopApi } from "@/test/bb-desktop-test-utils";
import { SidebarServerToggle } from "./SidebarServerToggle";

function installDesktop(
  servers: BbDesktopServer[],
  selectServer?: (serverId: string) => Promise<void>,
) {
  const info: BbDesktopInfo = {
    lastCheckedAt: null,
    latestVersion: null,
    pendingVersion: null,
    platform: "macos",
    servers,
    updateAvailable: false,
    updateDownloaded: false,
    version: "0.0.0-test",
  };
  const api = createBbDesktopApi(info);
  window.bbDesktop =
    selectServer === undefined ? api : { ...api, selectServer };
}

function renderToggle() {
  return render(
    <TooltipProvider>
      <SidebarServerToggle />
    </TooltipProvider>,
  );
}

const personal = { id: "builtin", name: "This Mac", selected: true };
const coverRail = {
  id: "connect:coverrail",
  name: "CoverRail server",
  selected: false,
};

describe("SidebarServerToggle", () => {
  afterEach(() => {
    cleanup();
    delete window.bbDesktop;
  });

  it("switches to the server the user picks", async () => {
    const selectServer = vi.fn(async (_serverId: string) => {});
    installDesktop([personal, coverRail], selectServer);
    renderToggle();

    const target = await screen.findByRole("radio", {
      name: "CoverRail server",
    });
    expect(
      screen.getByRole("radio", { name: "This Mac" }).getAttribute(
        "aria-checked",
      ),
    ).toBe("true");
    fireEvent.click(target);
    expect(selectServer).toHaveBeenCalledWith("connect:coverrail");

    fireEvent.click(screen.getByRole("radio", { name: "This Mac" }));
    expect(selectServer).toHaveBeenCalledTimes(1);
  });

  it("stays hidden with one server or an older desktop app", async () => {
    installDesktop([personal], vi.fn(async (_serverId: string) => {}));
    const { unmount } = renderToggle();
    await act(async () => {
      await Promise.resolve();
    });
    expect(screen.queryByTestId("sidebar-server-toggle")).toBeNull();
    unmount();

    installDesktop([personal, coverRail]);
    renderToggle();
    await act(async () => {
      await Promise.resolve();
    });
    expect(screen.queryByTestId("sidebar-server-toggle")).toBeNull();
  });
});
