import ContactForm from "./contact-form";
import Hero from '@/components/Hero';

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col">
      <Hero />

      <section id="contact" className="mx-auto w-full max-w-3xl px-6 py-20">
        <ContactForm />
              </section>
    </main>
  );
}