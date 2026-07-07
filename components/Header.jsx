import Link from 'next/link';
import { Heart } from 'lucide-react';

export default function Header() {
  return (
    <header className="sticky top-0 z-50 bg-white border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 sm:py-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 shrink-0">
          <Heart className="w-6 h-6 sm:w-8 sm:h-8 text-red-600" fill="currentColor" />
          <span className="font-bold text-xl sm:text-2xl text-gray-900">PulseCardiology</span>
        </div>
        <nav className="hidden md:flex gap-6 lg:gap-8 items-center">
          <a href="#" className="text-red-600 font-bold border-b-2 border-red-600 py-1">Home</a>
          <a href="#about" className="text-gray-600 font-medium hover:text-red-600 transition">About</a>
          <a href="#services" className="text-gray-600 font-medium hover:text-red-600 transition">Services</a>
          <a href="#" className="text-gray-600 font-medium hover:text-red-600 transition">Resources</a>
        </nav>
        <Link href="/book-appointment" className="px-4 py-2 sm:px-6 rounded-lg bg-red-600 text-white font-bold text-sm sm:text-base hover:bg-red-700 transition whitespace-nowrap">
          Book Appointment
        </Link>
      </div>
    </header>
  );
}
