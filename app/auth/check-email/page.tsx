import Link from "next/link";

export default function CheckEmailPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 px-6">
      <div className="w-full max-w-md rounded-3xl bg-white p-10 shadow-sm ring-1 ring-zinc-200">
        <div className="flex flex-col gap-6">
          <div className="inline-flex w-fit items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-sm font-medium text-emerald-700">
            Check your inbox
          </div>
          <div>
            <h1 className="text-3xl font-semibold text-zinc-950">
              Magic link sent
            </h1>
            <p className="mt-2 text-sm text-zinc-600">
              Open the email we just sent and tap the link to finish signing in.
            </p>
          </div>
          <Link className="text-sm text-zinc-500 hover:text-zinc-900" href="/">
            Back to home
          </Link>
        </div>
      </div>
    </div>
  );
}
