import { createFileRoute, redirect } from "@tanstack/react-router";

// Keep old bookmarks working without loading the retired Finance module.
export const Route = createFileRoute("/finance")({
  beforeLoad: () => {
    throw redirect({ to: "/", replace: true });
  },
});
