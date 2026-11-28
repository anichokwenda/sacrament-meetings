import type { Metadata } from "next";
import { authenticate } from "@/lib/auth-actions";
import LoginForm from "@/components/LoginForm";

export const metadata: Metadata = {
  title: "Bishopric Login",
  description: "Sign in to manage the ward sacrament meeting schedule.",
};

type LoginPageProps = {
  searchParams: Promise<{ callbackUrl?: string | string[] }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const callbackUrl = Array.isArray(params.callbackUrl)
    ? params.callbackUrl[0]
    : params.callbackUrl;
  const safeCallbackUrl =
    callbackUrl?.startsWith("/meetings/")
      ? callbackUrl
      : "/meetings/new";

  return (
    <div className="mx-auto max-w-md">
      <div className="rounded-xl border border-[var(--card-border)] bg-[var(--card)] p-6 shadow-sm">
        <h1 className="text-2xl font-bold text-[var(--primary)]">
          Bishopric sign in
        </h1>
        <p className="mt-2 text-sm text-[var(--muted)]">
          Sign in to create or edit sacrament meetings.
        </p>
        <LoginForm action={authenticate} callbackUrl={safeCallbackUrl} />
      </div>
    </div>
  );
}
