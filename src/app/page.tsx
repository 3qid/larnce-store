import Link from "next/link";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-black text-white">
     

      {/* Hero Section */}
      <section className="flex min-h-[75vh] flex-col items-center justify-center px-6 text-center">
        <p className="mb-4 font-semibold uppercase tracking-[0.3em] text-red-500">
          Play. Compete. Win.
        </p>

        <h2 className="max-w-4xl text-5xl font-bold leading-tight md:text-7xl">
          Welcome to the world of
          <span className="text-red-600"> Larnce</span>
        </h2>

        <p className="mt-6 max-w-2xl text-lg leading-8 text-gray-400">
          Join players, enjoy card games, create competitions, and prove your
          skills against your friends.
        </p>

        <div className="mt-10 flex flex-col gap-4 sm:flex-row">
          <Link
            href="/signup"
            className="rounded-lg bg-red-600 px-8 py-3 text-lg font-semibold transition hover:bg-red-700"
          >
            Create Account
          </Link>

          <Link
            href="/login"
            className="rounded-lg border border-gray-600 px-8 py-3 text-lg font-semibold transition hover:border-white hover:bg-white hover:text-black"
          >
            Login
          </Link>
        </div>
      </section>

      {/* Information Section */}
      <section className="border-t border-gray-800 bg-gray-950 px-6 py-16 text-center">
        <h2 className="text-3xl font-bold">What is Larnce?</h2>

        <p className="mx-auto mt-5 max-w-2xl leading-7 text-gray-400">
          Larnce is a platform for card-game players to connect, compete,
          organize games, and track their achievements.
        </p>
      </section>

    </main>
  );
}