import type { BbDesktopServer } from "@bb/desktop-contract";
import { Icon } from "@bb/shared-ui/icon";
import { Tooltip, TooltipContent, TooltipTrigger } from "@bb/shared-ui/tooltip";
import { cn } from "@bb/shared-ui/lib/utils";
import { useDesktopUpdateInfo } from "@/hooks/useDesktopUpdateInfo";

const COVERRAIL_SERVER_NAME_PATTERN = /coverrail/i;

function isCoverRailServer(server: Pick<BbDesktopServer, "name">) {
  return COVERRAIL_SERVER_NAME_PATTERN.test(server.name);
}

function CoverRailMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="6 7.5 36 36"
      fill="currentColor"
      aria-hidden
      className={className}
    >
      <path d="M9 27A15 15 0 0 1 39 27Z" />
      <rect x="9" y="30" width="30" height="3" />
      <rect x="9" y="36" width="30" height="3" />
    </svg>
  );
}

export function SidebarServerToggle({ className }: { className?: string }) {
  const { desktopApi, desktopInfo } = useDesktopUpdateInfo();
  const servers = desktopInfo?.servers ?? [];
  if (desktopApi?.selectServer === undefined || servers.length < 2) {
    return null;
  }

  return (
    <div
      role="radiogroup"
      aria-label="Server"
      data-testid="sidebar-server-toggle"
      className={cn(
        "flex h-6 items-center gap-0.5 rounded-full border border-sidebar-border p-0.5",
        className,
      )}
    >
      {servers.map((server) => (
        <Tooltip key={server.id}>
          <TooltipTrigger asChild>
            <button
              type="button"
              role="radio"
              aria-checked={server.selected}
              aria-label={server.name}
              data-server-id={server.id}
              onClick={() => {
                if (!server.selected) {
                  void desktopApi?.selectServer?.(server.id);
                }
              }}
              className={cn(
                "flex size-5 items-center justify-center rounded-full transition-colors",
                server.selected
                  ? "bg-sidebar-accent text-sidebar-foreground"
                  : "text-muted-foreground hover:text-sidebar-foreground",
              )}
            >
              {isCoverRailServer(server) ? (
                <CoverRailMark className="size-3.5" />
              ) : (
                <Icon name="UserRound" className="size-3.5" aria-hidden />
              )}
            </button>
          </TooltipTrigger>
          <TooltipContent side="bottom">{server.name}</TooltipContent>
        </Tooltip>
      ))}
    </div>
  );
}
