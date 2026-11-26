import React, { useState } from 'react';
import { X, Phone } from 'lucide-react';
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
      setErrorMsg('Enter registered caller phone number for verification.');
      return;
    }
    setLoading(true);
    setErrorMsg(null);
    try {
      await onConfirmCancel(appointment.id, phoneInput.trim(), reasonInput.trim());
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || 'Verification failed. Phone number does not match record.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-graphite-950/60 backdrop-blur-xs p-4 font-sans select-none">
      <div className="bg-white rounded-xl max-w-sm w-full border border-graphite-200 shadow-xl overflow-hidden">
        {/* Header */}
        <div className="px-4 py-3 bg-graphite-50 border-b border-graphite-200 flex items-center justify-between">
          <h3 className="font-semibold text-xs tracking-tight text-graphite-900 font-mono">
            Cancel appointment record
          </h3>
          <button
            onClick={onClose}
            className="w-6 h-6 rounded bg-graphite-200/80 hover:bg-graphite-300 text-graphite-600 flex items-center justify-center transition-colors"
          >
            <X className="w-3.5 h-3.5 stroke-[1.5]" />
          </button>
        </div>

        {/* Appointment Details */}
        <div className="p-4 space-y-3">
          <div className="bg-graphite-50 border border-graphite-200/80 rounded-md p-3 text-xs space-y-1.5 font-mono">
            <div className="flex justify-between items-center text-[11px]">
              <span className="text-graphite-500">REF:</span>
              <span className="text-graphite-900 font-semibold">{appointment.id}</span>
            </div>
            <div className="flex justify-between items-center text-[11px]">
              <span className="text-graphite-500">Physician:</span>
              <span className="text-graphite-800">{appointment.doctor_name || appointment.doctor_id}</span>
            </div>
            <div className="flex justify-between items-center text-[11px]">
              <span className="text-graphite-500">Slot:</span>
              <span className="text-graphite-800">{appointment.appointment_date} {appointment.appointment_time}</span>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <label className="block text-[11px] font-mono text-graphite-700 mb-1">
                Verify caller phone number
              </label>
              <div className="relative">
                <Phone className="w-3.5 h-3.5 text-graphite-400 absolute left-2.5 top-2.5" />
                <input
                  type="text"
                  placeholder="+1-555-..."
                  value={phoneInput}
                  onChange={(e) => setPhoneInput(e.target.value)}
                  className="w-full h-8 pl-8 pr-2.5 text-xs rounded-md border border-graphite-200 focus:outline-none focus:border-graphite-400 font-mono"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-mono text-graphite-700 mb-1">
                Reason note
              </label>
              <input
                type="text"
                value={reasonInput}
                onChange={(e) => setReasonInput(e.target.value)}
                className="w-full h-8 px-2.5 text-xs rounded-md border border-graphite-200 focus:outline-none focus:border-graphite-400"
              />
            </div>

            {errorMsg && (
              <div className="p-2.5 rounded-md bg-rose-50 border border-rose-200 text-[11px] text-rose-700 font-mono">
                {errorMsg}
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={onClose}
                disabled={loading}
                className="h-8 px-3 rounded text-xs font-medium bg-graphite-100 hover:bg-graphite-200 text-graphite-700 transition-colors"
              >
                Keep
              </button>
              <button
                type="submit"
                disabled={loading}
                className="h-8 px-3.5 rounded bg-rose-600 hover:bg-rose-700 text-white text-xs font-medium transition-colors disabled:opacity-50"
              >
                {loading ? 'Processing...' : 'Confirm cancel'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
