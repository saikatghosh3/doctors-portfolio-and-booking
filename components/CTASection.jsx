import Link from 'next/link';
import { CircleCheck as CheckCircle } from 'lucide-react';

export default function CTASection() {
  return (
    <section className="bg-white py-16 sm:py-20 relative">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className="bg-gray-900 rounded-2xl sm:rounded-3xl p-8 sm:p-12 lg:p-20 text-center relative overflow-hidden group">
          <div className="absolute -top-24 -left-24 w-48 h-48 sm:w-64 sm:h-64 bg-red-600 opacity-20 rounded-full blur-3xl"></div>
          <div className="relative z-10">
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-6">Secure Your Heart&apos;s Future Today.</h2>
            <p className="text-base sm:text-xl text-gray-300 mb-8 sm:mb-12 max-w-2xl mx-auto">
              Don&apos;t wait for a warning sign. Schedule a comprehensive 360-degree cardiac vitality assessment with Dr. Thorne and his elite team.
            </p>
            <div className="flex flex-col items-center gap-5">
              <Link href="/book-appointment" className="px-8 sm:px-12 py-4 sm:py-5 rounded-lg bg-red-600 text-white font-bold text-base sm:text-lg hover:bg-red-700 transition">
                Book Your Heart Consultation
              </Link>
              <p className="text-white font-bold flex items-center gap-2 text-sm sm:text-base">
                <CheckCircle className="w-4 h-4 sm:w-5 sm:h-5 text-red-400" fill="currentColor" />
                Certified by the World Cardiac Board
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
