import Link from 'next/link';
import { Heart } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-300 py-10 sm:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col md:flex-row justify-between items-center gap-6 text-center md:text-left">
        <div className="flex flex-col items-center md:items-start">
          <div className="flex items-center gap-2 mb-3">
            <Heart className="w-6 h-6 sm:w-8 sm:h-8 text-red-500" fill="currentColor" />
            <span className="font-bold text-white text-lg sm:text-xl">PulseCardiology</span>
          </div>
          <p className="text-xs sm:text-sm max-w-xs">
            &copy; 2024 Pulse Cardiology. All rights reserved. High-performance heart care.
          </p>
        </div>
        <div className="flex flex-wrap justify-center gap-4 sm:gap-6 md:gap-8">
          <Link href="/privacy-policy" className="text-xs sm:text-sm font-bold hover:text-red-400 transition">Privacy Policy</Link>
          <Link href="/emergency-care" className="text-xs sm:text-sm font-bold hover:text-red-400 transition">Emergency Care</Link>
          <Link href="/contact-us" className="text-xs sm:text-sm font-bold hover:text-red-400 transition">Contact Us</Link>
        </div>
      </div>
    </footer>
  );
}
