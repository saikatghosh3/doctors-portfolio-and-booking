'use client';

import { useState, useEffect, useRef } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { Heart, Download, Printer, ArrowLeft, Loader2, FileText } from 'lucide-react';

export default function PrescriptionPage() {
  const params = useParams();
  const printRef = useRef();
  const [prescription, setPrescription] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPrescription();
  }, [params.id]);

  const fetchPrescription = async () => {
    try {
      const res = await fetch(`/api/admin/prescriptions?id=${params.id}&limit=1`);
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error || 'Failed to load prescription');
      const rx = json.data?.[0];
      if (!rx) throw new Error('Prescription not found');
      setPrescription(rx);
    } catch (err) {
      console.error('Error fetching prescription:', err);
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDownload = () => {
    window.open(`/api/admin/prescriptions/${params.id}`, '_blank');
    setTimeout(() => {
      const a = document.createElement('a');
      a.href = `/api/admin/prescriptions/${params.id}`;
      a.download = `prescription-${params.id}.pdf`;
      a.click();
    }, 100);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading prescription...</p>
        </div>
      </div>
    );
  }

  if (!prescription) {
    return (
      <div className="min-h-screen bg-gray-50">
        <header className="bg-white border-b border-gray-200">
          <div className="max-w-6xl mx-auto px-6 py-6">
            <Link href="/" className="flex items-center gap-2">
              <Heart className="w-8 h-8 text-red-600" fill="currentColor" />
              <span className="font-bold text-2xl text-gray-900">PulseCardiology</span>
            </Link>
          </div>
        </header>
        <div className="max-w-6xl mx-auto px-6 py-12 text-center">
          <p className="text-gray-600">Prescription not found</p>
          <Link href="/admin/dashboard" className="text-red-600 hover:text-red-700 font-semibold mt-4 inline-block">
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50 print:hidden">
        <div className="max-w-6xl mx-auto px-6 py-4 flex justify-between items-center">
          <Link href="/" className="flex items-center gap-2">
            <Heart className="w-8 h-8 text-red-600" fill="currentColor" />
            <span className="font-bold text-xl text-gray-900">PulseCardiology</span>
          </Link>
          <div className="flex gap-3">
            <button onClick={handlePrint}
              className="px-4 py-2 rounded-lg bg-gray-600 text-white font-semibold hover:bg-gray-700 transition flex items-center gap-2">
              <Printer className="w-4 h-4" />
              Print
            </button>
            <button onClick={handleDownload}
              className="px-4 py-2 rounded-lg bg-red-600 text-white font-semibold hover:bg-red-700 transition flex items-center gap-2">
              <Download className="w-4 h-4" />
              Download PDF
            </button>
            <Link href="/admin/dashboard" className="px-4 py-2 rounded-lg bg-blue-600 text-white font-semibold hover:bg-blue-700 transition flex items-center gap-2">
              <ArrowLeft className="w-4 h-4" />
              Back
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-12">
        <div ref={printRef} className="bg-white rounded-xl shadow-lg p-12">
          {/* Header */}
          <div className="text-center mb-8 pb-6 border-b-2 border-gray-300">
            <div className="flex items-center justify-center gap-2 mb-1">
              <Heart className="w-8 h-8 text-red-600" fill="currentColor" />
              <span className="font-bold text-3xl text-gray-900">PulseCardiology</span>
            </div>
            <p className="text-gray-600">Cardiology & Heart Care Center</p>
            <p className="text-gray-500 text-sm">123 Medical Plaza, Suite 200, New York, NY 10001</p>
            <p className="text-gray-500 text-sm">Phone: (555) 123-4567 | Email: info@pulsecardiology.com</p>
          </div>

          <div className="text-center mb-8">
            <p className="text-3xl font-bold text-red-600">PRESCRIPTION</p>
          </div>

          {/* Doctor Info */}
          <div className="mb-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
            <p className="font-bold text-lg text-gray-900">Dr. Alistair Thorne, MD, FACC</p>
            <p className="text-gray-600">Cardiology | License: LIC-12345-CARDIO</p>
          </div>

          {/* Patient Info */}
          <div className="mb-6">
            <p className="text-sm font-bold text-gray-900 uppercase mb-3">Patient Information</p>
            <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
              <div><span className="font-semibold text-gray-900">Patient:</span> {prescription.patient_name}</div>
              <div><span className="font-semibold text-gray-900">Gender:</span> {prescription.patient_gender === 'male' ? 'Male' : prescription.patient_gender === 'female' ? 'Female' : '—'}</div>
              <div><span className="font-semibold text-gray-900">Age:</span> {prescription.patient_age || '—'}</div>
              <div><span className="font-semibold text-gray-900">Date:</span> {prescription.created_at ? new Date(prescription.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : '—'}</div>
              {prescription.appointment_id && <div className="col-span-2"><span className="font-semibold text-gray-900">Booking ID:</span> {prescription.appointment_id}</div>}
            </div>
          </div>

          {/* Vital Signs */}
          {prescription.vital_signs && (prescription.vital_signs.bp || prescription.vital_signs.pulse || prescription.vital_signs.weight) && (
            <div className="mb-6">
              <p className="text-sm font-bold text-gray-900 uppercase mb-3">Vital Signs</p>
              <div className="grid grid-cols-3 gap-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
                {prescription.vital_signs.bp && <div><span className="font-semibold text-gray-900">BP:</span> {prescription.vital_signs.bp} mmHg</div>}
                {prescription.vital_signs.pulse && <div><span className="font-semibold text-gray-900">Pulse:</span> {prescription.vital_signs.pulse} bpm</div>}
                {prescription.vital_signs.weight && <div><span className="font-semibold text-gray-900">Weight:</span> {prescription.vital_signs.weight} kg</div>}
              </div>
            </div>
          )}

          {/* Chief Complaints */}
          {prescription.chief_complaints && (
            <div className="mb-6">
              <p className="text-sm font-bold text-gray-900 uppercase mb-3">Chief Complaints</p>
              <div className="p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                <p className="text-gray-700">{prescription.chief_complaints}</p>
              </div>
            </div>
          )}

          {/* Diagnosis */}
          {prescription.diagnosis && (
            <div className="mb-6">
              <p className="text-sm font-bold text-gray-900 uppercase mb-3">Diagnosis</p>
              <div className="p-4 bg-red-50 rounded-lg border border-red-200">
                <p className="text-gray-700">{prescription.diagnosis}</p>
              </div>
            </div>
          )}

          {/* Medicines */}
          {prescription.medicines?.length > 0 && (
            <div className="mb-6">
              <p className="text-sm font-bold text-gray-900 uppercase mb-3">Prescribed Medications</p>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="bg-blue-50">
                      <th className="text-left p-3 text-sm font-semibold text-gray-900 border border-gray-200">Medicine</th>
                      <th className="text-left p-3 text-sm font-semibold text-gray-900 border border-gray-200">Dosage</th>
                      <th className="text-left p-3 text-sm font-semibold text-gray-900 border border-gray-200">Frequency</th>
                      <th className="text-left p-3 text-sm font-semibold text-gray-900 border border-gray-200">Duration</th>
                    </tr>
                  </thead>
                  <tbody>
                    {prescription.medicines.map((med, idx) => (
                      <tr key={idx} className={idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                        <td className="p-3 text-sm text-gray-700 border border-gray-200">{med.name || '—'}</td>
                        <td className="p-3 text-sm text-gray-700 border border-gray-200">{med.dosage || '—'}</td>
                        <td className="p-3 text-sm text-gray-700 border border-gray-200">{med.frequency || '—'}</td>
                        <td className="p-3 text-sm text-gray-700 border border-gray-200">{med.duration || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Follow-up Advice */}
          {prescription.follow_up_advice && (
            <div className="mb-6">
              <p className="text-sm font-bold text-gray-900 uppercase mb-3">Follow-up Advice</p>
              <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                <p className="text-gray-700">{prescription.follow_up_advice}</p>
              </div>
            </div>
          )}

          {/* Signature */}
          <div className="mt-12 pt-8 border-t border-gray-300">
            <div className="flex items-end gap-4">
              <div>
                <p className="font-semibold text-gray-900 mb-1">Doctor&apos;s Signature</p>
                <div className="w-48 h-12 border-b-2 border-gray-400"></div>
                <p className="text-sm text-gray-500 mt-1">Dr. Alistair Thorne, MD, FACC</p>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="mt-8 pt-4 border-t border-gray-200 text-center text-xs text-gray-400">
            <p>This is a computer-generated prescription.</p>
            <p>Generated on {new Date().toLocaleString()}</p>
          </div>
        </div>
      </main>
    </div>
  );
}
