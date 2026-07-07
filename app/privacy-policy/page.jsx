import Link from 'next/link';
import { Heart, ArrowLeft } from 'lucide-react';

export default function PrivacyPolicy() {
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

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-2">Privacy Policy</h1>
        <p className="text-gray-500 text-sm mb-8">Last updated: July 8, 2026</p>

        <div className="prose prose-gray max-w-none space-y-6">
          <section>
            <h2 className="text-xl font-bold text-gray-900 mb-3">1. Information We Collect</h2>
            <p className="text-gray-600 leading-relaxed">
              PulseCardiology collects personal information that you voluntarily provide when booking an appointment,
              including your name, email address, phone number, mailing address, age, and medical history relevant
              to your cardiovascular care. We also collect payment information for billing purposes.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-900 mb-3">2. How We Use Your Information</h2>
            <p className="text-gray-600 leading-relaxed">
              Your personal and medical information is used exclusively to provide, coordinate, and manage your
              healthcare services. This includes scheduling appointments, maintaining medical records, processing
              payments, and communicating with you about your care. We may also use de-identified data for
              quality improvement and research purposes.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-900 mb-3">3. HIPAA Compliance</h2>
            <p className="text-gray-600 leading-relaxed">
              PulseCardiology is committed to protecting the privacy and security of your protected health
              information (PHI) in accordance with the Health Insurance Portability and Accountability Act (HIPAA).
              We implement administrative, physical, and technical safeguards to ensure your medical information
              remains confidential and secure.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-900 mb-3">4. Data Sharing</h2>
            <p className="text-gray-600 leading-relaxed">
              We do not sell, trade, or rent your personal information to third parties. We may share your
              information with trusted healthcare partners, insurance providers, and regulatory bodies as
              necessary for your treatment, payment, or healthcare operations, and only as permitted or
              required by law.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-900 mb-3">5. Data Retention</h2>
            <p className="text-gray-600 leading-relaxed">
              We retain your medical records and personal information for the duration required by applicable
              laws and regulations, typically a minimum of seven years from the date of last service. After
              the retention period, your data is securely destroyed or anonymized.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-900 mb-3">6. Your Rights</h2>
            <p className="text-gray-600 leading-relaxed">
              You have the right to access, amend, or request a copy of your medical records. You may also
              request restrictions on how your information is used or disclosed. To exercise these rights,
              please contact our Privacy Officer using the information below.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-900 mb-3">7. Contact Information</h2>
            <p className="text-gray-600 leading-relaxed">
              If you have any questions about this Privacy Policy or wish to exercise your data rights,
              please contact us at:
            </p>
            <div className="mt-3 bg-gray-50 p-4 sm:p-6 rounded-xl">
              <p className="text-gray-700 font-semibold">PulseCardiology Privacy Office</p>
              <p className="text-gray-600">Email: privacy@pulsecardiology.com</p>
              <p className="text-gray-600">Phone: (555) 123-4567</p>
              <p className="text-gray-600">Address: 450 Heart Health Drive, Suite 200, New York, NY 10001</p>
            </div>
          </section>
        </div>
      </main>

      <footer className="bg-gray-900 text-gray-400 py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center text-sm">
          &copy; 2026 PulseCardiology. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
