import Link from 'next/link';
import { Heart } from 'lucide-react';

export default function HeroSection() {
  return (
    <section className="relative bg-white pt-12 pb-20 sm:pt-20 sm:pb-32 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">
        <div className="z-10 text-center lg:text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-red-100 text-red-600 rounded-full mb-5 font-semibold text-xs sm:text-sm mx-auto lg:mx-0 w-fit">
            <Heart className="w-4 h-4" fill="currentColor" />
            PRECISION HEART CARE
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 mb-5 leading-tight">
            Experience the Rhythm of <span className="text-red-600 italic">Vitality</span>.
          </h1>
          <p className="text-base sm:text-lg text-gray-600 mb-8 max-w-xl mx-auto lg:mx-0 leading-relaxed">
            Dr. Thorne combines clinical excellence with advanced cardiology tech to protect your heart&apos;s performance. Because health isn&apos;t just surviving—it&apos;s thriving.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
            <Link href="/book-appointment" className="px-6 sm:px-8 py-3 sm:py-4 rounded-lg bg-red-600 text-white font-bold text-base sm:text-lg hover:bg-red-700 transition flex items-center justify-center gap-2">
              Book Heart Scan
              <span className="text-xl">&rarr;</span>
            </Link>
            <button className="px-6 sm:px-8 py-3 sm:py-4 rounded-lg border-2 border-gray-600 text-gray-600 font-bold text-base sm:text-lg hover:bg-gray-50 transition">
              Our Approach
            </button>
          </div>
        </div>
        <div className="relative mt-8 lg:mt-0 max-w-md mx-auto lg:max-w-none">
          <div className="absolute -top-12 -right-12 w-48 h-48 sm:w-64 sm:h-64 bg-red-200 opacity-10 rounded-full blur-3xl"></div>
          <div className="relative z-10 border-4 border-white shadow-2xl overflow-hidden rounded-2xl aspect-square w-full">
            <img
              alt="Dr. Thorne Cardiology"
              className="w-full h-full object-cover object-center"
              src="https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&w=800&h=800"
            />
          </div>
          <div className="absolute -bottom-5 -left-4 sm:-bottom-6 sm:-left-6 bg-white p-4 sm:p-6 shadow-xl border border-gray-200 rounded-lg hidden md:block">
            <div className="flex items-center gap-3 sm:gap-4">
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-red-100 rounded-full flex items-center justify-center text-red-600">
                <Heart className="w-5 h-5 sm:w-6 sm:h-6" fill="currentColor" />
              </div>
              <div>
                <p className="text-xs text-gray-600 uppercase font-bold">VITALITY SCORE</p>
                <p className="text-xl sm:text-2xl font-bold text-red-600">98% Optimal</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
