import { Suspense } from "react";
import { signIn } from "./actions";

type LoginPageProps = {
  searchParams: Promise<{ error?: string | string[] }>;
};

async function LoginContent({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const errorCode = Array.isArray(params.error) ? params.error[0] : params.error;

  const errorMessage =
    errorCode === "not-authorized"
      ? "This account does not have an active staff profile. Please contact the church administrator."
      : errorCode === "credentials"
        ? "The email or password could not be verified. Please try again."
        : null;

  return (
    <section className="min-h-[72vh] bg-[#F2F1EB] px-5 py-16 sm:py-24">
      <div className="mx-auto w-full max-w-md">
        <p className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-[#CC1120]">
          Salvation Church Uganda
        </p>
        <h1 className="text-4xl sm:text-5xl">Staff sign in</h1>
        <p className="mt-4 text-sm leading-7 text-[#6B6A65]">
          This area is reserved for authorised church staff. Access is by
          invitation only.
        </p>

        <form action={signIn} className="mt-10 space-y-6">
          <div>
            <label htmlFor="email" className="mb-2 block text-sm font-medium text-[#2C2B28]">
              Email address
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="username"
              required
              maxLength={254}
              className="w-full border border-[#D1D0CA] bg-[#FAF9F6] px-4 py-3 text-sm outline-none transition focus:border-[#CC1120]"
              placeholder="you@church.org"
            />
          </div>

          <div>
            <label htmlFor="password" className="mb-2 block text-sm font-medium text-[#2C2B28]">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              maxLength={1024}
              className="w-full border border-[#D1D0CA] bg-[#FAF9F6] px-4 py-3 text-sm outline-none transition focus:border-[#CC1120]"
              placeholder="Enter your password"
            />
          </div>

          {errorMessage ? (
            <p role="alert" className="border-l-2 border-[#CC1120] bg-[#F5E5E7] px-4 py-3 text-sm leading-6 text-[#7D1720]">
              {errorMessage}
            </p>
          ) : null}

          <button
            type="submit"
            className="w-full bg-[#CC1120] px-6 py-4 text-sm font-semibold text-white transition hover:bg-[#A50E1A] focus-visible:outline-offset-4"
          >
            Sign in to dashboard
          </button>
        </form>

        <p className="mt-8 text-xs leading-6 text-[#8C8B85]">
          Need access? Contact the person responsible for managing the church
          website. Public account registration is disabled.
        </p>
      </div>
    </section>
  );
}

export default function AdminLoginPage(props: LoginPageProps) {
  return (
    <Suspense fallback={<section className="min-h-[72vh] bg-[#F2F1EB] px-5 py-24"><div className="mx-auto max-w-md text-sm text-[#6B6A65]">Preparing secure sign in…</div></section>}>
      <LoginContent {...props} />
    </Suspense>
  );
}
