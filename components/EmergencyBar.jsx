import Link from 'next/link';
import { Heart } from 'lucide-react';

export default function EmergencyBar() {
  return (
    <div className="fixed bottom-0 left-0 w-full bg-gray-900 text-white py-2 sm:py-3 z-40 shadow-2xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex justify-between items-center flex-col sm:flex-row gap-2 text-center sm:text-left">
        <div className="flex items-center gap-2">
          <Heart className="w-4 h-4 sm:w-5 sm:h-5 text-red-500 animate-pulse" fill="currentColor" />
          <span className="font-bold uppercase text-xs sm:text-sm">Chest Pain or Emergency?</span>
        </div>
        <a href="tel:911" className="text-red-400 font-bold hover:underline text-sm sm:text-base">Call 911 Immediately</a>
        <Link href="/book-appointment" className="bg-red-600 px-3 py-1 sm:px-4 rounded font-bold hover:bg-red-700 transition text-xs sm:text-sm">
          Book Urgent Consult
        </Link>
      </div>
    </div>
  );
}
