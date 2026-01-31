import Link from "next/link";
import { redirect } from "next/navigation";

import { createSupabaseServerClient } from "@/app/lib/supabase/server";

type SignInPageProps = {
  searchParams?: { error?: string };
};

async function signInWithEmail(formData: FormData) {
  "use server";

  const email = String(formData.get("email") ?? "").trim();

  if (!email) {
    redirect("/auth/sign-in?error=Please%20enter%20an%20email");
  }

  const supabase = await createSupabaseServerClient();

  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: {
      emailRedirectTo: `${
        process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"
      }/auth/callback`,
    },
  });

  if (error) {
    redirect(`/auth/sign-in?error=${encodeURIComponent(error.message)}`);
  }

  redirect("/auth/check-email");
}

export default function SignInPage({ searchParams }: SignInPageProps) {
  const errorMessage = searchParams?.error;

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 px-6">
      <div className="w-full max-w-md rounded-3xl bg-white p-10 shadow-sm ring-1 ring-zinc-200">
        <div className="flex flex-col gap-6">
          <div className="inline-flex w-fit items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-sm font-medium text-emerald-700">
            Welcome back
          </div>
          <div>
            <h1 className="text-3xl font-semibold text-zinc-950">
              Sign in to keep your promises
            </h1>
            <p className="mt-2 text-sm text-zinc-600">
              We’ll email you a secure magic link. No password needed.
            </p>
          </div>

          {errorMessage ? (
            <div className="rounded-2xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
              {errorMessage}
            </div>
          ) : null}

          <form action={signInWithEmail} className="flex flex-col gap-4">
            <label className="flex flex-col gap-2 text-sm font-medium text-zinc-700">
              Email
              <input
                name="email"
                type="email"
                required
                placeholder="you@example.com"
                className="h-12 rounded-2xl border border-zinc-200 px-4 text-base text-zinc-900 focus:border-zinc-900 focus:outline-none"
              />
            </label>
            <button
              type="submit"
              className="h-12 rounded-2xl bg-zinc-900 text-base font-medium text-white transition hover:bg-zinc-800"
            >
              Send magic link
            </button>
          </form>

          <Link className="text-sm text-zinc-500 hover:text-zinc-900" href="/">
            Back to home
          </Link>
        </div>
      </div>
    </div>
  );
}
