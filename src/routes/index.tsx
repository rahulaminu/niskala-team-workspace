import { createFileRoute, redirect } from "@tanstack/react-router";

// Prototipe Niskala adalah berkas statis (HTML, CSS, JavaScript polos) di
// public/prototype/. Rute ini hanya mengarahkan pengunjung ke sana.
const PROTOTYPE_URL = "/prototype/index.html";

export const Route = createFileRoute("/")({
  beforeLoad: () => {
    throw redirect({ href: PROTOTYPE_URL, reloadDocument: true });
  },
  head: () => ({
    meta: [
      { title: "Niskala — Ruang kerja tim" },
      { name: "description", content: "Prototipe desain Niskala, aplikasi kolaborasi tim." },
      { property: "og:title", content: "Niskala — Ruang kerja tim" },
      { property: "og:description", content: "Prototipe desain Niskala, aplikasi kolaborasi tim." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <a href={PROTOTYPE_URL} className="underline">
        Buka prototipe Niskala
      </a>
    </main>
  );
}
