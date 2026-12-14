import ContactForm from "./contact-form";
import Hero from '@/components/Hero';
import TechStrip from "@/components/TechStrip";
import RequestFlow from "@/components/RequestFlow";
import WorkCube from "@/components/WorkCube";
import Experience from "@/components/Experience";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col">
      <Hero />
      <TechStrip />
      <WorkCube />
      <RequestFlow />
      <Experience />

      <section id="contact" className="mx-auto w-full max-w-3xl px-6 py-20">
        <ContactForm />
              </section>
    </main>
  );
}