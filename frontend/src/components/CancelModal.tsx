import React, { useState } from 'react';
import { X, Phone, AlertTriangle, ShieldCheck } from 'lucide-react';
import { Appointment } from '../types';

interface CancelModalProps {
  appointment: Appointment | null;
  onClose: () => void;
  onConfirmCancel: (appointmentId: string, phone: string, reason: string) => Promise<void>;
}

export const CancelModal: React.FC<CancelModalProps> = ({
  appointment,
  onClose,
  onConfirmCancel
}) => {
  if (!appointment) return null;

  const [phoneInput, setPhoneInput] = useState('');
  const [reasonInput, setReasonInput] = useState('Schedule conflict');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phoneInput.trim()) {
      setErrorMsg('Please enter the patient phone number to confirm cancellation.');
      return;
    }
    setLoading(true);
    setErrorMsg(null);
    try {
      await onConfirmCancel(appointment.id, phoneInput.trim(), reasonInput.trim());
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || 'Verification failed. Phone number does not match booking record.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 font-sans select-none">
      <div className="bg-white rounded-2xl max-w-md w-full border border-slate-200 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-500" />
            <h3 className="font-bold text-sm text-slate-900">
              Cancel Appointment
            </h3>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-lg bg-slate-200/80 hover:bg-slate-300 text-slate-600 flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Appointment Details */}
        <div className="p-6 space-y-4">
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-slate-500 font-medium">Booking ID:</span>
              <span className="font-mono font-bold text-slate-900">{appointment.id}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-500 font-medium">Physician:</span>
              <span className="font-semibold text-slate-800">{appointment.doctor_name || appointment.doctor_id}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-500 font-medium">Date & Time:</span>
              <span className="font-semibold text-slate-800">{appointment.appointment_date} at {appointment.appointment_time}</span>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Verify Registered Patient Phone
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  placeholder="+1-555-..."
                  value={phoneInput}
                  onChange={(e) => setPhoneInput(e.target.value)}
                  className="w-full h-10 pl-9 pr-3 text-xs sm:text-sm rounded-xl border border-slate-200 focus:outline-none focus:border-rose-500 font-mono"
                  required
                />
              </div>
              <p className="text-[11px] text-slate-500 mt-1 flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                <span>Security rule: Must match the spoken/booked phone number.</span>
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Cancellation Reason
              </label>
              <input
                type="text"
                value={reasonInput}
                onChange={(e) => setReasonInput(e.target.value)}
                className="w-full h-10 px-3 text-xs sm:text-sm rounded-xl border border-slate-200 focus:outline-none focus:border-slate-400"
              />
            </div>

            {errorMsg && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
                {errorMsg}
              </div>
            )}

            <div className="pt-2 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="h-9 px-4 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
              >
                Keep Appointment
              </button>
              <button
                type="submit"
                disabled={loading}
                className="h-9 px-4 rounded-xl text-xs font-semibold bg-rose-600 hover:bg-rose-700 text-white transition-colors shadow-sm disabled:opacity-50"
              >
                {loading ? 'Cancelling...' : 'Confirm Cancellation'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
