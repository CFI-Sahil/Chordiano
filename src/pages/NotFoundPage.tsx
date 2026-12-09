import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <main className="mx-auto max-w-2xl px-4 py-12 text-center">
      <div className="rounded-xl border border-outline-variant bg-surface-container-lowest p-8">
        <h1 className="font-headline text-2xl font-bold text-on-surface">Song Not Found</h1>
        <p className="mt-2 text-sm text-on-surface-variant">
          The requested song could not be found in the Chordiano library.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex min-h-[44px] items-center justify-center rounded-full bg-primary px-6 text-sm font-semibold text-on-primary transition-colors hover:bg-primary-container"
        >
          Back to Library
        </Link>
      </div>
    </main>
  );
}
