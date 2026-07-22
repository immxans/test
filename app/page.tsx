import Link from "next/link";

export default function LandingPage() {
  return (
    <div>
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <span className="text-xl font-black tracking-tight text-blue-600">
          Seatwise
        </span>
        <nav className="flex items-center gap-4 text-sm font-medium">
          <Link href="/pricing" className="text-gray-600 hover:text-gray-900">
            Pricing
          </Link>
          <Link href="/login" className="text-gray-600 hover:text-gray-900">
            Log in
          </Link>
          <Link href="/login?mode=signup" className="btn-primary">
            Get started free
          </Link>
        </nav>
      </header>

      <main className="mx-auto max-w-6xl px-6">
        <section className="py-20 text-center">
          <h1 className="mx-auto max-w-3xl text-5xl font-black tracking-tight">
            Seating charts that match{" "}
            <span className="text-blue-600">your real classroom</span>
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-lg text-gray-600">
            Drag desks anywhere. Type names right on the seats. Save a chart for
            every class period — free, unlimited. Print it when you&apos;re ready.
          </p>
          <div className="mt-8 flex justify-center gap-4">
            <Link href="/try" className="btn-primary px-6 py-3 text-base">
              Try the builder — no account needed
            </Link>
            <Link
              href="/login?mode=signup"
              className="btn-secondary px-6 py-3 text-base"
            >
              Create free account
            </Link>
          </div>
        </section>

        <section className="grid gap-8 pb-24 sm:grid-cols-3">
          {[
            {
              title: "Build it like your room",
              body: "Single desks, group tables, rows, pairs, pods of four, or a horseshoe — start from a preset and drag everything into place.",
            },
            {
              title: "Unlimited saved charts",
              body: "Save a chart for every period and every semester. Duplicate a layout to try a new arrangement in seconds. Free forever.",
            },
            {
              title: "Print-ready exports",
              body: "Upgrade once (or subscribe) to download crisp PNGs and print-ready PDFs for your sub folder, your door, or your desk.",
            },
          ].map((f) => (
            <div key={f.title} className="rounded-2xl border border-gray-200 bg-white p-6">
              <h3 className="font-bold">{f.title}</h3>
              <p className="mt-2 text-sm text-gray-600">{f.body}</p>
            </div>
          ))}
        </section>
      </main>

      <footer className="border-t border-gray-200 py-8 text-center text-sm text-gray-400">
        Seatwise — built for teachers.
      </footer>
    </div>
  );
}
