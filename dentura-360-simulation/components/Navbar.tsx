"use client";
import Image from "next/image";
import Link from "next/link";

export default function Navbar() {
  return (
    <header className="sticky top-0 z-40 bg-white/80 backdrop-blur border-b border-slate-200">
      <nav className="mx-auto max-w-7xl px-6 py-3 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <Image src="/dentura-logo-with-name.png" alt="logo" width={100} height={100} />
        </Link>

        <ul className="hidden md:flex items-center gap-8 text-sm">
          <li><Link href="#about" className="hover:text-dentura-700">Home</Link></li>
          <li><Link href="#about" className="hover:text-dentura-700">About</Link></li>
        </ul>

        <div className="flex items-center gap-3">
          <Link href="/login" className="px-3 py-1.5 rounded-lg text-sm border border-slate-300 hover:bg-slate-50">
            Log in
          </Link>
          <Link href="/signup" className="px-3 py-1.5 rounded-lg text-sm text-white bg-dentura-600 hover:bg-dentura-700 shadow-soft">
            Sign Up
          </Link>
        </div>
      </nav>
    </header>
  );
}
