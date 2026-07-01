'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Heart, Calendar, ArrowLeft, Lock, Clock, UserPlus, Loader2, Upload, FileText, X as XIcon, AlertTriangle } from 'lucide-react';

export default function BookAppointment() {
  const router = useRouter();
  const [timeSlots, setTimeSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [lockedSlotId, setLockedSlotId] = useState(null);
  const [lockTimer, setLockTimer] = useState(0);
  const [formData, setFormData] = useState({
    patient_name: '',
    patient_email: '',
    patient_phone: '',
    patient_address: '',
    patient_age: '',
    reason_for_visit: '',
  });
  const [bookingForOther, setBookingForOther] = useState(false);
  const [otherDetails, setOtherDetails] = useState({
    other_name: '',
    other_age: '',
    other_details: '',
  });
  const [loading, setLoading] = useState(true);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const pollingRef = useRef(null);
  const lockTimerRef = useRef(null);
  const lockedSlotIdRef = useRef(null);

  const fetchAvailableSlots = useCallback(async () => {
    try {
      const response = await fetch('/api/admin/slots?available=true&page=1&limit=100');
      const data = await response.json();
      const slots = Array.isArray(data.data) ? data.data : [];

      setTimeSlots(slots);

      // If our locked slot disappeared (booked by someone else), clear selection
      const currentLockedId = lockedSlotIdRef.current;
      if (currentLockedId && !slots.some(s => s.id === currentLockedId)) {
        setLockedSlotId(null);
        setLockTimer(0);
        setSelectedSlot(null);
        setError('The selected slot is no longer available.');
      }
    } catch (err) {
      console.error('Error fetching slots:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  // Poll for updates — faster (3s) when a slot is selected, slower (10s) otherwise
  useEffect(() => {
    fetchAvailableSlots();

    const interval = setInterval(fetchAvailableSlots, selectedSlot ? 3000 : 10000);
    pollingRef.current = interval;

    return () => {
      if (pollingRef.current) clearInterval(pollingRef.current);
      if (lockTimerRef.current) clearInterval(lockTimerRef.current);
    };
  }, [fetchAvailableSlots, selectedSlot]);

  // Track lockedSlotId in ref for use in callbacks without stale closures
  useEffect(() => {
    lockedSlotIdRef.current = lockedSlotId;
  }, [lockedSlotId]);

  // Lock timer countdown
  useEffect(() => {
    if (lockTimer > 0) {
      lockTimerRef.current = setInterval(() => {
        setLockTimer((prev) => {
          if (prev <= 1) {
            clearInterval(lockTimerRef.current);
            releaseLock();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (lockTimerRef.current) clearInterval(lockTimerRef.current);
    };
  }, [lockTimer > 0]);

  const releaseLock = async () => {
    if (lockedSlotId) {
      try {
        await fetch(`/api/slots/lock?slot_id=${lockedSlotId}`, { method: 'DELETE' });
      } catch (err) {
        console.error('Error releasing lock:', err);
      }
      setLockedSlotId(null);
    }
  };

  const handleSlotClick = async (slot) => {
    // Clear any stale "not available" error when user actively picks a new slot
    if (error && error.includes('no longer available')) {
      setError('');
    }

    if (slot.locked && slot.id !== lockedSlotId) {
      setError('This slot is currently being selected by another user.');
      return;
    }

    // Release previous lock
    if (lockedSlotId && lockedSlotId !== slot.id) {
      await fetch(`/api/slots/lock?slot_id=${lockedSlotId}`, { method: 'DELETE' });
      setLockedSlotId(null);
      setLockTimer(0);
    }

    setSelectedSlot(slot);
    setError('');

    if (slot.id !== lockedSlotId) {
      try {
        const res = await fetch('/api/slots/lock', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ slot_id: slot.id }),
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data?.error || 'Could not select this slot. It may have been taken.');
          setSelectedSlot(null);
          return;
        }
        setLockedSlotId(slot.id);
        setLockTimer(300); // 5 minutes = 300 seconds
      } catch (err) {
        console.error('Error locking slot:', err);
        setError('Error selecting slot. Please try again.');
        setSelectedSlot(null);
      }
    }
  };

  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files || []);
    setSelectedFiles((prev) => [...prev, ...files].slice(0, 5));
    e.target.value = '';
  };

  const removeFile = (index) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleOtherChange = (e) => {
    const { name, value } = e.target;
    setOtherDetails((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedSlot) {
      setError('Please select a time slot');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      const payload = {
        patient_name: formData.patient_name,
        patient_email: formData.patient_email,
        patient_phone: formData.patient_phone,
        patient_address: formData.patient_address,
        patient_age: formData.patient_age,
        reason_for_visit: formData.reason_for_visit,
        selectedSlot,
        is_booking_for_other: bookingForOther,
        ...(bookingForOther ? otherDetails : {}),
      };

      const response = await fetch('/api/appointment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        if (response.status === 409) {
          // Slot was just taken by someone else — immediate refresh
          fetchAvailableSlots();
          throw new Error('This slot was just booked by someone else. Please select a different slot.');
        }
        throw new Error(data?.error || 'Failed to book appointment');
      }

      // Upload files if any
      if (selectedFiles.length > 0) {
        const formData = new FormData();
        formData.append('appointment_id', data.appointment.id);
        selectedFiles.forEach((file) => formData.append('files', file));

        const uploadRes = await fetch('/api/upload', { method: 'POST', body: formData });
        if (!uploadRes.ok) {
          const uploadErr = await uploadRes.json().catch(() => ({}));
          console.error('File upload failed:', uploadErr.error || 'Unknown error');
        }
      }

      // Release lock on success
      if (lockedSlotId) {
        await fetch(`/api/slots/lock?slot_id=${lockedSlotId}`, { method: 'DELETE' });
      }

      router.push(`/invoice/${data.appointment.id}`);
    } catch (err) {
      console.error('Error booking appointment:', err);
      setError(err.message || 'Failed to book appointment');
    } finally {
      setSubmitting(false);
    }
  };

  // Cleanup locks on unmount
  useEffect(() => {
    return () => {
      const id = lockedSlotIdRef.current;
      if (id) {
        fetch(`/api/slots/lock?slot_id=${id}`, { method: 'DELETE' }).catch(() => {});
      }
    };
  }, []);

  const formatTimer = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
  };

  const isLockedByOther = (slot) => {
    return slot.locked && slot.id !== lockedSlotId;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center px-4">
          <div className="animate-spin rounded-full h-10 w-10 sm:h-12 sm:w-12 border-b-2 border-red-600 mx-auto mb-4"></div>
          <p className="text-gray-600 text-sm sm:text-base">Loading available slots...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 via-white to-blue-50">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 sm:py-6">
          <Link href="/" className="flex items-center gap-2 w-fit">
            <Heart className="w-6 h-6 sm:w-8 sm:h-8 text-red-600" fill="currentColor" />
            <span className="font-bold text-xl sm:text-2xl text-gray-900">PulseCardiology</span>
          </Link>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 md:py-12">
        <Link href="/" className="inline-flex items-center gap-2 text-red-600 hover:text-red-700 font-semibold mb-6 sm:mb-8 transition text-sm sm:text-base">
          <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" />
          Back to Home
        </Link>

        <div className="flex flex-col lg:flex-row gap-6 lg:gap-8">
          {/* Left: Time Slots */}
          <div className="w-full lg:w-1/3 order-2 lg:order-1">
            <div className="bg-white rounded-xl shadow-md p-5 sm:p-6 border border-gray-100 lg:sticky lg:top-24">
              <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-5 flex items-center gap-2">
                <Calendar className="w-5 h-5 sm:w-6 sm:h-6 text-red-600" />
                Available Slots
              </h2>

              {/* Lock timer warning */}
              {lockedSlotId && lockTimer > 0 && (
                <div className="mb-4 p-3 bg-orange-50 border border-orange-200 rounded-lg flex items-center gap-2">
                  <Clock className="w-4 h-4 text-orange-600 shrink-0" />
                  <p className="text-xs sm:text-sm text-orange-700">
                    Slot locked for <strong>{formatTimer(lockTimer)}</strong>
                  </p>
                </div>
              )}

              {timeSlots.length === 0 ? (
                <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <p className="text-yellow-700 text-xs sm:text-sm">No available slots at the moment. Please try again later.</p>
                </div>
              ) : (
                <div className="space-y-2 max-h-80 sm:max-h-96 overflow-y-auto">
                  {timeSlots.map((slot) => {
                    const lockedByOther = isLockedByOther(slot);
                    const isSelected = selectedSlot?.id === slot.id;
                    return (
                      <button
                        key={slot.id}
                        onClick={() => handleSlotClick(slot)}
                        disabled={lockedByOther}
                        className={`w-full p-3 sm:p-4 rounded-lg border-2 transition text-left relative ${
                          isSelected
                            ? 'border-red-600 bg-red-50'
                            : lockedByOther
                            ? 'border-gray-200 bg-gray-100 opacity-60 cursor-not-allowed'
                            : 'border-gray-200 bg-gray-50 hover:border-red-300'
                        }`}
                      >
                        <p className="font-bold text-gray-900 text-sm sm:text-base">{slot.date}</p>
                        <p className="text-gray-600 text-xs sm:text-sm">{slot.time}</p>
                        {lockedByOther && (
                          <span className="absolute top-2 right-2 bg-orange-100 text-orange-700 text-xs font-bold px-2 py-0.5 rounded flex items-center gap-1">
                            <Lock className="w-3 h-3" />
                            In use
                          </span>
                        )}
                        {isSelected && (
                          <span className="absolute top-2 right-2 bg-red-100 text-red-700 text-xs font-bold px-2 py-0.5 rounded">
                            Selected
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Right: Booking Form */}
          <div className="w-full lg:w-2/3 order-1 lg:order-2">
            <div className="bg-white rounded-xl shadow-md p-5 sm:p-6 md:p-8 border border-gray-100">
              <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">Book Your Appointment</h2>
              <p className="text-gray-600 text-sm sm:text-base mb-6 sm:mb-8">Fill in your details and select a time slot</p>

              {error && (
                <div className={`mb-5 p-3 sm:p-4 border rounded-lg text-xs sm:text-sm flex items-start gap-2 ${
                  error.includes('just booked')
                    ? 'bg-orange-50 border-orange-200 text-orange-800'
                    : 'bg-red-50 border-red-200 text-red-700'
                }`}>
                  {error.includes('just booked') && <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-orange-500" />}
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5 sm:space-y-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-900 mb-2">Full Name *</label>
                  <input type="text" name="patient_name" value={formData.patient_name} onChange={handleInputChange} required
                    className="w-full px-3 sm:px-4 py-2.5 sm:py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600 focus:border-transparent text-sm sm:text-base"
                    placeholder="John Doe" />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-900 mb-2">Email *</label>
                  <input type="email" name="patient_email" value={formData.patient_email} onChange={handleInputChange} required
                    className="w-full px-3 sm:px-4 py-2.5 sm:py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600 focus:border-transparent text-sm sm:text-base"
                    placeholder="john@example.com" />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-900 mb-2">Phone Number *</label>
                  <input type="tel" name="patient_phone" value={formData.patient_phone} onChange={handleInputChange} required
                    className="w-full px-3 sm:px-4 py-2.5 sm:py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600 focus:border-transparent text-sm sm:text-base"
                    placeholder="+1 (555) 123-4567" />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-900 mb-2">Age</label>
                  <input type="number" name="patient_age" value={formData.patient_age} onChange={handleInputChange} min="0" max="150"
                    className="w-full px-3 sm:px-4 py-2.5 sm:py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600 focus:border-transparent text-sm sm:text-base"
                    placeholder="35" />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-900 mb-2">Address</label>
                  <input type="text" name="patient_address" value={formData.patient_address} onChange={handleInputChange}
                    className="w-full px-3 sm:px-4 py-2.5 sm:py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600 focus:border-transparent text-sm sm:text-base"
                    placeholder="123 Main Street, City, State" />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-900 mb-2">Reason for Visit</label>
                  <textarea name="reason_for_visit" value={formData.reason_for_visit} onChange={handleInputChange}
                    className="w-full px-3 sm:px-4 py-2.5 sm:py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600 focus:border-transparent text-sm sm:text-base"
                    placeholder="Describe your symptoms or reason for the visit..." rows="4" />
                </div>

                {/* Booking for Other */}
                <div className="border-t pt-5">
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input type="checkbox" checked={bookingForOther}
                      onChange={(e) => setBookingForOther(e.target.checked)}
                      className="w-4 h-4 text-red-600 rounded border-gray-300 focus:ring-red-600" />
                    <span className="text-sm font-semibold text-gray-900 flex items-center gap-2">
                      <UserPlus className="w-4 h-4 text-red-600" />
                      Booking for someone else?
                    </span>
                  </label>

                  {bookingForOther && (
                    <div className="mt-4 space-y-4 p-4 bg-gray-50 rounded-lg border">
                      <p className="text-xs text-gray-500">Enter the details of the person who will be attending the appointment.</p>
                      <div>
                        <label className="block text-sm font-semibold text-gray-900 mb-2">Other Person&apos;s Name *</label>
                        <input type="text" name="other_name" value={otherDetails.other_name} onChange={handleOtherChange} required={bookingForOther}
                          className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600 focus:border-transparent text-sm"
                          placeholder="Jane Doe" />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-900 mb-2">Age</label>
                        <input type="number" name="other_age" value={otherDetails.other_age} onChange={handleOtherChange} min="0" max="150"
                          className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600 focus:border-transparent text-sm"
                          placeholder="30" />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-900 mb-2">Additional Details</label>
                        <textarea name="other_details" value={otherDetails.other_details} onChange={handleOtherChange}
                          className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600 focus:border-transparent text-sm"
                          placeholder="Any special notes..." rows="2" />
                      </div>
                    </div>
                  )}
                </div>

                {/* File Upload */}
                <div className="border-t pt-5">
                  <label className="block text-sm font-semibold text-gray-900 mb-2 flex items-center gap-2">
                    <Upload className="w-4 h-4 text-red-600" />
                    Upload Reports / Prescriptions (optional)
                  </label>
                  <p className="text-xs text-gray-500 mb-3">Max 5 files, 10MB each. Accepted: images, PDFs</p>
                  <label className="flex items-center gap-2 px-4 py-3 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-red-400 transition text-sm font-medium text-gray-600">
                    <Upload className="w-4 h-4" />
                    Choose Files
                    <input type="file" multiple accept="image/*,application/pdf" onChange={handleFileSelect} className="hidden" />
                  </label>
                  {selectedFiles.length > 0 && (
                    <div className="mt-3 space-y-2">
                      {selectedFiles.map((file, idx) => (
                        <div key={idx} className="flex items-center justify-between p-2 bg-gray-50 rounded border">
                          <span className="flex items-center gap-2 text-sm text-gray-700 truncate max-w-[80%]">
                            <FileText className="w-4 h-4 shrink-0 text-gray-400" />
                            {file.name}
                          </span>
                          <button type="button" onClick={() => removeFile(idx)}
                            className="text-red-500 hover:text-red-700 p-1">
                            <XIcon className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Selected Slot Info */}
                {selectedSlot && (
                  <div className="p-3 sm:p-4 bg-blue-50 border border-blue-200 rounded-lg">
                    <p className="text-xs sm:text-sm text-blue-700 break-words">
                      <strong>Selected Slot:</strong> {selectedSlot.date} at {selectedSlot.time}
                    </p>
                  </div>
                )}

                <button type="submit" disabled={submitting || !selectedSlot}
                  className="w-full py-2.5 sm:py-3 rounded-lg bg-red-600 text-white font-bold text-base sm:text-lg hover:bg-red-700 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2">
                  {submitting ? <><Loader2 className="w-5 h-5 animate-spin" /> Booking...</> : 'Book Appointment'}
                </button>

                <p className="text-xs text-gray-500 text-center">
                  * Required fields. You will receive a confirmation invoice.
                </p>
              </form>
            </div>
          </div>
        </div>
      </main>

      <footer className="bg-gray-900 text-gray-300 py-6 sm:py-8 mt-12 sm:mt-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 text-center text-xs sm:text-sm">
          <p>&copy; 2024 PulseCardiology. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
