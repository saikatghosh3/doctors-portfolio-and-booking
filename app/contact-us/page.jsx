import Link from 'next/link';
import { Heart, ArrowLeft, Phone, Mail, MapPin, Clock, Send } from 'lucide-react';

export default function ContactUs() {
  return (
    <div className="min-h-screen bg-white">
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 sm:py-6 flex items-center justify-between">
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

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <div className="text-center mb-12">
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-3">Contact Us</h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            We&apos;re here to help. Reach out to our team for appointments, inquiries, or any questions about your cardiac care.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-10 mb-12">
          <div className="space-y-6">
            <div className="border border-gray-200 rounded-2xl p-6 flex gap-4 hover:border-red-200 transition">
              <div className="shrink-0 w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center">
                <MapPin className="w-6 h-6 text-red-600" />
              </div>
              <div>
                <h2 className="font-bold text-gray-900 mb-1">Clinic Address</h2>
                <p className="text-gray-600 leading-relaxed">
                  450 Heart Health Drive, Suite 200<br />
                  New York, NY 10001
                </p>
              </div>
            </div>

            <div className="border border-gray-200 rounded-2xl p-6 flex gap-4 hover:border-red-200 transition">
              <div className="shrink-0 w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center">
                <Phone className="w-6 h-6 text-red-600" />
              </div>
              <div>
                <h2 className="font-bold text-gray-900 mb-1">Phone</h2>
                <a href="tel:+15551234567" className="text-red-600 font-bold hover:underline text-lg">(555) 123-4567</a>
                <p className="text-gray-500 text-sm mt-1">Available during office hours</p>
              </div>
            </div>

            <div className="border border-gray-200 rounded-2xl p-6 flex gap-4 hover:border-red-200 transition">
              <div className="shrink-0 w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center">
                <Mail className="w-6 h-6 text-red-600" />
              </div>
              <div>
                <h2 className="font-bold text-gray-900 mb-1">Email</h2>
                <a href="mailto:info@pulsecardiology.com" className="text-red-600 font-bold hover:underline">info@pulsecardiology.com</a>
                <p className="text-gray-500 text-sm mt-1">We respond within 24 hours</p>
              </div>
            </div>

            <div className="border border-gray-200 rounded-2xl p-6 flex gap-4 hover:border-red-200 transition">
              <div className="shrink-0 w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center">
                <Clock className="w-6 h-6 text-red-600" />
              </div>
              <div>
                <h2 className="font-bold text-gray-900 mb-1">Office Hours</h2>
                <p className="text-gray-600 leading-relaxed">
                  Monday &ndash; Friday: 8:00 AM &ndash; 6:00 PM<br />
                  Saturday: 9:00 AM &ndash; 2:00 PM<br />
                  Sunday: Closed (emergency line available 24/7)
                </p>
              </div>
            </div>
          </div>

          <div className="bg-gray-50 border border-gray-200 rounded-2xl p-6 sm:p-8">
            <h2 className="text-xl font-bold text-gray-900 mb-5">Send Us a Message</h2>
            <form className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                  <input type="text" id="name" required className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none transition" placeholder="Your name" />
                </div>
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
                  <input type="email" id="email" required className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none transition" placeholder="your@email.com" />
                </div>
              </div>
              <div>
                <label htmlFor="subject" className="block text-sm font-medium text-gray-700 mb-1">Subject</label>
                <input type="text" id="subject" required className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none transition" placeholder="How can we help?" />
              </div>
              <div>
                <label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-1">Message</label>
                <textarea id="message" rows={5} required className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none transition resize-y" placeholder="Tell us more about your inquiry..."></textarea>
              </div>
              <button type="submit" className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-red-600 text-white font-bold rounded-lg hover:bg-red-700 transition">
                <Send className="w-4 h-4" />
                Send Message
              </button>
              <p className="text-xs text-gray-500 text-center mt-2">
                For medical emergencies, please call 911 immediately. Do not use this form for urgent matters.
              </p>
            </form>
          </div>
        </div>
      </main>

      <footer className="bg-gray-900 text-gray-400 py-8">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 text-center text-sm">
          &copy; 2026 PulseCardiology. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
