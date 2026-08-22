import { Header } from "@/components/layout/Header";
import { GrodDashboard } from "@/components/grod/GrodDashboard";

export default function HomePage() {
  return (
    <div className="grod-root min-h-screen flex flex-col bg-[var(--surface-page)]">
      <Header />
      <main id="main-content" role="main" aria-label="Grod dashboard" className="flex-1 w-full">
        <GrodDashboard />
      </main>
    </div>
  );
}