'use client';

import { useState, useEffect, useCallback } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const testimonials = [
  {
    quote: "After my procedure with Dr. Thorne, I wasn't just cleared to walk—I was cleared to compete. Last month I finished my first marathon in six years. His approach to cardiovascular vitality is life-changing.",
    author: "James R. McAvoy",
    role: "Triathlete & Patient",
    image: "https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=400",
  },
  {
    quote: "Dr. Thorne performed my bypass surgery with incredible precision. The recovery was smoother than I ever expected, and his team's follow-up care was outstanding. I'm back to playing golf every weekend.",
    author: "Margaret Chen",
    role: "Retired Teacher",
    image: "https://images.pexels.com/photos/697509/pexels-photo-697509.jpeg?auto=compress&cs=tinysrgb&w=400",
  },
  {
    quote: "I came to Dr. Thorne with atrial fibrillation that was holding me back. After his treatment plan, my heart rhythm stabilized completely. I feel like I got my life back. Truly grateful for his expertise.",
    author: "David Okonkwo",
    role: "Software Engineer",
    image: "https://images.pexels.com/photos/2379004/pexels-photo-2379004.jpeg?auto=compress&cs=tinysrgb&w=400",
  },
  {
    quote: "The preventive cardiology program at PulseCardiology is second to none. My cholesterol and blood pressure are now at optimal levels. Dr. Thorne doesn't just treat symptoms—he transforms lifestyles.",
    author: "Sarah Mitchell",
    role: "Fitness Instructor",
    image: "https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=400",
  },
  {
    quote: "As a former smoker with a family history of heart disease, I was terrified. Dr. Thorne guided me through every step with patience and clarity. Two years later, my heart is healthier than ever.",
    author: "Robert Kim",
    role: "Business Owner",
    image: "https://images.pexels.com/photos/1043474/pexels-photo-1043474.jpeg?auto=compress&cs=tinysrgb&w=400",
  },
];

export default function TestimonialsSection() {
  const [current, setCurrent] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);

  const goTo = useCallback((index) => {
    if (isTransitioning) return;
    setIsTransitioning(true);
    setCurrent(index);
    setTimeout(() => setIsTransitioning(false), 400);
  }, [isTransitioning]);

  const prev = useCallback(() => {
    goTo(current === 0 ? testimonials.length - 1 : current - 1);
  }, [current, goTo]);

  const next = useCallback(() => {
    goTo(current === testimonials.length - 1 ? 0 : current + 1);
  }, [current, goTo]);

  useEffect(() => {
    const interval = setInterval(next, 6000);
    return () => clearInterval(interval);
  }, [next]);

  const t = testimonials[current];

  return (
    <section className="bg-gray-50 py-16 sm:py-20 relative overflow-hidden">
      <div className="absolute inset-0 opacity-5 pointer-events-none">
        <div className="absolute top-1/4 left-0 right-0 h-px bg-gradient-to-r from-transparent via-red-600 to-transparent"></div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
        <div className="text-center mb-12 sm:mb-16">
          <span className="text-red-600 font-bold text-xs sm:text-sm uppercase tracking-wider">Testimonials</span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 mt-3">
            Stories of <span className="text-red-600">Recaptured Performance</span>.
          </h2>
          <p className="text-base sm:text-lg text-gray-600 mt-4 max-w-2xl mx-auto">
            We don&apos;t just treat patients; we empower athletes, parents, and leaders to return to the activities they love with a heart stronger than ever.
          </p>
        </div>

        <div className="max-w-4xl mx-auto relative">
          <div className="bg-white p-6 sm:p-8 md:p-12 rounded-2xl shadow-xl border-l-8 border-red-600 relative min-h-[280px] sm:min-h-[320px] transition-opacity duration-300">
            <span className="text-red-200 absolute top-4 right-6 text-5xl sm:text-7xl opacity-30 leading-none">&quot;</span>

            <div className={`transition-opacity duration-300 ${isTransitioning ? 'opacity-0' : 'opacity-100'}`}>
              <p className="text-base sm:text-lg md:text-2xl italic text-gray-900 mb-6 sm:mb-8 leading-relaxed">
                {t.quote}
              </p>
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-full overflow-hidden border-2 border-red-200 shrink-0">
                  <img
                    alt={t.author}
                    className="w-full h-full object-cover"
                    src={t.image}
                  />
                </div>
                <div>
                  <p className="font-bold text-gray-900 text-sm sm:text-base md:text-lg">{t.author}</p>
                  <p className="text-xs sm:text-sm text-gray-600">{t.role}</p>
                </div>
              </div>
            </div>
          </div>

          <button
            onClick={prev}
            className="absolute left-0 sm:-left-5 top-1/2 -translate-y-1/2 -translate-x-1/2 sm:translate-x-0 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-white border-2 border-gray-200 shadow-lg flex items-center justify-center hover:bg-gray-50 transition z-20"
            aria-label="Previous testimonial"
          >
            <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5 text-gray-700" />
          </button>
          <button
            onClick={next}
            className="absolute right-0 sm:-right-5 top-1/2 -translate-y-1/2 translate-x-1/2 sm:translate-x-0 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-white border-2 border-gray-200 shadow-lg flex items-center justify-center hover:bg-gray-50 transition z-20"
            aria-label="Next testimonial"
          >
            <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5 text-gray-700" />
          </button>
        </div>

        <div className="flex justify-center gap-2 mt-8">
          {testimonials.map((_, idx) => (
            <button
              key={idx}
              onClick={() => goTo(idx)}
              className={`w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full transition-all duration-300 ${
                idx === current
                  ? 'bg-red-600 w-6 sm:w-8'
                  : 'bg-gray-300 hover:bg-gray-400'
              }`}
              aria-label={`Go to testimonial ${idx + 1}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
