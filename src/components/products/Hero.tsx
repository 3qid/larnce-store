export default function Hero() {
  return (
    <section className="relative mb-10 overflow-hidden rounded-3xl border border-zinc-800 bg-gradient-to-br from-zinc-900 via-zinc-950 to-black px-6 py-16 text-center sm:px-12 sm:py-20">
      <div className="pointer-events-none absolute -top-32 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full bg-red-600/20 blur-3xl" />

      <p className="relative mb-4 text-xs font-semibold uppercase tracking-[0.3em] text-red-500">
        Larnce Store
      </p>

      <h1 className="relative text-3xl font-bold text-white sm:text-5xl">
        The Games You Love,
        <span className="text-red-600"> All In One Place</span>
      </h1>

      <p className="relative mx-auto mt-5 max-w-2xl text-sm leading-7 text-zinc-400 sm:text-base">
        Card games, board games, and game tables — handpicked for players who
        compete, win, and have fun. Browse the collection and pick your next
        challenge.
      </p>
    </section>
  );
}
