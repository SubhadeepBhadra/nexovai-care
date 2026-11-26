import React, { useState, useRef, useEffect } from 'react';
import {
  X,
  PhoneOff,
  Mic,
  MicOff,
  Send,
  Activity,
  HeartPulse,
  CalendarCheck,
  CheckCircle2
} from 'lucide-react';
import { useVoiceAssistant } from '../hooks/useVoiceAssistant';

interface VoiceAssistantModalProps {
  isOpen: boolean;
  onClose: () => void;
  voiceHook: ReturnType<typeof useVoiceAssistant>;
}

export const VoiceAssistantModal: React.FC<VoiceAssistantModalProps> = ({
  isOpen,
  onClose,
  voiceHook
}) => {
  if (!isOpen) return null;

  const {
    callState,
    callDuration,
    isMuted,
    transcripts,
    toolEvents,
    activeTool,
    latestBooking,
    latestCancellation,
    audioLevel,
    connectionMode,
    startCall,
    endCall,
    sendMessage,
    toggleMute
  } = voiceHook;

  const [typedMessage, setTypedMessage] = useState('');
  const transcriptEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    transcriptEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [transcripts, toolEvents]);

  const formatTimer = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (typedMessage.trim()) {
      sendMessage(typedMessage);
      setTypedMessage('');
    }
  };

  const isLive = callState === 'connected' || callState === 'speaking' || callState === 'listening';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 font-sans select-none">
      <div className="bg-white rounded-2xl max-w-xl w-full border border-slate-200 shadow-2xl overflow-hidden flex flex-col h-[600px] max-h-[88vh]">
        {/* Header */}
        <div className="h-16 px-6 bg-slate-900 text-white flex items-center justify-between shrink-0 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-teal-500/20 border border-teal-500/30 flex items-center justify-center text-teal-400">
              <HeartPulse className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-sm text-white">AI Voice Assistant</span>
                <span className="text-[10px] font-semibold text-teal-400 px-2 py-0.5 rounded-full bg-teal-950 border border-teal-800">
                  {connectionMode === 'pipecat' ? 'Pipecat Live' : 'Active Simulator'}
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-400 mt-0.5">
                <span className="capitalize text-teal-300 font-medium">
                  {callState === 'idle'
                    ? 'Ready for call'
                    : callState === 'connecting'
                    ? 'Connecting...'
                    : callState === 'speaking'
                    ? 'Doctor assistant speaking'
                    : 'Listening to caller...'}
                </span>
                {isLive && (
                  <>
                    <span>•</span>
                    <span className="font-mono text-white font-semibold">{formatTimer(callDuration)}</span>
                  </>
                )}
              </div>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Audio Waveform Bar */}
        <div className="h-11 bg-slate-850 px-6 flex items-center justify-between shrink-0 border-b border-slate-800 bg-slate-900/95">
          <div className="flex items-center gap-1.5 h-6 flex-1 max-w-xs">
            {Array.from({ length: 24 }).map((_, i) => {
              const height = isLive
                ? Math.max(20, (Math.sin(i * 0.45 + Date.now() / 250) * 0.5 + 0.5) * audioLevel)
                : 15;
              return (
                <div
                  key={i}
                  style={{ height: `${height}%` }}
                  className={`w-1 rounded-full transition-all duration-700 ${
                    isLive
                      ? callState === 'speaking'
                        ? 'bg-teal-400'
                        : 'bg-emerald-400'
                      : 'bg-slate-700'
                  }`}
                />
              );
            })}
          </div>

          {activeTool ? (
            <div className="flex items-center gap-2 px-3 py-1 rounded-lg bg-slate-800 border border-slate-700 text-teal-300 text-xs font-mono">
              <Activity className="w-3.5 h-3.5 animate-spin text-teal-400" />
              <span>executing {activeTool}</span>
            </div>
          ) : (
            <div className="text-xs font-medium text-slate-400">
              {isMuted ? 'Microphone Muted' : isLive ? 'Microphone Active' : 'Standby'}
            </div>
          )}
        </div>

        {/* Live Conversation Transcript Feed */}
        <div className="flex-1 p-5 overflow-y-auto space-y-3.5 bg-slate-50/60">
          {transcripts.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-6 text-slate-500">
              <div className="w-12 h-12 rounded-2xl bg-teal-50 border border-teal-100 flex items-center justify-center text-teal-600 mb-3">
                <HeartPulse className="w-6 h-6" />
              </div>
              <span className="text-sm font-bold text-slate-800">Voice Assistant Ready</span>
              <p className="text-xs text-slate-500 max-w-sm mt-1 leading-relaxed">
                Click "Start Call" below to speak with the doctor appointment assistant. Speak your symptoms or requested doctor, and verify your phone number when prompted.
              </p>
            </div>
          ) : (
            transcripts.map((t) => {
              const isAgent = t.sender === 'agent';
              return (
                <div
                  key={t.id}
                  className={`flex items-start gap-2.5 ${isAgent ? '' : 'flex-row-reverse'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-3 text-xs leading-relaxed shadow-xs ${
                      isAgent
                        ? 'bg-white border border-slate-200/80 text-slate-800'
                        : 'bg-teal-600 text-white font-medium'
                    }`}
                  >
                    <div
                      className={`flex items-center justify-between gap-3 mb-1 text-[10px] font-semibold ${
                        isAgent ? 'text-slate-400' : 'text-teal-100'
                      }`}
                    >
                      <span>{isAgent ? 'NexovAI Assistant' : 'You (Caller)'}</span>
                      <span>{t.timestamp}</span>
                    </div>
                    <p className="text-xs">{t.text}</p>
                  </div>
                </div>
              );
            })
          )}

          {/* Real-time Confirmation Cards */}
          {latestBooking && (
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-slate-900 text-xs space-y-2">
              <div className="flex items-center justify-between border-b border-emerald-200/70 pb-1.5 font-bold text-emerald-800">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Appointment Confirmed</span>
                </span>
                <span className="font-mono text-emerald-700">{latestBooking.appointment_id}</span>
              </div>
              <div className="text-xs text-slate-600 space-y-1 pt-0.5">
                <div>Physician: <strong className="text-slate-800">{latestBooking.doctor_name}</strong> ({latestBooking.specialty})</div>
                <div>Schedule: <strong className="text-slate-800">{latestBooking.date}</strong> at <strong className="text-slate-800">{latestBooking.time}</strong></div>
                <div>Registered Phone: <strong className="font-mono text-slate-800">{latestBooking.phone_number}</strong></div>
              </div>
            </div>
          )}

          {latestCancellation && (
            <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-slate-900 text-xs">
              <div className="font-bold text-amber-800 mb-1 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-amber-600" />
                <span>Appointment Cancelled & Slot Restored</span>
              </div>
              <p className="text-xs text-slate-600">{latestCancellation.message}</p>
            </div>
          )}

          <div ref={transcriptEndRef} />
        </div>

        {/* Controls */}
        <div className="p-4 bg-white border-t border-slate-200 shrink-0 space-y-3">
          <form onSubmit={handleSend} className="flex items-center gap-2">
            <input
              type="text"
              placeholder={isLive ? "Speak into your mic or type a message..." : "Start call to speak with the assistant..."}
              value={typedMessage}
              onChange={(e) => setTypedMessage(e.target.value)}
              disabled={!isLive}
              className="flex-1 h-9 px-3.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-teal-500 disabled:bg-slate-50 disabled:text-slate-400"
            />
            <button
              type="submit"
              disabled={!isLive || !typedMessage.trim()}
              className="h-9 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-colors disabled:opacity-40"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>

          <div className="flex items-center justify-between pt-1">
            <div>
              {isLive && (
                <button
                  type="button"
                  onClick={toggleMute}
                  className={`h-8 px-3 rounded-xl text-xs font-semibold border transition-colors flex items-center gap-1.5 ${
                    isMuted
                      ? 'bg-rose-50 border-rose-200 text-rose-700'
                      : 'bg-slate-100 hover:bg-slate-200 border-slate-200 text-slate-700'
                  }`}
                >
                  {isMuted ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                  <span>{isMuted ? 'Unmute' : 'Mute'}</span>
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              {!isLive ? (
                <button
                  onClick={startCall}
                  className="h-9 px-5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold transition-all shadow-sm"
                >
                  Start Call
                </button>
              ) : (
                <button
                  onClick={endCall}
                  className="h-9 px-4 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold transition-colors flex items-center gap-1.5 shadow-sm"
                >
                  <PhoneOff className="w-3.5 h-3.5" />
                  <span>End Call</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
