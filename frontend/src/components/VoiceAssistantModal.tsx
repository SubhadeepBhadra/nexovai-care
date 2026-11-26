import React, { useState, useRef, useEffect } from 'react';
import {
  X,
  PhoneOff,
  Mic,
  MicOff,
  Send,
  Sparkles,
  Bot,
  User,
  Clock,
  Calendar,
  CheckCircle2,
  AlertCircle,
  Activity,
  Layers,
  Wand2
} from 'lucide-react';
import {
  CallState,
  useVoiceAssistant
} from '../hooks/useVoiceAssistant';
import { BookingDetails, CancellationDetails } from '../types';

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
    voiceStatus,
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/75 backdrop-blur-md p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl max-w-2xl w-full border border-slate-200/80 shadow-2xl overflow-hidden flex flex-col h-[650px] max-h-[90vh]">
        {/* Call Header / Status Strip */}
        <div className="px-6 py-4 bg-navy-950 text-white flex items-center justify-between shrink-0 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-teal-500 to-teal-400 flex items-center justify-center text-white shadow-md">
                <Bot className="w-6 h-6" />
              </div>
              {isLive && (
                <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-emerald-400 border-2 border-navy-950 animate-ping" />
              )}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-base text-white">NexovAI Care Assistant</h3>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-teal-950 text-teal-300 border border-teal-800">
                  {connectionMode === 'pipecat' ? 'Pipecat 1.17' : 'Pipecat Test Engine'}
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <span className={`w-2 h-2 rounded-full ${isLive ? 'bg-emerald-400' : 'bg-slate-500'}`} />
                <span className="capitalize font-medium">
                  {callState === 'idle'
                    ? 'Ready to Connect'
                    : callState === 'connecting'
                    ? 'Connecting to Voice Pipeline...'
                    : callState === 'speaking'
                    ? 'Assistant Speaking'
                    : 'Listening to Caller...'}
                </span>
                {isLive && (
                  <>
                    <span>•</span>
                    <span className="font-mono text-teal-300">{formatTimer(callDuration)}</span>
                  </>
                )}
              </div>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-300 flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Audio Waveform Visualization Bar */}
        <div className="h-14 bg-slate-900 px-6 flex items-center justify-between shrink-0 border-b border-slate-800">
          <div className="flex items-center gap-1.5 h-7 flex-1 max-w-sm">
            {Array.from({ length: 28 }).map((_, i) => {
              const height = isLive
                ? Math.max(12, (Math.sin(i * 0.4 + Date.now() / 300) * 0.5 + 0.5) * audioLevel)
                : 6;
              return (
                <div
                  key={i}
                  style={{ height: `${height}%` }}
                  className={`w-1 rounded-full transition-all duration-75 ${
                    isLive ? (callState === 'speaking' ? 'bg-teal-400' : 'bg-emerald-400') : 'bg-slate-700'
                  }`}
                />
              );
            })}
          </div>

          {activeTool ? (
            <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-teal-950 border border-teal-700/60 text-teal-300 text-xs font-semibold animate-pulse">
              <Activity className="w-3.5 h-3.5 text-teal-400 animate-spin" />
              <span>Tool: {activeTool.replace(/_/g, ' ')}</span>
            </div>
          ) : (
            <div className="text-[11px] text-slate-400 font-medium">
              {isMuted ? 'Microphone Muted' : 'Microphone Active'}
            </div>
          )}
        </div>

        {/* Live Conversation Transcript Feed */}
        <div className="flex-1 p-6 overflow-y-auto space-y-4 bg-slate-50/60">
          {transcripts.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-6 text-slate-400">
              <div className="w-16 h-16 rounded-2xl bg-teal-50 border border-teal-100 flex items-center justify-center text-teal-600 mb-3">
                <Sparkles className="w-8 h-8" />
              </div>
              <h4 className="text-sm font-bold text-slate-800">Start the Voice Consultation</h4>
              <p className="text-xs text-slate-500 max-w-sm mt-1">
                Click "Start Call" below to converse with the agent. You can ask for doctor availability, book appointments, or cancel an existing reservation.
              </p>
              <div className="mt-4 flex flex-wrap gap-2 justify-center max-w-md">
                <span className="text-[11px] px-2.5 py-1 rounded-full bg-white border border-slate-200 text-slate-600 font-medium">
                  "I want to see a cardiologist"
                </span>
                <span className="text-[11px] px-2.5 py-1 rounded-full bg-white border border-slate-200 text-slate-600 font-medium">
                  "Book appointment for +1-555-234-5678"
                </span>
                <span className="text-[11px] px-2.5 py-1 rounded-full bg-white border border-slate-200 text-slate-600 font-medium">
                  "Cancel my appointment"
                </span>
              </div>
            </div>
          ) : (
            transcripts.map((t) => {
              const isAgent = t.sender === 'agent';
              return (
                <div
                  key={t.id}
                  className={`flex items-start gap-3 ${isAgent ? '' : 'flex-row-reverse'}`}
                >
                  <div
                    className={`w-8 h-8 rounded-xl flex items-center justify-center text-xs font-bold shrink-0 ${
                      isAgent
                        ? 'bg-teal-600 text-white shadow-sm'
                        : 'bg-navy-900 text-white shadow-sm'
                    }`}
                  >
                    {isAgent ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
                  </div>
                  <div
                    className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-xs shadow-2xs leading-relaxed ${
                      isAgent
                        ? 'bg-white border border-slate-200/90 text-slate-800 rounded-tl-sm'
                        : 'bg-teal-700 text-white font-medium rounded-tr-sm'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-4 mb-1">
                      <span className={`text-[10px] font-bold ${isAgent ? 'text-teal-700' : 'text-teal-200'}`}>
                        {isAgent ? 'NexovAI Assistant' : 'Caller'}
                      </span>
                      <span className={`text-[10px] ${isAgent ? 'text-slate-400' : 'text-teal-300'}`}>
                        {t.timestamp}
                      </span>
                    </div>
                    <p>{t.text}</p>
                  </div>
                </div>
              );
            })
          )}

          {/* Real-time Booking Confirmation Card */}
          {latestBooking && (
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 animate-in zoom-in-95 duration-200 shadow-sm">
              <div className="flex items-center gap-2 text-emerald-800 font-bold text-xs mb-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Appointment Confirmed</span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs bg-white/70 p-3 rounded-lg border border-emerald-100">
                <div>
                  <span className="text-slate-500 font-medium">Ref ID:</span>{' '}
                  <span className="font-mono font-bold text-slate-900">{latestBooking.appointment_id}</span>
                </div>
                <div>
                  <span className="text-slate-500 font-medium">Doctor:</span>{' '}
                  <span className="font-semibold text-slate-900">{latestBooking.doctor_name}</span>
                </div>
                <div>
                  <span className="text-slate-500 font-medium">Specialty:</span>{' '}
                  <span className="font-semibold text-slate-900">{latestBooking.specialty}</span>
                </div>
                <div>
                  <span className="text-slate-500 font-medium">Time:</span>{' '}
                  <span className="font-semibold text-slate-900">{latestBooking.date} at {latestBooking.time}</span>
                </div>
              </div>
            </div>
          )}

          {/* Real-time Cancellation Confirmation Card */}
          {latestCancellation && (
            <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 animate-in zoom-in-95 duration-200 shadow-sm">
              <div className="flex items-center gap-2 text-amber-800 font-bold text-xs mb-2">
                <AlertCircle className="w-4 h-4 text-amber-600" />
                <span>Appointment Cancelled & Slot Restored</span>
              </div>
              <p className="text-xs text-amber-900">{latestCancellation.message}</p>
            </div>
          )}

          <div ref={transcriptEndRef} />
        </div>

        {/* Interactive Controls Strip */}
        <div className="p-4 bg-white border-t border-slate-200 shrink-0 space-y-3">
          {/* Text input for accessibility or testing without microphone */}
          <form onSubmit={handleSend} className="flex items-center gap-2">
            <input
              type="text"
              placeholder={isLive ? "Speak into microphone or type here..." : "Start call to speak or type..."}
              value={typedMessage}
              onChange={(e) => setTypedMessage(e.target.value)}
              disabled={!isLive}
              className="flex-1 px-4 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-500 disabled:bg-slate-100 disabled:text-slate-400"
            />
            <button
              type="submit"
              disabled={!isLive || !typedMessage.trim()}
              className="px-3.5 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold transition-colors disabled:opacity-40"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>

          {/* Primary Action Buttons */}
          <div className="flex items-center justify-between pt-1">
            <div className="flex items-center gap-2">
              {isLive && (
                <button
                  type="button"
                  onClick={toggleMute}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                    isMuted
                      ? 'bg-rose-50 border-rose-200 text-rose-700'
                      : 'bg-slate-100 hover:bg-slate-200 border-slate-300 text-slate-700'
                  }`}
                >
                  {isMuted ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                  <span>{isMuted ? 'Unmute' : 'Mute'}</span>
                </button>
              )}
            </div>

            <div className="flex items-center gap-3">
              {!isLive ? (
                <button
                  onClick={startCall}
                  className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold transition-all shadow-md shadow-teal-700/25 animate-bounce"
                >
                  <Bot className="w-4 h-4" />
                  <span>Start Voice Call</span>
                </button>
              ) : (
                <button
                  onClick={endCall}
                  className="flex items-center gap-2 px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition-all shadow-md shadow-rose-600/20"
                >
                  <PhoneOff className="w-4 h-4" />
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
