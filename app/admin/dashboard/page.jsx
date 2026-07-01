'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Heart, LogOut, Calendar, Plus, Trash2, Eye, Clock,
  Ban, CheckCircle, XCircle, Loader2, Menu, X,
  PanelLeftClose, PanelLeft, User, Users, ChevronRight,
  ChevronLeft, ChevronDown, ChevronUp,
  FileText, Download, ZoomIn, ZoomOut,
  Stethoscope, Printer, Search, Settings, Upload
} from 'lucide-react';

const ITEMS_PER_PAGE = 10;

const STATUS_STYLES = {
  pending: 'bg-amber-50 text-amber-700 border border-amber-200',
  confirmed: 'bg-blue-50 text-blue-700 border border-blue-200',
  completed: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
  cancelled: 'bg-red-50 text-red-700 border border-red-200',
};

const SIDEBAR_ITEMS = [
  { id: 'appointments', label: 'Appointments', icon: Calendar },
  { id: 'slots', label: 'Manage Slots', icon: Clock },
  { id: 'bulk', label: 'Bulk Generator', icon: Plus },
  { id: 'leaves', label: 'Leave Management', icon: Ban },
  { id: 'prescriptions', label: 'Prescriptions', icon: Stethoscope },
  { id: 'doctorinfo', label: 'Doctor Info', icon: User },
];

function Pagination({ page, totalPages, onPageChange }) {
  if (totalPages <= 1) return null;
  return (
    <div className="flex items-center justify-center gap-2 pt-4 border-t border-gray-100 mt-4">
      <button
        onClick={() => onPageChange(page - 1)}
        disabled={page <= 1}
        className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed transition"
      >
        <ChevronLeft className="w-4 h-4" />
      </button>
      <span className="text-sm text-gray-600 font-medium">
        Page {page} of {totalPages}
      </span>
      <button
        onClick={() => onPageChange(page + 1)}
        disabled={page >= totalPages}
        className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed transition"
      >
        <ChevronRight className="w-4 h-4" />
      </button>
    </div>
  );
}

export default function AdminDashboard() {
  const router = useRouter();
  const [adminName, setAdminName] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileSidebar, setMobileSidebar] = useState(false);

  const [appointments, setAppointments] = useState([]);
  const [apptPage, setApptPage] = useState(1);
  const [apptTotal, setApptTotal] = useState(0);
  const [apptTotalPages, setApptTotalPages] = useState(1);

  const [timeSlots, setTimeSlots] = useState([]);
  const [slotTotal, setSlotTotal] = useState(0);

  const [leaves, setLeaves] = useState([]);
  const [leavePage, setLeavePage] = useState(1);
  const [leaveTotal, setLeaveTotal] = useState(0);
  const [leaveTotalPages, setLeaveTotalPages] = useState(1);

  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('appointments');

  const [docViewerAppt, setDocViewerAppt] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [docLoading, setDocLoading] = useState(false);
  const [docError, setDocError] = useState('');
  const [zoomLevel, setZoomLevel] = useState(1);

  const [showAddSlot, setShowAddSlot] = useState(false);
  const [newSlot, setNewSlot] = useState({ date: '', time: '' });
  const [slotDateWarning, setSlotDateWarning] = useState('');

  const [bulkForm, setBulkForm] = useState({ date: '', start_time: '', end_time: '', duration_minutes: '30', break_start: '', break_end: '' });
  const [bulkLoading, setBulkLoading] = useState(false);
  const [bulkResult, setBulkResult] = useState('');
  const [bulkDateWarning, setBulkDateWarning] = useState('');

  const [prescriptions, setPrescriptions] = useState([]);
  const [rxPage, setRxPage] = useState(1);
  const [rxTotal, setRxTotal] = useState(0);
  const [rxTotalPages, setRxTotalPages] = useState(1);
  const [rxSearch, setRxSearch] = useState('');
  const [rxSubmitting, setRxSubmitting] = useState(false);
  const [rxResult, setRxResult] = useState('');
  const [showDoctorSettings, setShowDoctorSettings] = useState(false);
  const [doctorInfo, setDoctorInfo] = useState(null);
  const [doctorInfoLoading, setDoctorInfoLoading] = useState(false);
  const [doctorInfoSaving, setDoctorInfoSaving] = useState(false);
  const [doctorInfoResult, setDoctorInfoResult] = useState('');
  const [docForm, setDocForm] = useState({
    doctor_name: '', degree: '', specialty: '', license: '',
    clinic_name: '', clinic_tagline: '', clinic_address: '', clinic_phone: '', clinic_email: '',
    signature_base64: '',
  });

  const [rxForm, setRxForm] = useState({
    appointment_id: '',
    patient_name: '',
    patient_age: '',
    patient_gender: '',
    chief_complaints: '',
    bp: '', pulse: '', weight: '',
    diagnosis: '',
    medicines: [{ name: '', dosage: '', frequency: '', duration: '' }],
    follow_up_advice: '',
  });

  const [leaveDate, setLeaveDate] = useState('');
  const [leaveReason, setLeaveReason] = useState('');
  const [leaveLoading, setLeaveLoading] = useState(false);

  const fetchAppointments = useCallback(async (p = 1) => {
    try {
      const res = await fetch(`/api/admin/appointments?page=${p}&limit=${ITEMS_PER_PAGE}`);
      const json = await res.json();
      setAppointments(json.data || []);
      setApptTotal(json.total || 0);
      setApptTotalPages(json.totalPages || 1);
      setApptPage(json.page || 1);
    } catch (err) {
      console.error('Error fetching appointments:', err);
    }
  }, []);

  const fetchSlots = useCallback(async () => {
    try {
      const res = await fetch(`/api/admin/slots?available=false&page=1&limit=100`);
      const json = await res.json();
      setTimeSlots(json.data || []);
      setSlotTotal(json.total || 0);
    } catch (err) {
      console.error('Error fetching slots:', err);
    }
  }, []);

  const fetchLeaves = useCallback(async (p = 1) => {
    try {
      const res = await fetch(`/api/admin/leaves?page=${p}&limit=${ITEMS_PER_PAGE}`);
      const json = await res.json();
      setLeaves(json.data || []);
      setLeaveTotal(json.total || 0);
      setLeaveTotalPages(json.totalPages || 1);
      setLeavePage(json.page || 1);
    } catch (err) {
      console.error('Error fetching leaves:', err);
    }
  }, []);

  const fetchPrescriptions = useCallback(async (p = 1, search = '') => {
    try {
      const params = new URLSearchParams({ page: p, limit: ITEMS_PER_PAGE });
      if (search) params.set('search', search);
      const res = await fetch(`/api/admin/prescriptions?${params}`);
      const json = await res.json();
      setPrescriptions(json.data || []);
      setRxTotal(json.total || 0);
      setRxTotalPages(json.totalPages || 1);
      setRxPage(json.page || 1);
    } catch (err) {
      console.error('Error fetching prescriptions:', err);
    }
  }, []);

  const fetchData = useCallback(async () => {
    setLoading(true);
    await Promise.all([fetchAppointments(1), fetchSlots(), fetchLeaves(1), fetchPrescriptions(1)]);
    setLoading(false);
  }, [fetchAppointments, fetchSlots, fetchLeaves, fetchPrescriptions]);

  useEffect(() => {
    const adminUsername = sessionStorage.getItem('adminUsername');
    if (!adminUsername) {
      router.push('/admin/login');
      return;
    }
    setAdminName(adminUsername);
    fetchData();
  }, [router, fetchData]);

  const handleAddSlot = async (e) => {
    e.preventDefault();
    if (!newSlot.date || !newSlot.time) return;
    if (isLeaveDate(newSlot.date)) {
      alert(`Cannot add slot on "${newSlot.date}" — it is a leave day.`);
      return;
    }
    try {
      const res = await fetch('/api/admin/slots', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newSlot),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Error adding slot');
      setNewSlot({ date: '', time: '' });
      setShowAddSlot(false);
      setSlotDateWarning('');
      fetchSlots();
    } catch (err) {
      console.error('Error adding slot:', err);
      alert(err.message);
    }
  };

  const handleDeleteSlot = async (slotId) => {
    if (!confirm('Delete this time slot?')) return;
    try {
      const res = await fetch(`/api/admin/slots?id=${slotId}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Error deleting slot');
      fetchSlots();
      fetchAppointments(apptPage);
    } catch (err) {
      console.error('Error deleting slot:', err);
    }
  };

  const handleDeleteAppointment = async (apptId) => {
    if (!confirm('Delete this appointment? This will free the time slot and remove the invoice.')) return;
    try {
      const res = await fetch(`/api/admin/appointments?id=${apptId}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Error deleting appointment');
      fetchAppointments(apptPage);
      fetchSlots();
    } catch (err) {
      console.error('Error deleting appointment:', err);
    }
  };

  const openDocViewer = async (apptId) => {
    setDocViewerAppt(apptId);
    setDocLoading(true);
    setDocError('');
    setZoomLevel(1);
    try {
      const res = await fetch(`/api/documents?appointment_id=${apptId}`);
      if (!res.ok) throw new Error('Failed to load documents');
      const data = await res.json();
      setDocuments(Array.isArray(data) ? data : []);
    } catch (err) {
      setDocError(err.message);
      setDocuments([]);
    } finally {
      setDocLoading(false);
    }
  };

  const closeDocViewer = () => {
    setDocViewerAppt(null);
    setDocuments([]);
    setZoomLevel(1);
  };

  const handleDeleteDocument = async (docId) => {
    if (!confirm('Delete this document?')) return;
    try {
      const res = await fetch(`/api/documents?id=${docId}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete document');
      if (docViewerAppt) openDocViewer(docViewerAppt);
    } catch (err) {
      console.error('Error deleting document:', err);
    }
  };

  const handleBulkGenerate = async (e) => {
    e.preventDefault();
    if (isLeaveDate(bulkForm.date)) {
      setBulkResult(`Cannot generate slots — "${bulkForm.date}" is a leave day. Remove the leave first.`);
      return;
    }
    setBulkLoading(true);
    setBulkResult('');
    try {
      const res = await fetch('/api/admin/slots/bulk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bulkForm),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Error generating slots');
      setBulkResult(`Success! ${data.count} new slots created.${data.skipped ? ` (${data.skipped} already existed, skipped)` : ''}`);
      await fetchSlots();
      setActiveTab('slots');
    } catch (err) {
      setBulkResult(`Error: ${err.message}`);
    } finally {
      setBulkLoading(false);
    }
  };

  const handleAddLeave = async (e) => {
    e.preventDefault();
    if (!leaveDate) return;
    setLeaveLoading(true);
    try {
      const res = await fetch('/api/admin/leaves', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ date: leaveDate, reason: leaveReason }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Error adding leave');
      setLeaveDate('');
      setLeaveReason('');
      fetchLeaves(1);
      fetchSlots();
    } catch (err) {
      console.error('Error adding leave:', err);
    } finally {
      setLeaveLoading(false);
    }
  };

  const handleDeleteLeave = async (leaveId) => {
    if (!confirm('Remove this leave day?')) return;
    try {
      const res = await fetch(`/api/admin/leaves?id=${leaveId}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Error deleting leave');
      fetchLeaves(leavePage);
      fetchSlots();
    } catch (err) {
      console.error('Error deleting leave:', err);
    }
  };

  const fetchDoctorInfo = useCallback(async () => {
    setDoctorInfoLoading(true);
    try {
      const res = await fetch('/api/admin/doctor-info');
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Failed to load');
      setDoctorInfo(data);
      setDocForm({
        doctor_name: data.doctor_name || '',
        degree: data.degree || '',
        specialty: data.specialty || '',
        license: data.license || '',
        clinic_name: data.clinic_name || '',
        clinic_tagline: data.clinic_tagline || '',
        clinic_address: data.clinic_address || '',
        clinic_phone: data.clinic_phone || '',
        clinic_email: data.clinic_email || '',
        signature_base64: data.signature_base64 || '',
      });
    } catch (err) {
      console.error('Error fetching doctor info:', err);
    } finally {
      setDoctorInfoLoading(false);
    }
  }, []);

  const handleDoctorInfoSave = async (e) => {
    e.preventDefault();
    setDoctorInfoSaving(true);
    setDoctorInfoResult('');
    try {
      const res = await fetch('/api/admin/doctor-info', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(docForm),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Failed to save');
      setDoctorInfo(data);
      setDoctorInfoResult('Doctor information saved successfully!');
      setShowDoctorSettings(false);
    } catch (err) {
      setDoctorInfoResult(`Error: ${err.message}`);
    } finally {
      setDoctorInfoSaving(false);
    }
  };

  const handleSignatureUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      alert('Please upload an image file.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const base64 = reader.result.split(',')[1];
      setDocForm((prev) => ({ ...prev, signature_base64: base64 }));
    };
    reader.readAsDataURL(file);
  };

  const handleRxFormChange = (e) => {
    const { name, value } = e.target;
    setRxForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleRxMedicineChange = (idx, field, value) => {
    setRxForm((prev) => {
      const meds = [...prev.medicines];
      meds[idx] = { ...meds[idx], [field]: value };
      return { ...prev, medicines: meds };
    });
  };

  const addRxMedicine = () => {
    setRxForm((prev) => ({
      ...prev,
      medicines: [...prev.medicines, { name: '', dosage: '', frequency: '', duration: '' }],
    }));
  };

  const removeRxMedicine = (idx) => {
    setRxForm((prev) => ({
      ...prev,
      medicines: prev.medicines.filter((_, i) => i !== idx),
    }));
  };

  const resetRxForm = () => {
    setRxForm({
      appointment_id: '',
      patient_name: '',
      patient_age: '',
      patient_gender: '',
      chief_complaints: '',
      bp: '', pulse: '', weight: '',
      diagnosis: '',
      medicines: [{ name: '', dosage: '', frequency: '', duration: '' }],
      follow_up_advice: '',
    });
  };

  const handleCreatePrescription = async (e) => {
    e.preventDefault();
    if (!rxForm.patient_name) {
      setRxResult('Patient name is required.');
      return;
    }
    setRxSubmitting(true);
    setRxResult('');
    try {
      const payload = {
        appointment_id: rxForm.appointment_id || null,
        patient_name: rxForm.patient_name,
        patient_age: rxForm.patient_age,
        patient_gender: rxForm.patient_gender,
        chief_complaints: rxForm.chief_complaints,
        vital_signs: { bp: rxForm.bp, pulse: rxForm.pulse, weight: rxForm.weight },
        diagnosis: rxForm.diagnosis,
        medicines: rxForm.medicines.filter((m) => m.name.trim()),
        follow_up_advice: rxForm.follow_up_advice,
      };

      const res = await fetch('/api/admin/prescriptions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Failed to create prescription');
      setRxResult(`Prescription created successfully for ${data.prescription.patient_name}!`);
      resetRxForm();
      fetchPrescriptions(1, rxSearch);
    } catch (err) {
      setRxResult(`Error: ${err.message}`);
    } finally {
      setRxSubmitting(false);
    }
  };

  const handleDeletePrescription = async (rxId) => {
    if (!confirm('Delete this prescription?')) return;
    try {
      const res = await fetch(`/api/admin/prescriptions?id=${rxId}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete prescription');
      fetchPrescriptions(rxPage, rxSearch);
    } catch (err) {
      console.error('Error deleting prescription:', err);
    }
  };

  const handleRxSearch = (e) => {
    e.preventDefault();
    fetchPrescriptions(1, rxSearch);
  };

  const handleUpdateStatus = async (apptId, newStatus) => {
    try {
      const res = await fetch('/api/admin/appointments', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: apptId, status: newStatus }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Error updating status');
      fetchAppointments(apptPage);
    } catch (err) {
      console.error('Error updating status:', err);
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem('adminId');
    sessionStorage.removeItem('adminUsername');
    router.push('/admin/login');
  };

  const getSlotStatus = (slot) => {
    if (slot.leave_blocked) return 'Leave Blocked';
    if (slot.locked) return 'Locked';
    return slot.is_available ? 'Available' : 'Booked';
  };

  const getSlotColor = (slot) => {
    if (slot.leave_blocked) return 'bg-red-100 text-red-800 line-through';
    if (slot.locked) return 'bg-orange-100 text-orange-700';
    return slot.is_available ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700';
  };

  const isLeaveDate = (date) => leaves.some(l => l.date === date);
  const getLeaveReason = (date) => {
    const leave = leaves.find(l => l.date === date);
    return leave ? leave.reason || 'Holiday / Leave' : '';
  };

  const handleSlotDateChange = (val) => {
    setNewSlot(prev => ({ ...prev, date: val }));
    if (val && isLeaveDate(val)) {
      setSlotDateWarning(`"${val}" is marked as a leave day: "${getLeaveReason(val)}". You cannot add slots on this date.`);
    } else {
      setSlotDateWarning('');
    }
  };

  const handleBulkDateChange = (val) => {
    setBulkForm(prev => ({ ...prev, date: val }));
    if (val && isLeaveDate(val)) {
      setBulkDateWarning(`"${val}" is marked as a leave day: "${getLeaveReason(val)}". Remove the leave first.`);
    } else {
      setBulkDateWarning('');
    }
  };

  const nextStatuses = {
    pending: ['confirmed', 'cancelled'],
    confirmed: ['completed', 'cancelled'],
    completed: [],
    cancelled: [],
  };

  const selectTab = (id) => {
    setActiveTab(id);
    setMobileSidebar(false);
    if (id === 'doctorinfo') {
      fetchDoctorInfo();
    }
  };

  // Group appointments by date
  const groupByDate = (list) => {
    const groups = {};
    list.forEach(a => {
      const d = a.appointment_date || 'Unknown';
      if (!groups[d]) groups[d] = [];
      groups[d].push(a);
    });
    return Object.entries(groups).sort((a, b) => b[0].localeCompare(a[0]));
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center px-4">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-red-600 mx-auto mb-4" />
          <p className="text-gray-500 text-sm font-medium">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {mobileSidebar && (
        <div className="fixed inset-0 bg-black/40 z-40 lg:hidden" onClick={() => setMobileSidebar(false)} />
      )}

      <aside className={`fixed lg:static inset-y-0 left-0 z-50 bg-white border-r border-gray-200 flex flex-col transition-all duration-300 ${
        sidebarOpen ? 'w-64' : 'w-0 lg:w-16'
      } ${mobileSidebar ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
        <div className={`h-16 flex items-center border-b border-gray-200 px-4 ${!sidebarOpen && 'lg:justify-center'}`}>
          {sidebarOpen ? (
            <div className="flex items-center justify-between w-full">
              <Link href="/" className="flex items-center gap-2">
                <Heart className="w-7 h-7 text-red-600 shrink-0" fill="currentColor" />
                <span className="font-bold text-base text-gray-900 truncate">PulseCardiology</span>
              </Link>
              <button onClick={() => setSidebarOpen(false)} className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition hidden lg:block">
                <PanelLeftClose className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button onClick={() => setSidebarOpen(true)} className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition hidden lg:block">
              <PanelLeft className="w-5 h-5" />
            </button>
          )}
          <button onClick={() => setMobileSidebar(false)} className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 transition lg:hidden ml-auto">
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
          {SIDEBAR_ITEMS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => selectTab(id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                activeTab === id
                  ? 'bg-red-50 text-red-700 shadow-sm border border-red-200'
                  : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
              } ${!sidebarOpen && 'lg:justify-center lg:px-2'}`}
              title={!sidebarOpen ? label : undefined}
            >
              <Icon className="w-5 h-5 shrink-0" />
              {sidebarOpen && <span className="truncate">{label}</span>}
              {sidebarOpen && activeTab === id && <ChevronRight className="w-4 h-4 ml-auto shrink-0" />}
            </button>
          ))}
        </nav>

        <div className={`border-t border-gray-200 p-4 ${!sidebarOpen && 'lg:p-2'}`}>
          <div className={`flex items-center gap-3 ${!sidebarOpen && 'lg:justify-center'}`}>
            <div className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center shrink-0">
              <User className="w-4 h-4 text-red-600" />
            </div>
            {sidebarOpen && (
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-gray-900 truncate">{adminName}</p>
                <p className="text-xs text-gray-500 truncate">Administrator</p>
              </div>
            )}
          </div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-gray-200 flex items-center px-4 lg:px-6 gap-3 sticky top-0 z-30">
          <button onClick={() => setMobileSidebar(true)} className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 transition lg:hidden">
            <Menu className="w-5 h-5" />
          </button>
          <div className="flex-1" />
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 text-sm text-gray-500">
              <Users className="w-4 h-4" />
              <span>Welcome, <strong className="text-gray-900">{adminName}</strong></span>
            </div>
            <button onClick={handleLogout} className="px-3 py-2 rounded-lg bg-red-600 text-white text-sm font-semibold hover:bg-red-700 transition flex items-center gap-2">
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-6 xl:p-8 overflow-auto">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-gray-900">
              {SIDEBAR_ITEMS.find(i => i.id === activeTab)?.label || 'Dashboard'}
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              {activeTab === 'appointments' && `Manage and track all patient appointments (${apptTotal} total)`}
              {activeTab === 'slots' && `View and manage time slots (${slotTotal} total)`}
              {activeTab === 'bulk' && 'Automatically generate multiple time slots at once'}
              {activeTab === 'leaves' && `Block specific days from bookings (${leaveTotal} total)`}
              {activeTab === 'prescriptions' && `Generate and manage digital prescriptions (${rxTotal} total)`}
              {activeTab === 'doctorinfo' && 'Manage your profile and clinic information for prescriptions'}
            </p>
          </div>

          {/* Appointments Tab */}
          {activeTab === 'appointments' && (
            <div className="space-y-4">
              {appointments.length === 0 ? (
                <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
                  <Calendar className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500 font-medium">No appointments yet</p>
                  <p className="text-gray-400 text-sm mt-1">Appointments will appear here once patients book.</p>
                </div>
              ) : (
                <>
                  {groupByDate(appointments).map(([date, items]) => (
                    <div key={date}>
                      <div className="flex items-center gap-3 mb-3 mt-6 first:mt-0">
                        <Calendar className="w-4 h-4 text-red-600" />
                        <h3 className="font-bold text-gray-900 text-base">{date}</h3>
                        <span className="text-xs font-medium text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">{items.length} appointment{items.length > 1 ? 's' : ''}</span>
                      </div>
                      <div className="space-y-3">
                        {items.map((apt) => (
                          <div key={apt.id} className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-sm transition">
                            <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-3 flex-wrap mb-2">
                                  <p className="font-bold text-gray-900 text-lg">{apt.patient_name}</p>
                                  <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full ${STATUS_STYLES[apt.status] || 'bg-gray-50 text-gray-600 border border-gray-200'}`}>
                                    <span className={`w-1.5 h-1.5 rounded-full ${
                                      apt.status === 'pending' ? 'bg-amber-500' :
                                      apt.status === 'confirmed' ? 'bg-blue-500' :
                                      apt.status === 'completed' ? 'bg-emerald-500' :
                                      apt.status === 'cancelled' ? 'bg-red-500' : 'bg-gray-500'
                                    }`} />
                                    {apt.status}
                                  </span>
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-1 text-sm text-gray-600">
                                  <p><span className="font-medium text-gray-900">Time:</span> {apt.appointment_time}</p>
                                  <p><span className="font-medium text-gray-900">Email:</span> {apt.patient_email}</p>
                                  <p><span className="font-medium text-gray-900">Phone:</span> {apt.patient_phone}</p>
                                  {apt.is_booking_for_other && apt.other_name && (
                                    <p className="sm:col-span-2 lg:col-span-3">
                                      <span className="font-medium text-gray-900">Booking for:</span> {apt.other_name}
                                      {apt.other_age ? ` (Age: ${apt.other_age})` : ''}
                                      {apt.other_details ? ` — ${apt.other_details}` : ''}
                                    </p>
                                  )}
                                </div>
                              </div>
                              <div className="flex items-center gap-2 flex-wrap shrink-0">
                                {nextStatuses[apt.status]?.map((ns) => (
                                  <button key={ns} onClick={() => handleUpdateStatus(apt.id, ns)}
                                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition flex items-center gap-1.5 ${
                                      ns === 'cancelled' ? 'bg-red-50 text-red-700 hover:bg-red-100 border border-red-200' :
                                      ns === 'confirmed' ? 'bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200' :
                                      'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200'
                                    }`}>
                                    {ns === 'confirmed' && <CheckCircle className="w-3.5 h-3.5" />}
                                    {ns === 'completed' && <CheckCircle className="w-3.5 h-3.5" />}
                                    {ns === 'cancelled' && <XCircle className="w-3.5 h-3.5" />}
                                    {ns.charAt(0).toUpperCase() + ns.slice(1)}
                                  </button>
                                ))}
                                <Link href={`/invoice/${apt.id}`}
                                  className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-gray-100 text-gray-700 hover:bg-gray-200 border border-gray-200 transition flex items-center gap-1.5">
                                  <Eye className="w-3.5 h-3.5" />
                                  Invoice
                                </Link>
                                <button onClick={() => openDocViewer(apt.id)}
                                  className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-purple-50 text-purple-700 hover:bg-purple-100 border border-purple-200 transition flex items-center gap-1.5">
                                  <FileText className="w-3.5 h-3.5" />
                                  Docs
                                </button>
                                <button onClick={() => handleDeleteAppointment(apt.id)}
                                  className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-red-50 text-red-600 hover:bg-red-100 border border-red-200 transition flex items-center gap-1.5">
                                  <Trash2 className="w-3.5 h-3.5" />
                                  Delete
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                  <Pagination page={apptPage} totalPages={apptTotalPages} onPageChange={(p) => { setApptPage(p); fetchAppointments(p); }} />
                </>
              )}
            </div>
          )}

          {/* Slots Tab */}
          {activeTab === 'slots' && (
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
              <div className="xl:col-span-1">
                <div className="bg-white rounded-xl border border-gray-200 p-5 sticky top-24">
                  <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <Plus className="w-4 h-4 text-red-600" />
                    {showAddSlot ? 'New Time Slot' : 'Quick Actions'}
                  </h3>
                  {!showAddSlot ? (
                    <button onClick={() => setShowAddSlot(true)} className="w-full py-2.5 rounded-lg bg-red-600 text-white font-semibold hover:bg-red-700 transition text-sm flex items-center justify-center gap-2">
                      <Plus className="w-4 h-4" />
                      Add Single Slot
                    </button>
                  ) : (
                    <form onSubmit={handleAddSlot} className="space-y-4">
                      <div>
                        <label className="block text-xs font-semibold text-gray-700 mb-1.5">Date</label>
                        <input type="date" value={newSlot.date} onChange={(e) => handleSlotDateChange(e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent text-sm"
                          min={new Date().toISOString().split('T')[0]} />
                        {slotDateWarning && <p className="mt-1 text-xs text-red-600 flex items-center gap-1"><Ban className="w-3 h-3 shrink-0" />{slotDateWarning}</p>}
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-700 mb-1.5">Time</label>
                        <input type="time" value={newSlot.time} onChange={(e) => setNewSlot({ ...newSlot, time: e.target.value })}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent text-sm" />
                      </div>
                      <div className="flex gap-2">
                        <button type="submit" disabled={!!slotDateWarning} className="flex-1 py-2 rounded-lg bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 transition disabled:opacity-50">Save</button>
                        <button type="button" onClick={() => { setShowAddSlot(false); setSlotDateWarning(''); }} className="flex-1 py-2 rounded-lg bg-gray-200 text-gray-700 text-sm font-semibold hover:bg-gray-300 transition">Cancel</button>
                      </div>
                    </form>
                  )}

                  <div className="mt-6 pt-5 border-t border-gray-100 space-y-2 text-sm">
                    <div className="flex justify-between text-gray-600"><span>Total slots</span><span className="font-semibold text-gray-900">{slotTotal}</span></div>
                    <div className="flex justify-between text-emerald-600"><span>Available</span><span className="font-semibold">{timeSlots.filter(s => s.is_available && !s.leave_blocked).length}</span></div>
                    <div className="flex justify-between text-red-600"><span>Booked</span><span className="font-semibold">{timeSlots.filter(s => !s.is_available).length}</span></div>
                    <div className="flex justify-between text-orange-600"><span>Leave Blocked</span><span className="font-semibold">{timeSlots.filter(s => s.leave_blocked).length}</span></div>
                  </div>
                </div>
              </div>

              <div className="xl:col-span-2">
                <div className="bg-white rounded-xl border border-gray-200 p-5">
                  <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <Clock className="w-4 h-4 text-red-600" />
                    All Slots
                    <span className="text-xs font-normal text-gray-400 ml-1">({slotTotal})</span>
                  </h3>

                  {timeSlots.some(s => s.leave_blocked) && (
                    <div className="mb-4 p-2.5 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700 flex items-center gap-2">
                      <Ban className="w-3.5 h-3.5 shrink-0" />
                      Slots marked <strong>Leave Blocked</strong> are on a blocked day and hidden from users.
                    </div>
                  )}

                  {timeSlots.length === 0 ? (
                    <div className="py-8 text-center"><Clock className="w-10 h-10 text-gray-300 mx-auto mb-3" /><p className="text-gray-500 text-sm">No slots created yet</p></div>
                  ) : (
                    <div className="space-y-6 max-h-[600px] overflow-y-auto pr-1">
                      {(() => {
                        const groups = {};
                        timeSlots.forEach(s => {
                          if (!groups[s.date]) groups[s.date] = [];
                          groups[s.date].push(s);
                        });
                        return Object.entries(groups).sort((a, b) => a[0].localeCompare(b[0])).map(([date, slots]) => (
                          <div key={date}>
                            <div className="flex items-center gap-2 mb-2 sticky top-0 bg-white pb-1">
                              <Calendar className="w-4 h-4 text-red-500" />
                              <span className="font-bold text-sm text-gray-800">{date}</span>
                              <span className="text-xs text-gray-400">({slots.length} slot{slots.length > 1 ? 's' : ''})</span>
                            </div>
                            <div className="space-y-1.5">
                              {slots.map((slot) => (
                                <div key={slot.id} className={`flex items-center justify-between gap-3 p-2.5 rounded-lg border transition ${
                                  slot.leave_blocked ? 'bg-red-50 border-red-200' :
                                  !slot.is_available ? 'bg-gray-50 border-gray-200' :
                                  'bg-white border-gray-200 hover:border-gray-300'
                                }`}>
                                  <div className="flex items-center gap-3 min-w-0">
                                    <div className={`w-2 h-2 rounded-full shrink-0 ${
                                      slot.leave_blocked ? 'bg-red-400' :
                                      !slot.is_available ? 'bg-gray-400' :
                                      slot.locked ? 'bg-orange-400' : 'bg-emerald-400'
                                    }`} />
                                    <div className="min-w-0 flex items-center gap-3">
                                      <span className="text-sm font-semibold text-gray-900 w-12">{slot.time}</span>
                                      <span className={`inline-block text-xs font-semibold px-2 py-0.5 rounded ${getSlotColor(slot)}`}>{getSlotStatus(slot)}</span>
                                      {slot.leave_blocked && slot.leave_reason && <span className="text-xs text-red-500">({slot.leave_reason})</span>}
                                    </div>
                                  </div>
                                  <button onClick={() => handleDeleteSlot(slot.id)}
                                    className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition shrink-0">
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </div>
                              ))}
                            </div>
                          </div>
                        ));
                      })()}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Bulk Generator Tab */}
          {activeTab === 'bulk' && (
            <div className="max-w-2xl">
              <div className="bg-white rounded-xl border border-gray-200 p-6">
                <p className="text-sm text-gray-600 mb-6">Specify a date, time range, and slot duration to automatically generate multiple slots.</p>
                <form onSubmit={handleBulkGenerate} className="space-y-5">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">Date</label>
                    <input type="date" value={bulkForm.date} onChange={(e) => handleBulkDateChange(e.target.value)}
                      className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent text-sm"
                      required min={new Date().toISOString().split('T')[0]} />
                    {bulkDateWarning && <p className="mt-1 text-xs text-red-600 flex items-center gap-1"><Ban className="w-3 h-3 shrink-0" />{bulkDateWarning}</p>}
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1.5">Start Time</label>
                      <input type="time" value={bulkForm.start_time} onChange={(e) => setBulkForm({ ...bulkForm, start_time: e.target.value })}
                        className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent text-sm" required />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1.5">End Time</label>
                      <input type="time" value={bulkForm.end_time} onChange={(e) => setBulkForm({ ...bulkForm, end_time: e.target.value })}
                        className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent text-sm" required />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">Slot Duration (minutes)</label>
                    <input type="number" value={bulkForm.duration_minutes} onChange={(e) => setBulkForm({ ...bulkForm, duration_minutes: e.target.value })}
                      className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent text-sm" min="5" max="240" required />
                  </div>
                  {/* Break (optional) */}
                  <div className="border-t border-gray-100 pt-4">
                    <p className="text-xs font-semibold text-gray-500 mb-3 uppercase tracking-wide">Break Time (optional)</p>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1.5">Break Start</label>
                        <input type="time" value={bulkForm.break_start} onChange={(e) => setBulkForm({ ...bulkForm, break_start: e.target.value })}
                          className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent text-sm" />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1.5">Break End</label>
                        <input type="time" value={bulkForm.break_end} onChange={(e) => setBulkForm({ ...bulkForm, break_end: e.target.value })}
                          className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent text-sm" />
                      </div>
                    </div>
                  </div>
                  <button type="submit" disabled={bulkLoading || !!bulkDateWarning}
                    className="w-full py-2.5 rounded-lg bg-red-600 text-white font-semibold hover:bg-red-700 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-sm">
                    {bulkLoading ? <><Loader2 className="w-4 h-4 animate-spin" /> Generating...</> : 'Generate Slots'}
                  </button>
                  {bulkResult && (
                    <div className={`p-3 rounded-lg text-sm font-semibold ${
                      bulkResult.startsWith('Success') ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-red-50 text-red-700 border border-red-200'
                    }`}>{bulkResult}</div>
                  )}
                </form>
              </div>
            </div>
          )}

          {/* Prescriptions Tab */}
          {activeTab === 'prescriptions' && (
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
              {/* Left: Form */}
              <div className="xl:col-span-1">
                <div className="bg-white rounded-xl border border-gray-200 p-5 sticky top-24">
                  <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <Stethoscope className="w-4 h-4 text-red-600" />
                    New Prescription
                  </h3>
                  <form onSubmit={handleCreatePrescription} className="space-y-4 text-sm">
                    <div className="grid grid-cols-3 gap-3">
                      <div className="col-span-2">
                        <label className="block text-xs font-semibold text-gray-700 mb-1">Patient Name *</label>
                        <input type="text" name="patient_name" value={rxForm.patient_name} onChange={handleRxFormChange} required
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent text-sm" />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-700 mb-1">Age</label>
                        <input type="text" name="patient_age" value={rxForm.patient_age} onChange={handleRxFormChange}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent text-sm" />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1">Gender</label>
                      <div className="flex gap-3">
                        <label className="flex items-center gap-2 px-3 py-2 border border-gray-300 rounded-lg cursor-pointer hover:border-red-400 transition has-[:checked]:border-red-600 has-[:checked]:bg-red-50">
                          <input type="radio" name="patient_gender" value="male" checked={rxForm.patient_gender === 'male'} onChange={handleRxFormChange}
                            className="w-4 h-4 text-red-600 focus:ring-red-500" />
                          <span className="text-sm text-gray-700">Male</span>
                        </label>
                        <label className="flex items-center gap-2 px-3 py-2 border border-gray-300 rounded-lg cursor-pointer hover:border-red-400 transition has-[:checked]:border-red-600 has-[:checked]:bg-red-50">
                          <input type="radio" name="patient_gender" value="female" checked={rxForm.patient_gender === 'female'} onChange={handleRxFormChange}
                            className="w-4 h-4 text-red-600 focus:ring-red-500" />
                          <span className="text-sm text-gray-700">Female</span>
                        </label>
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1">Booking ID (optional)</label>
                      <input type="text" name="appointment_id" value={rxForm.appointment_id} onChange={handleRxFormChange} placeholder="Link to an appointment"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent text-sm" />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1">Chief Complaints</label>
                      <textarea name="chief_complaints" value={rxForm.chief_complaints} onChange={handleRxFormChange} rows="2"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent text-sm" />
                    </div>

                    {/* Vital Signs */}
                    <div>
                      <p className="text-xs font-semibold text-gray-700 mb-2">Vital Signs</p>
                      <div className="grid grid-cols-3 gap-3">
                        <div>
                          <label className="block text-xs text-gray-500 mb-0.5">BP (mmHg)</label>
                          <input type="text" name="bp" value={rxForm.bp} onChange={handleRxFormChange} placeholder="120/80"
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent text-sm" />
                        </div>
                        <div>
                          <label className="block text-xs text-gray-500 mb-0.5">Pulse (bpm)</label>
                          <input type="text" name="pulse" value={rxForm.pulse} onChange={handleRxFormChange} placeholder="72"
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent text-sm" />
                        </div>
                        <div>
                          <label className="block text-xs text-gray-500 mb-0.5">Weight (kg)</label>
                          <input type="text" name="weight" value={rxForm.weight} onChange={handleRxFormChange} placeholder="70"
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent text-sm" />
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1">Diagnosis</label>
                      <textarea name="diagnosis" value={rxForm.diagnosis} onChange={handleRxFormChange} rows="2"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent text-sm" />
                    </div>

                    {/* Medicines */}
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <p className="text-xs font-semibold text-gray-700">Medicines</p>
                        <button type="button" onClick={addRxMedicine}
                          className="text-xs font-semibold text-red-600 hover:text-red-700 flex items-center gap-1">
                          <Plus className="w-3 h-3" /> Add Medicine
                        </button>
                      </div>
                      <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                        {rxForm.medicines.map((med, idx) => (
                          <div key={idx} className="p-2 bg-gray-50 rounded-lg border border-gray-200">
                            <div className="grid grid-cols-4 gap-2 mb-2">
                              <div className="col-span-4 sm:col-span-1">
                                <input type="text" placeholder="Medicine name" value={med.name}
                                  onChange={(e) => handleRxMedicineChange(idx, 'name', e.target.value)}
                                  className="w-full px-2 py-1.5 border border-gray-300 rounded text-xs focus:outline-none focus:ring-2 focus:ring-red-500" />
                              </div>
                              <div>
                                <input type="text" placeholder="Dosage" value={med.dosage}
                                  onChange={(e) => handleRxMedicineChange(idx, 'dosage', e.target.value)}
                                  className="w-full px-2 py-1.5 border border-gray-300 rounded text-xs focus:outline-none focus:ring-2 focus:ring-red-500" />
                              </div>
                              <div>
                                <input type="text" placeholder="Frequency" value={med.frequency}
                                  onChange={(e) => handleRxMedicineChange(idx, 'frequency', e.target.value)}
                                  className="w-full px-2 py-1.5 border border-gray-300 rounded text-xs focus:outline-none focus:ring-2 focus:ring-red-500" />
                              </div>
                              <div className="flex gap-1">
                                <input type="text" placeholder="Duration" value={med.duration}
                                  onChange={(e) => handleRxMedicineChange(idx, 'duration', e.target.value)}
                                  className="w-full px-2 py-1.5 border border-gray-300 rounded text-xs focus:outline-none focus:ring-2 focus:ring-red-500" />
                                {rxForm.medicines.length > 1 && (
                                  <button type="button" onClick={() => removeRxMedicine(idx)}
                                    className="p-1.5 text-red-400 hover:text-red-600 shrink-0">
                                    <X className="w-3 h-3" />
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1">Follow-up Advice</label>
                      <textarea name="follow_up_advice" value={rxForm.follow_up_advice} onChange={handleRxFormChange} rows="2"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent text-sm" />
                    </div>

                    <button type="submit" disabled={rxSubmitting}
                      className="w-full py-2.5 rounded-lg bg-red-600 text-white font-semibold hover:bg-red-700 transition disabled:opacity-50 flex items-center justify-center gap-2 text-sm">
                      {rxSubmitting ? <><Loader2 className="w-4 h-4 animate-spin" /> Generating...</> : 'Generate Prescription'}
                    </button>

                    {rxResult && (
                      <div className={`p-3 rounded-lg text-sm font-semibold ${
                        rxResult.startsWith('Error') ? 'bg-red-50 text-red-700 border border-red-200' : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      }`}>{rxResult}</div>
                    )}
                  </form>
                </div>
              </div>

              {/* Right: History */}
              <div className="xl:col-span-1">
                <div className="bg-white rounded-xl border border-gray-200 p-5">
                  <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <FileText className="w-4 h-4 text-red-600" />
                    Prescription History
                    <span className="text-xs font-normal text-gray-400 ml-1">({rxTotal})</span>
                  </h3>

                  {/* Search */}
                  <form onSubmit={handleRxSearch} className="mb-4">
                    <div className="flex gap-2">
                      <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input type="text" value={rxSearch} onChange={(e) => setRxSearch(e.target.value)}
                          placeholder="Search by patient name or booking ID..."
                          className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent text-sm" />
                      </div>
                      <button type="submit"
                        className="px-4 py-2 rounded-lg bg-gray-100 text-gray-700 font-semibold hover:bg-gray-200 transition text-sm">Search</button>
                    </div>
                  </form>

                  {prescriptions.length === 0 ? (
                    <div className="py-8 text-center">
                      <Stethoscope className="w-10 h-10 text-gray-300 mx-auto mb-3" />
                      <p className="text-gray-500 text-sm font-medium">No prescriptions yet</p>
                      <p className="text-gray-400 text-xs mt-1">Generated prescriptions will appear here.</p>
                    </div>
                  ) : (
                    <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1">
                      {prescriptions.map((rx) => (
                        <div key={rx.id} className="bg-gray-50 rounded-lg border border-gray-200 p-4 hover:shadow-sm transition">
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0 flex-1">
                              <p className="font-semibold text-gray-900 text-sm">{rx.patient_name}</p>
                              <p className="text-xs text-gray-500 mt-0.5">
                                {rx.created_at ? new Date(rx.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—'}
                                {rx.patient_age ? `  |  Age: ${rx.patient_age}` : ''}
                                {rx.patient_gender ? `  |  ${rx.patient_gender === 'male' ? 'Male' : 'Female'}` : ''}
                              </p>
                              {rx.diagnosis && (
                                <p className="text-xs text-gray-600 mt-1.5 line-clamp-2"><span className="font-medium">Diagnosis:</span> {rx.diagnosis}</p>
                              )}
                              {rx.medicines?.length > 0 && (
                                <p className="text-xs text-gray-500 mt-1">{rx.medicines.length} medicine{rx.medicines.length > 1 ? 's' : ''} prescribed</p>
                              )}
                            </div>
                            <div className="flex items-center gap-1 shrink-0">
                              {rx.has_pdf && (
                                <>
                                  <a href={`/api/admin/prescriptions/${rx.id}`} target="_blank" rel="noopener noreferrer" download
                                    className="p-1.5 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition" title="Download PDF">
                                    <Download className="w-4 h-4" />
                                  </a>
                                  <Link href={`/prescription/${rx.id}`}
                                    className="p-1.5 rounded-lg text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 transition" title="View & Print">
                                    <Printer className="w-4 h-4" />
                                  </Link>
                                </>
                              )}
                              <button onClick={() => handleDeletePrescription(rx.id)}
                                className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition" title="Delete">
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  <Pagination page={rxPage} totalPages={rxTotalPages} onPageChange={(p) => fetchPrescriptions(p, rxSearch)} />
                </div>
              </div>
            </div>
          )}

          {/* Doctor Info Tab */}
          {activeTab === 'doctorinfo' && (
            <div className="max-w-3xl">
              <div className="bg-white rounded-xl border border-gray-200 p-6">
                {doctorInfoLoading ? (
                  <div className="flex items-center justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-red-600" /></div>
                ) : (
                  <form onSubmit={handleDoctorInfoSave} className="space-y-5 text-sm">
                    <p className="text-sm text-gray-600">Configure your profile and clinic details. This information will appear on all generated prescriptions automatically.</p>

                    <div className="border-b pb-4">
                      <h4 className="font-semibold text-gray-900 mb-4 text-base">Personal Information</h4>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-semibold text-gray-700 mb-1">Doctor Name *</label>
                          <input type="text" value={docForm.doctor_name} onChange={(e) => setDocForm(p => ({ ...p, doctor_name: e.target.value }))} required
                            className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent text-sm" />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-gray-700 mb-1">Degree(s)</label>
                          <input type="text" value={docForm.degree} onChange={(e) => setDocForm(p => ({ ...p, degree: e.target.value }))} placeholder="MD, FACC"
                            className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent text-sm" />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-gray-700 mb-1">Specialty</label>
                          <input type="text" value={docForm.specialty} onChange={(e) => setDocForm(p => ({ ...p, specialty: e.target.value }))} placeholder="Cardiology"
                            className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent text-sm" />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-gray-700 mb-1">License Number</label>
                          <input type="text" value={docForm.license} onChange={(e) => setDocForm(p => ({ ...p, license: e.target.value }))} placeholder="LIC-12345-CARDIO"
                            className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent text-sm" />
                        </div>
                      </div>
                    </div>

                    <div className="border-b pb-4">
                      <h4 className="font-semibold text-gray-900 mb-4 text-base">Clinic Information</h4>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-semibold text-gray-700 mb-1">Clinic Name</label>
                          <input type="text" value={docForm.clinic_name} onChange={(e) => setDocForm(p => ({ ...p, clinic_name: e.target.value }))}
                            className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent text-sm" />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-gray-700 mb-1">Tagline</label>
                          <input type="text" value={docForm.clinic_tagline} onChange={(e) => setDocForm(p => ({ ...p, clinic_tagline: e.target.value }))}
                            className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent text-sm" />
                        </div>
                        <div className="col-span-2">
                          <label className="block text-xs font-semibold text-gray-700 mb-1">Address</label>
                          <input type="text" value={docForm.clinic_address} onChange={(e) => setDocForm(p => ({ ...p, clinic_address: e.target.value }))}
                            className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent text-sm" />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-gray-700 mb-1">Phone</label>
                          <input type="text" value={docForm.clinic_phone} onChange={(e) => setDocForm(p => ({ ...p, clinic_phone: e.target.value }))}
                            className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent text-sm" />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-gray-700 mb-1">Email</label>
                          <input type="email" value={docForm.clinic_email} onChange={(e) => setDocForm(p => ({ ...p, clinic_email: e.target.value }))}
                            className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent text-sm" />
                        </div>
                      </div>
                    </div>

                    <div className="border-b pb-4">
                      <h4 className="font-semibold text-gray-900 mb-4 text-base">Signature</h4>
                      <p className="text-xs text-gray-500 mb-2">Upload a signature image to appear on prescriptions instead of the printed name.</p>
                      <label className="flex items-center gap-2 px-4 py-3 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-red-400 transition text-sm font-medium text-gray-600">
                        <Upload className="w-4 h-4" />
                        {docForm.signature_base64 ? 'Change Signature Image' : 'Upload Signature Image'}
                        <input type="file" accept="image/*" onChange={handleSignatureUpload} className="hidden" />
                      </label>
                      {docForm.signature_base64 && (
                        <div className="mt-3 flex items-center gap-3">
                          <img src={`data:image/png;base64,${docForm.signature_base64}`} alt="Signature preview" className="h-14 border rounded bg-white p-1" />
                          <button type="button" onClick={() => setDocForm(p => ({ ...p, signature_base64: '' }))}
                            className="text-xs text-red-600 hover:text-red-700 font-semibold">Remove</button>
                        </div>
                      )}
                    </div>

                    {doctorInfoResult && (
                      <div className={`p-3 rounded-lg text-sm font-semibold ${
                        doctorInfoResult.startsWith('Error') ? 'bg-red-50 text-red-700 border border-red-200' : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      }`}>{doctorInfoResult}</div>
                    )}

                    <button type="submit" disabled={doctorInfoSaving}
                      className="w-full py-2.5 rounded-lg bg-red-600 text-white font-semibold hover:bg-red-700 transition disabled:opacity-50 flex items-center justify-center gap-2 text-sm">
                      {doctorInfoSaving ? <><Loader2 className="w-4 h-4 animate-spin" /> Saving...</> : 'Save Doctor Information'}
                    </button>
                  </form>
                )}
              </div>
            </div>
          )}

          {/* Leave Management Tab */}
          {activeTab === 'leaves' && (
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
              <div className="xl:col-span-1">
                <div className="bg-white rounded-xl border border-gray-200 p-5 sticky top-24">
                  <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2"><Ban className="w-4 h-4 text-red-600" />Block a Day</h3>
                  <form onSubmit={handleAddLeave} className="space-y-4">
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1.5">Date</label>
                      <input type="date" value={leaveDate} onChange={(e) => setLeaveDate(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent text-sm"
                        required min={new Date().toISOString().split('T')[0]} />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1.5">Reason (optional)</label>
                      <input type="text" value={leaveReason} placeholder="e.g. Public Holiday" onChange={(e) => setLeaveReason(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent text-sm" />
                    </div>
                    <button type="submit" disabled={leaveLoading}
                      className="w-full py-2.5 rounded-lg bg-red-600 text-white font-semibold hover:bg-red-700 transition disabled:opacity-50 text-sm flex items-center justify-center gap-2">
                      {leaveLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Ban className="w-4 h-4" />}
                      Block This Day
                    </button>
                  </form>
                </div>
              </div>

              <div className="xl:col-span-2">
                <div className="bg-white rounded-xl border border-gray-200 p-5">
                  <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-red-600" />
                    Blocked Days
                    <span className="text-xs font-normal text-gray-400 ml-1">({leaveTotal})</span>
                  </h3>
                  {leaves.length === 0 ? (
                    <div className="py-8 text-center"><Ban className="w-10 h-10 text-gray-300 mx-auto mb-3" /><p className="text-gray-500 text-sm">No blocked days</p></div>
                  ) : (
                    <div className="space-y-2">
                      {leaves.map((leave) => (
                        <div key={leave.id} className="flex items-center justify-between gap-3 p-3.5 bg-red-50 rounded-lg border border-red-200">
                          <div className="flex items-center gap-3">
                            <div className="w-2 h-2 rounded-full bg-red-400 shrink-0" />
                            <div>
                              <p className="text-sm font-semibold text-gray-900">{leave.date}</p>
                              <p className="text-xs text-red-600">{leave.reason || 'Holiday / Leave'}</p>
                            </div>
                          </div>
                          <button onClick={() => handleDeleteLeave(leave.id)} className="p-1.5 rounded-lg text-red-400 hover:text-red-700 hover:bg-red-100 transition">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                  <Pagination page={leavePage} totalPages={leaveTotalPages} onPageChange={(p) => fetchLeaves(p)} />
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Doctor Settings Modal */}
      {showDoctorSettings && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={() => setShowDoctorSettings(false)}>
          <div className="bg-white rounded-xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between p-4 border-b border-gray-200 shrink-0">
              <h3 className="font-bold text-gray-900 flex items-center gap-2">
                <Settings className="w-5 h-5 text-red-600" />
                Doctor Information
              </h3>
              <button onClick={() => setShowDoctorSettings(false)}
                className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-auto p-4">
              {doctorInfoLoading ? (
                <div className="flex items-center justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-red-600" /></div>
              ) : (
                <form onSubmit={handleDoctorInfoSave} className="space-y-4 text-sm">
                  <p className="text-xs text-gray-500 mb-2">This information will appear on all generated prescriptions.</p>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1">Doctor Name *</label>
                      <input type="text" value={docForm.doctor_name} onChange={(e) => setDocForm(p => ({ ...p, doctor_name: e.target.value }))} required
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent text-sm" />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1">Degree(s)</label>
                      <input type="text" value={docForm.degree} onChange={(e) => setDocForm(p => ({ ...p, degree: e.target.value }))} placeholder="MD, FACC"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent text-sm" />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1">Specialty</label>
                      <input type="text" value={docForm.specialty} onChange={(e) => setDocForm(p => ({ ...p, specialty: e.target.value }))} placeholder="Cardiology"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent text-sm" />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1">License Number</label>
                      <input type="text" value={docForm.license} onChange={(e) => setDocForm(p => ({ ...p, license: e.target.value }))} placeholder="LIC-12345-CARDIO"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent text-sm" />
                    </div>
                  </div>

                  <div className="border-t pt-4">
                    <p className="text-xs font-semibold text-gray-700 mb-3">Clinic Information</p>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-gray-700 mb-1">Clinic Name</label>
                        <input type="text" value={docForm.clinic_name} onChange={(e) => setDocForm(p => ({ ...p, clinic_name: e.target.value }))}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent text-sm" />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-700 mb-1">Tagline</label>
                        <input type="text" value={docForm.clinic_tagline} onChange={(e) => setDocForm(p => ({ ...p, clinic_tagline: e.target.value }))}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent text-sm" />
                      </div>
                      <div className="col-span-2">
                        <label className="block text-xs font-semibold text-gray-700 mb-1">Address</label>
                        <input type="text" value={docForm.clinic_address} onChange={(e) => setDocForm(p => ({ ...p, clinic_address: e.target.value }))}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent text-sm" />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-700 mb-1">Phone</label>
                        <input type="text" value={docForm.clinic_phone} onChange={(e) => setDocForm(p => ({ ...p, clinic_phone: e.target.value }))}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent text-sm" />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-700 mb-1">Email</label>
                        <input type="email" value={docForm.clinic_email} onChange={(e) => setDocForm(p => ({ ...p, clinic_email: e.target.value }))}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent text-sm" />
                      </div>
                    </div>
                  </div>

                  <div className="border-t pt-4">
                    <p className="text-xs font-semibold text-gray-700 mb-2">Signature Image (optional)</p>
                    <p className="text-xs text-gray-500 mb-2">Upload a signature image to appear on prescriptions instead of the text name.</p>
                    <label className="flex items-center gap-2 px-4 py-3 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-red-400 transition text-sm font-medium text-gray-600">
                      <Upload className="w-4 h-4" />
                      {docForm.signature_base64 ? 'Change Signature Image' : 'Upload Signature Image'}
                      <input type="file" accept="image/*" onChange={handleSignatureUpload} className="hidden" />
                    </label>
                    {docForm.signature_base64 && (
                      <div className="mt-3 flex items-center gap-3">
                        <img src={`data:image/png;base64,${docForm.signature_base64}`} alt="Signature preview" className="h-12 border rounded bg-white" />
                        <button type="button" onClick={() => setDocForm(p => ({ ...p, signature_base64: '' }))}
                          className="text-xs text-red-600 hover:text-red-700 font-semibold">Remove</button>
                      </div>
                    )}
                  </div>

                  {doctorInfoResult && (
                    <div className={`p-3 rounded-lg text-sm font-semibold ${
                      doctorInfoResult.startsWith('Error') ? 'bg-red-50 text-red-700 border border-red-200' : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    }`}>{doctorInfoResult}</div>
                  )}

                  <div className="flex gap-3 pt-2">
                    <button type="submit" disabled={doctorInfoSaving}
                      className="flex-1 py-2.5 rounded-lg bg-red-600 text-white font-semibold hover:bg-red-700 transition disabled:opacity-50 flex items-center justify-center gap-2 text-sm">
                      {doctorInfoSaving ? <><Loader2 className="w-4 h-4 animate-spin" /> Saving...</> : 'Save Doctor Info'}
                    </button>
                    <button type="button" onClick={() => setShowDoctorSettings(false)}
                      className="flex-1 py-2.5 rounded-lg bg-gray-200 text-gray-700 font-semibold hover:bg-gray-300 transition text-sm">Cancel</button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Document Viewer Modal */}
      {docViewerAppt && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={closeDocViewer}>
          <div className="bg-white rounded-xl w-full max-w-3xl max-h-[90vh] flex flex-col shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between p-4 border-b border-gray-200 shrink-0">
              <h3 className="font-bold text-gray-900 flex items-center gap-2">
                <FileText className="w-5 h-5 text-purple-600" />
                Documents ({documents.length})
              </h3>
              <div className="flex items-center gap-2">
                {documents.length > 0 && (
                  <>
                    <button onClick={() => setZoomLevel((z) => Math.max(0.5, z - 0.25))}
                      className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-100 transition" title="Zoom out">
                      <ZoomOut className="w-4 h-4" />
                    </button>
                    <span className="text-xs text-gray-500 font-medium">{Math.round(zoomLevel * 100)}%</span>
                    <button onClick={() => setZoomLevel((z) => Math.min(3, z + 0.25))}
                      className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-100 transition" title="Zoom in">
                      <ZoomIn className="w-4 h-4" />
                    </button>
                  </>
                )}
                <button onClick={closeDocViewer}
                  className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition">
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-auto p-4">
              {docLoading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="w-6 h-6 animate-spin text-purple-600" />
                </div>
              ) : docError ? (
                <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">{docError}</div>
              ) : documents.length === 0 ? (
                <div className="py-12 text-center">
                  <FileText className="w-10 h-10 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-500 text-sm font-medium">No documents uploaded</p>
                  <p className="text-gray-400 text-xs mt-1">Documents uploaded during booking will appear here.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {documents.map((doc) => (
                    <div key={doc.id} className="bg-gray-50 rounded-lg border border-gray-200 overflow-hidden">
                      <div className="flex items-center justify-between p-3 bg-white border-b border-gray-100">
                        <div className="flex items-center gap-2 min-w-0">
                          <FileText className="w-4 h-4 text-gray-400 shrink-0" />
                          <span className="text-sm font-medium text-gray-900 truncate">{doc.file_name}</span>
                          <span className="text-xs text-gray-400 shrink-0">({(doc.file_size / 1024 / 1024).toFixed(2)} MB)</span>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <a href={`/api/documents/${doc.id}`} target="_blank" rel="noopener noreferrer"
                            className="p-1.5 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition" title="Download / Open">
                            <Download className="w-4 h-4" />
                          </a>
                          <button onClick={() => handleDeleteDocument(doc.id)}
                            className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition" title="Delete">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                      <div className="p-3 flex justify-center overflow-auto" style={{ maxHeight: '400px' }}>
                        {doc.file_type?.startsWith('image/') ? (
                          <img
                            src={`/api/documents/${doc.id}`}
                            alt={doc.file_name}
                            style={{ transform: `scale(${zoomLevel})`, transformOrigin: 'top center', maxWidth: '100%' }}
                            className="transition-transform duration-200"
                          />
                        ) : (
                          <iframe
                            src={`/api/documents/${doc.id}`}
                            className="w-full border-0"
                            title={doc.file_name}
                            style={{ height: '400px', transform: `scale(${zoomLevel})`, transformOrigin: 'top center' }}
                          />
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="p-3 border-t border-gray-200 text-center text-xs text-gray-400 shrink-0">
              Documents are stored securely and available for review.
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
