import type { Metadata } from 'next';
import { IntakeForm } from './intake-form';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Nauja prekė',
};

export default function NewItemPage() {
  return (
    <main id="turinys" className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6 sm:py-10">
      <div className="mb-6">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-pop-magenta">
          Prekės įvedimas
        </p>
        <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">Nauja prekė</h1>
        <p className="mt-3 max-w-prose text-base text-ink/70">
          Nufotografuokite arba pasirinkite 1–8 nuotraukas. Papildoma informacija neprivaloma –
          galite įkelti iš karto ir pereiti prie kitos prekės.
        </p>
      </div>
      <IntakeForm />
    </main>
  );
}
