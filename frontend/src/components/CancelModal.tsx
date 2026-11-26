import React, { useState } from 'react';
import { X, AlertCircle, Phone, Calendar, Clock, User } from 'lucide-react';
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
  const [reasonInput, setReasonInput] = useState('Patient schedule conflict');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phoneInput.trim()) {
      setErrorMsg('Please enter the caller phone number for verification.');
      return;
    }
    setLoading(true);
    setErrorMsg(null);
    try {
      await onConfirmCancel(appointment.id, phoneInput.trim(), reasonInput.trim());
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || 'Cancellation failed. Please check the phone number.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl max-w-md w-full border border-slate-200 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2 text-rose-700">
            <AlertCircle className="w-5 h-5 text-rose-600" />
            <h3 className="font-bold text-base text-slate-900">Cancel Appointment</h3>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-slate-200/80 hover:bg-slate-300 text-slate-600 flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Appointment Details Summary */}
        <div className="p-6 space-y-4">
          <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-4 text-xs space-y-2">
            <div className="flex justify-between items-center pb-2 border-b border-slate-200">
              <span className="font-semibold text-slate-500">Appointment ID</span>
              <span className="font-mono font-bold text-slate-900">{appointment.id}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-600">Doctor</span>
              <span className="font-semibold text-slate-900">{appointment.doctor_name || appointment.doctor_id}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-600">Specialty</span>
              <span className="font-medium text-slate-800">{appointment.doctor_specialty || 'General'}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-600">Date & Time</span>
              <span className="font-semibold text-slate-900">{appointment.appointment_date} at {appointment.appointment_time}</span>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Confirm Caller Phone Number <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="e.g. +1-555-234-5678"
                  value={phoneInput}
                  onChange={(e) => setPhoneInput(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-500 font-mono"
                  required
                />
              </div>
              <p className="text-[11px] text-slate-400 mt-1">Must match the phone number registered for this booking.</p>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Cancellation Reason (Optional)
              </label>
              <input
                type="text"
                placeholder="Reason for cancellation"
                value={reasonInput}
                onChange={(e) => setReasonInput(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>

            {errorMsg && (
              <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-800 font-medium flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                disabled={loading}
                className="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-colors"
              >
                Keep Booking
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition-all shadow-sm shadow-rose-600/20 disabled:opacity-50"
              >
                {loading ? 'Processing...' : 'Confirm Cancellation'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
