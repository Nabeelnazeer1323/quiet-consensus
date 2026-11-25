import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/app/AppShell";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Mirror — Anonymous questions, honest answers" },
      { name: "description", content: "Answer relatable questions anonymously and see how you compare. No email, no profile, no noise." },
      { property: "og:title", content: "Mirror — Anonymous questions, honest answers" },
      { property: "og:description", content: "Answer relatable questions anonymously and see how you compare." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AppShell,
});
