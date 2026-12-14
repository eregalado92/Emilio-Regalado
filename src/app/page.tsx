import ContactForm from "./contact-form";
import Hero from '@/components/Hero';
import TechStrip from "@/components/TechStrip";
import RequestFlow from "@/components/RequestFlow";
import WorkCube from "@/components/WorkCube";
import Experience from "@/components/Experience";
import Contact from "@/components/Contact"

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col">
      <Hero />
      <TechStrip />
      <WorkCube />
      <RequestFlow />
      <Experience />
      <Contact />
    </main>
  );
}