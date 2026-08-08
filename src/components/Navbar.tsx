import Link from "next/link";

export default function Navbar() {
  return (
    <nav className="border-b border-gray-800 bg-gray-950 px-6 py-4">
      <div className="flex items-center justify-between">
        <Link href="/" className="text-xl font-bold text-white">
          Larnce
        </Link>

        <div className="flex space-x-4">
          <Link href="/products" className="text-gray-400 hover:text-white">
            Games
          </Link>

          <Link
            href="/competitions"
            className="text-gray-400 hover:text-white"
          >
            Competitions
          </Link>

          
          <Link href="/login" className="text-gray-400 hover:text-white">
            Login
          </Link>
          <Link href="/signup" className="text-gray-400 hover:text-white">
            Signup
          </Link>
        </div>
      </div>
    </nav>
  );
}