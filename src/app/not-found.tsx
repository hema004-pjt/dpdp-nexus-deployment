import Link from "next/link";
import { NexusMark } from "@/components/brand/NexusMark";
import { Button } from "@/components/ui/Button";
import { routes } from "@/config/routes";

export default function NotFound() {
  return (
    <main id="main" className="grid min-h-dvh place-items-center bg-canvas px-6">
      <div className="max-w-md text-center">
        <NexusMark size={56} className="mx-auto text-ink" />
        <h1 className="mt-8 font-display text-4xl font-semibold tracking-tight text-ink">
          Nothing here
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
          That route does not exist in this build. Every workspace screen is reachable from the
          Command Centre sidebar.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href={routes.commandCentre}>
            <Button>Open the workspace</Button>
          </Link>
          <Link href={routes.home}>
            <Button variant="outline">Back to the site</Button>
          </Link>
        </div>
      </div>
    </main>
  );
}
