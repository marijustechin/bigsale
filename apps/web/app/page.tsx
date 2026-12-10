import Link from 'next/link';

export default function HomePage() {
  return (
    <main
      id="turinys"
      className="mx-auto flex min-h-dvh w-full max-w-2xl flex-col justify-center px-4 py-12 sm:px-6"
    >
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-pop-magenta">BigSale</p>
      <h1 className="mt-2 text-4xl font-black tracking-tight sm:text-5xl">Sistema ruošiama</h1>
      <p className="mt-4 max-w-prose text-base text-ink/70">
        Tai realios sistemos administravimo pradžia (BS-003): prisijungimas, prekės nuotraukų
        įkėlimas ir foninis apdorojimas. Parduotuvės vitrina lieka patvirtintame Modern Pop
        prototipe.
      </p>
      <Link
        href="/admin"
        className="mt-8 inline-flex min-h-11 w-fit items-center justify-center rounded-xl bg-pop-yellow px-5 text-base font-bold text-ink ring-2 ring-ink"
      >
        Atidaryti administravimą
      </Link>
    </main>
  );
}
