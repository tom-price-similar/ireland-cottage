import Link from "next/link";

export default function GuestPage() {
  return (
    <main className="flex-1 flex flex-col items-center justify-center px-4 py-16">
      <div className="max-w-md w-full text-center space-y-6">
        <h1 className="text-3xl font-bold text-cottage-green-dark">
          Grange Cottage
        </h1>
        <p className="text-gray-600">
          County Sligo, Ireland
        </p>
        <div className="bg-white rounded-xl border border-gray-200 p-8 space-y-4">
          <p className="text-gray-500 text-sm">
            Guest information coming soon. This page will include wifi details,
            house rules, local points of interest, and emergency contacts.
          </p>
        </div>
        <Link
          href="/login"
          className="inline-block text-sm text-cottage-green hover:text-cottage-green-dark transition-colors"
        >
          Family login
        </Link>
      </div>
    </main>
  );
}
