import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { LofoHomeContent } from "@/components/LofoHomeContent";

export const dynamic = "force-dynamic";

export default function LofoRootPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar locale="th" />
      <main className="flex-1">
        <LofoHomeContent locale="th" />
      </main>
      <Footer locale="th" />
    </div>
  );
}
