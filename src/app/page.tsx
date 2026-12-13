import ContactForm from "./contact-form";
export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col justify-center gap-6 px-6">
      <p className="text-sm font-medium uppercase tracking-widest text-zinc-500">
        Backend-leaning full stack developer
      </p>

      <h1 className="text-4xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-5xl">
        Hi, I&apos;m Emilio Regalado
      </h1>

      <p className="max-w-xl text-lg leading-8 text-zinc-600 dark:text-zinc-400">
        I build secure APIs, authentication, and data models, plus the UI that sits on top.
        U.S. Army veteran with a B.S. in Computer Science.
      </p>

      <div className="flex flex-wrap gap-4">
        <a href="/Emilio_Regalado_Resume.pdf" download className="rounded-full bg-zinc-900 px-6 py-3 text-sm font-medium text-white hover:bg-zinc-700 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200">
        Download resume
        </a>
        <a 
        href="https://github.com/eregalado92"
        target="_blank"
        rel="noopener noreferrer"
        className="rounded-full border border-zinc-300 px-6 py-3 text-sm font-medium text-zinc-900 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-50 dark:hover:bg-zinc-900"
        >
          GitHub
        </a>
        <a 
        href="https://www.linkedin.com/in/emilio-regalado"
        target="_blank"
        rel="noopener noreferrer"
        className="rounded-full border border-zinc-300 px-6 py-3 text-sm font-medium text-zinc-900 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-50 dark:hover:bg-zinc-900"
        >
          LinkedIn
        </a>
      </div>
      <ContactForm />
    </main>
  );
}