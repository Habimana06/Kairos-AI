import Link from "next/link";

export function MarketingHeader() {
  return (
    <header className="border-b border-navy-100 bg-white/90 backdrop-blur sticky top-0 z-30">
      <div className="mx-auto max-w-6xl flex items-center justify-between px-4 py-4">
        <Link href="/" className="flex items-center gap-2">
          <div className="h-9 w-9 rounded-xl bg-navy-900 text-white flex items-center justify-center font-bold text-sm">
            U
          </div>
          <span className="font-semibold text-navy-900">Umurava Talent Screen</span>
        </Link>
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-navy-700">
          <Link href="/pricing" className="hover:text-emerald-600">
            Pricing
          </Link>
          <Link href="/about" className="hover:text-emerald-600">
            About
          </Link>
          <Link href="/contact" className="hover:text-emerald-600">
            Contact
          </Link>
          <Link href="/login" className="hover:text-emerald-600">
            Login
          </Link>
          <Link
            href="/register"
            className="rounded-xl bg-navy-900 text-white px-4 py-2 hover:bg-navy-800"
          >
            Get started
          </Link>
        </nav>
      </div>
    </header>
  );
}
