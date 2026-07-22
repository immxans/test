import Link from "next/link";
import TryEditor from "./TryEditor";

export const metadata = { title: "Try the builder — Seatwise" };

export default function TryPage() {
  return (
    <div className="flex h-screen flex-col">
      <div className="flex items-center gap-3 border-b border-gray-200 bg-white px-4 py-2">
        <Link href="/" className="text-sm font-black text-blue-600">
          Seatwise
        </Link>
        <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">
          Demo — saved only in this browser
        </span>
        <Link
          href="/login?mode=signup"
          className="ml-auto rounded-full bg-blue-600 px-3 py-1 text-xs font-semibold text-white hover:bg-blue-500"
        >
          Create a free account to save your charts
        </Link>
      </div>
      <div className="min-h-0 flex-1">
        <TryEditor />
      </div>
    </div>
  );
}
