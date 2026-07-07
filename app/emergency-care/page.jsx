import Link from 'next/link';
import { Heart, ArrowLeft, Phone, AlertTriangle, AmbulanceIcon as Ambulance, Clock } from 'lucide-react';

export default function EmergencyCare() {
  const emergencies = [
    {
      icon: AlertTriangle,
      title: 'Chest Pain or Discomfort',
      description: 'Pressure, squeezing, fullness, or pain in the center of the chest that lasts more than a few minutes or goes away and comes back.',
      action: 'Call 911 immediately.',
    },
    {
      icon: Ambulance,
      title: 'Shortness of Breath',
      description: 'Unexplained difficulty breathing, with or without chest discomfort, which may indicate a heart attack or other cardiac emergency.',
      action: 'Seek emergency care right away.',
    },
    {
      icon: Heart,
      title: 'Pain in Other Areas',
      description: 'Pain or discomfort in one or both arms, the back, neck, jaw, or stomach, especially when combined with other symptoms.',
      action: 'Do not wait — call 911.',
    },
    {
      icon: Clock,
      title: 'Other Warning Signs',
      description: 'Cold sweat, nausea, lightheadedness, or sudden extreme fatigue, particularly in women who may experience atypical heart attack symptoms.',
      action: 'Get immediate medical attention.',
    },
  ];

  return (
    <div className="min-h-screen bg-white">
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-4 sm:py-6 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <Heart className="w-6 h-6 sm:w-8 sm:h-8 text-red-600" fill="currentColor" />
            <span className="font-bold text-xl sm:text-2xl text-gray-900">PulseCardiology</span>
          </Link>
          <Link href="/" className="text-sm text-gray-600 hover:text-red-600 transition flex items-center gap-1">
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </Link>
        </div>
      </header>

      <div className="bg-red-600 text-white py-4 sm:py-6">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 flex items-center gap-3 justify-center">
          <AlertTriangle className="w-6 h-6 sm:w-8 sm:h-8 animate-pulse" />
          <p className="font-bold text-base sm:text-lg">
            If you are experiencing a medical emergency, <a href="tel:911" className="underline hover:no-underline">call 911 immediately</a>.
          </p>
        </div>
      </div>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">Emergency Cardiac Care</h1>
        <p className="text-lg text-gray-600 mb-10 leading-relaxed">
          Recognizing the signs of a heart attack or cardiac emergency can save a life. Every minute counts.
          Do not delay — if you suspect a cardiac emergency, act immediately.
        </p>

        <div className="grid gap-6 mb-12">
          {emergencies.map((item, idx) => (
            <div key={idx} className="border border-gray-200 rounded-2xl p-6 sm:p-8 hover:border-red-200 transition">
              <div className="flex gap-4 sm:gap-6">
                <div className="shrink-0 w-12 h-12 sm:w-14 sm:h-14 bg-red-100 rounded-xl flex items-center justify-center">
                  <item.icon className="w-6 h-6 sm:w-7 sm:h-7 text-red-600" />
                </div>
                <div>
                  <h2 className="text-lg sm:text-xl font-bold text-gray-900 mb-2">{item.title}</h2>
                  <p className="text-gray-600 mb-3 leading-relaxed">{item.description}</p>
                  <p className="text-red-600 font-bold text-sm sm:text-base">{item.action}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="bg-gray-50 rounded-2xl p-6 sm:p-8 border border-gray-200">
          <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
            <Phone className="w-5 h-5 text-red-600" />
            After-Hours & Emergency Contacts
          </h2>
          <div className="grid sm:grid-cols-2 gap-6">
            <div>
              <p className="font-semibold text-gray-900">Emergency Services</p>
              <a href="tel:911" className="text-red-600 font-bold text-lg hover:underline">911</a>
            </div>
            <div>
              <p className="font-semibold text-gray-900">PulseCardiology 24/7 Hotline</p>
              <a href="tel:+15551234567" className="text-red-600 font-bold text-lg hover:underline">(555) 123-4567</a>
            </div>
          </div>
        </div>

        <div className="mt-10 text-center">
          <Link href="/book-appointment" className="inline-flex items-center gap-2 px-6 py-3 bg-red-600 text-white font-bold rounded-lg hover:bg-red-700 transition">
            Schedule a Non-Urgent Appointment
            <span className="text-lg">&rarr;</span>
          </Link>
        </div>
      </main>

      <footer className="bg-gray-900 text-gray-400 py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center text-sm">
          &copy; 2026 PulseCardiology. All rights reserved. If you are in immediate danger, call 911.
        </div>
      </footer>
    </div>
  );
}
