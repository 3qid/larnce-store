import Link from "next/link";

export default function ForgotPasswordPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-black px-6 text-white">
      <div className="w-full max-w-md rounded-2xl border border-gray-800 bg-gray-900 p-8 shadow-xl">
        <Link
          href="/login"
          className="mb-6 inline-block text-sm text-gray-400 transition hover:text-white"
        >
          ← Back to login
        </Link>

        <h1 className="mb-2 text-center text-4xl font-bold text-red-600">
          Larnce
        </h1>

        <h2 className="mt-6 text-center text-2xl font-semibold">
          Forgot your password?
        </h2>

        <p className="mb-8 mt-3 text-center leading-7 text-gray-400">
          Enter the email address or phone number connected to your account.
          We will send you a verification code.
        </p>

        <form className="space-y-5">
          <div>
            <label
              htmlFor="identifier"
              className="mb-2 block text-sm font-medium"
            >
              Email or phone number
            </label>

            <input
              id="identifier"
              name="identifier"
              type="text"
              placeholder="Email or phone number"
              autoComplete="username"
              required
              className="w-full rounded-lg border border-gray-700 bg-gray-800 px-4 py-3 text-white outline-none transition placeholder:text-gray-500 focus:border-red-500"
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-lg bg-red-600 py-3 font-semibold text-white transition hover:bg-red-700"
          >
            Send Verification Code
          </button>
        </form>

        <p className="mt-8 text-center text-gray-400">
          Remember your password?{" "}
          <Link href="/login" className="text-red-500 hover:underline">
            Login
          </Link>
        </p>
      </div>
    </main>
  );
}