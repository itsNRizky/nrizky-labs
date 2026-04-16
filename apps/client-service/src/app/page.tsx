import { Hero } from "@/components/landing/Hero";
import { ServiceList } from "@/components/landing/ServiceList";
import { Footer } from "@/components/landing/Footer";
import { ThemeToggle } from "@/components/ThemeToggle";

export default function Home() {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-10 px-6">
      <div className="absolute top-6 right-6">
        <ThemeToggle />
      </div>
      <Hero />
      <ServiceList />
      <Footer />
    </main>
  );
}
