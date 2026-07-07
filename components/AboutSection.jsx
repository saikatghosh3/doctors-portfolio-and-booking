export default function AboutSection() {
  return (
    <section id="about" className="bg-gray-50 py-16 sm:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-24 items-center">
          <div className="order-2 lg:order-1 text-center lg:text-left">
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 mb-5">
              The Hand and Mind Behind Your <span className="text-red-600">Heart Health</span>.
            </h2>
            <div className="w-20 h-1 bg-red-600 mb-7 mx-auto lg:mx-0"></div>
            <p className="text-base sm:text-lg text-gray-600 mb-5 leading-relaxed">
              Dr. Alistair Thorne is more than a surgeon; he is a visionary in preventive cardiology. With over 20 years of experience in high-performance heart surgery and complex valve repairs, he advocates for a proactive &quot;Athletic Health&quot; philosophy.
            </p>
            <p className="text-base sm:text-lg text-gray-600 mb-8 leading-relaxed">
              His methodology bridges the gap between surgical precision and lifestyle optimization, ensuring every patient regains the endurance and vitality they thought was lost.
            </p>
            <div className="grid grid-cols-2 gap-4 sm:gap-6">
              <div className="border-l-4 border-red-600 pl-4">
                <p className="text-2xl sm:text-3xl font-bold text-gray-900">5,000+</p>
                <p className="text-xs sm:text-sm font-bold text-gray-600 uppercase">Surgeries Performed</p>
              </div>
              <div className="border-l-4 border-red-600 pl-4">
                <p className="text-2xl sm:text-3xl font-bold text-gray-900">15+</p>
                <p className="text-xs sm:text-sm font-bold text-gray-600 uppercase">Global Innovation Awards</p>
              </div>
            </div>
          </div>
          <div className="order-1 lg:order-2 relative max-w-md mx-auto lg:max-w-none">
            <div className="aspect-[4/5] bg-white p-3 sm:p-4 shadow-lg border border-gray-200 rounded-xl hover:shadow-2xl transition">
              <img alt="Medical Expertise" className="w-full h-full object-cover rounded-lg" src="https://images.pexels.com/photos/3938022/pexels-photo-3938022.jpeg?auto=compress&cs=tinysrgb&w=600" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
