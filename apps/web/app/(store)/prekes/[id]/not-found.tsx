import Link from 'next/link';

export default function ProductNotFound() {
  return (
    <div className="empty-state empty-state--page">
      <h1>Prekė nerasta</h1>
      <p>
        Šios prekės nebėra parduotuvėje arba ji dar nepaskelbta. Peržiūrėkite kitas prekes.
      </p>
      <Link className="btn btn-primary" href="/prekes">
        Visos prekės
      </Link>
    </div>
  );
}
