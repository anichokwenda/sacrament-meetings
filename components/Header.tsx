import NavLinks from './NavLinks';
import { auth } from '@/auth';
import Link from 'next/link';
import { signOutAction } from '@/lib/auth-actions';

export default async function Header() {
  const session = await auth();

  return (
    <header className="sticky top-0 z-10 border-b border-[var(--card-border)] bg-[var(--card)]/80 backdrop-blur-md">
      <div className="mx-auto max-w-5xl px-6 py-4 flex items-center justify-between">
        <div>
          <p className="text-lg font-bold tracking-tight text-[var(--primary)]">Harare West Ward</p>
          <p className="text-xs text-[var(--muted)]">Sacrament Meeting Planner</p>
        </div>
        <div className="flex items-center gap-3">
          <NavLinks />
          {session ? (
            <form action={signOutAction}>
              <button
                type="submit"
                className="rounded-full border border-[var(--card-border)] px-3 py-1.5 text-xs font-medium hover:bg-[var(--muted-bg)]"
              >
                Sign out
              </button>
            </form>
          ) : (
            <Link
              href="/login"
              className="rounded-full border border-[var(--card-border)] px-3 py-1.5 text-xs font-medium hover:bg-[var(--muted-bg)]"
            >
              Sign in
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}