import React, { useState, useRef, useEffect } from 'react';
import {
  X,
  PhoneOff,
  Mic,
  MicOff,
  Send,
  Activity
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-graphite-950/60 backdrop-blur-xs p-4 font-sans select-none">
      <div className="bg-white rounded-xl max-w-xl w-full border border-graphite-200 shadow-xl overflow-hidden flex flex-col h-[580px] max-h-[85vh]">
        {/* Header: Dark graphite surface #0f0f10 */}
        <div className="h-14 px-4 bg-graphite-950 text-graphite-200 flex items-center justify-between shrink-0 border-b border-graphite-800/80">
          <div className="flex items-center gap-3">
            <span className="w-2 h-2 rounded-full bg-telemetry-accent" />
            <div>
              <div className="flex items-center gap-2">
                <span className="font-semibold text-xs tracking-tight text-white">Voice Assistant Session</span>
                <span className="text-[10px] font-mono text-graphite-400 px-1.5 py-0.5 rounded bg-graphite-850 border border-graphite-800">
                  {connectionMode === 'pipecat' ? 'Pipecat' : 'Simulator'}
                </span>
              </div>
              <div className="flex items-center gap-2 text-[11px] text-graphite-400 font-mono mt-0.5">
                <span className="capitalize">
                  {callState === 'idle'
                    ? 'Standby'
                    : callState === 'connecting'
                    ? 'Connecting pipeline...'
                    : callState === 'speaking'
                    ? 'Agent speaking'
                    : 'Listening to caller'}
                </span>
                {isLive && (
                  <>
                    <span>•</span>
                    <span className="text-graphite-200">{formatTimer(callDuration)}</span>
                  </>
                )}
              </div>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-7 h-7 rounded bg-graphite-850 hover:bg-graphite-800 text-graphite-400 hover:text-white flex items-center justify-center transition-colors"
          >
            <X className="w-3.5 h-3.5 stroke-[1.5]" />
          </button>
        </div>

        {/* Telemetry Waveform Bar: Quiet neutral columns */}
        <div className="h-10 bg-graphite-900 px-4 flex items-center justify-between shrink-0 border-b border-graphite-800">
          <div className="flex items-center gap-1 h-5 flex-1 max-w-xs">
            {Array.from({ length: 24 }).map((_, i) => {
              const height = isLive
                ? Math.max(15, (Math.sin(i * 0.45 + Date.now() / 250) * 0.5 + 0.5) * audioLevel)
                : 10;
              return (
                <div
                  key={i}
                  style={{ height: `${height}%` }}
                  className={`w-1 rounded-xs transition-all duration-75 ${
                    isLive ? (callState === 'speaking' ? 'bg-telemetry-accent' : 'bg-graphite-400') : 'bg-graphite-700'
                  }`}
                />
              );
            })}
          </div>

          {activeTool ? (
            <div className="flex items-center gap-1.5 px-2 py-0.5 rounded border border-graphite-700 text-graphite-300 text-[10px] font-mono">
              <Activity className="w-3 h-3 text-telemetry-accent animate-spin" />
              <span>{activeTool}</span>
            </div>
          ) : (
            <div className="text-[10px] font-mono text-graphite-500">
              {isMuted ? 'Muted' : isLive ? 'Audio active' : 'Offline'}
            </div>
          )}
        </div>

        {/* Live Conversation Transcript Feed */}
        <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-graphite-50/50">
          {transcripts.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-6 text-graphite-400">
              <span className="text-xs font-mono text-graphite-600">Assistant session ready</span>
              <p className="text-xs text-graphite-500 max-w-xs mt-1">
                Click "Start call" to inquire about physician availability, book consultation slots, or cancel reservations.
              </p>
            </div>
          ) : (
            transcripts.map((t) => {
              const isAgent = t.sender === 'agent';
              return (
                <div
                  key={t.id}
                  className={`flex items-start gap-2 ${isAgent ? '' : 'flex-row-reverse'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-md px-3 py-2 text-xs leading-relaxed border ${
                      isAgent
                        ? 'bg-white border-graphite-200 text-graphite-900'
                        : 'bg-graphite-100 border-graphite-200 text-graphite-900 font-medium'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3 mb-1 text-[10px] font-mono text-graphite-500">
                      <span>{isAgent ? 'NexovAI' : 'Caller'}</span>
                      <span>{t.timestamp}</span>
                    </div>
                    <p className="font-sans text-xs">{t.text}</p>
                  </div>
                </div>
              );
            })
          )}

          {/* Real-time Confirmation Cards */}
          {latestBooking && (
            <div className="p-3 rounded-md bg-graphite-100 border border-graphite-300 text-graphite-900 text-xs font-mono space-y-1">
              <div className="flex items-center justify-between border-b border-graphite-200 pb-1 font-semibold">
                <span>APPOINTMENT CONFIRMED</span>
                <span className="text-telemetry-accent">{latestBooking.appointment_id}</span>
              </div>
              <div className="text-[11px] text-graphite-600 space-y-0.5 pt-0.5">
                <div>Physician: {latestBooking.doctor_name} ({latestBooking.specialty})</div>
                <div>Slot: {latestBooking.date} at {latestBooking.time}</div>
                <div>Phone: {latestBooking.phone_number}</div>
              </div>
            </div>
          )}

          {latestCancellation && (
            <div className="p-3 rounded-md bg-graphite-100 border border-graphite-300 text-graphite-900 text-xs font-mono">
              <div className="font-semibold text-graphite-800 mb-0.5">APPOINTMENT CANCELLED</div>
              <p className="text-[11px] text-graphite-600">{latestCancellation.message}</p>
            </div>
          )}

          <div ref={transcriptEndRef} />
        </div>

        {/* Controls: Form and Buttons snapped to 4px/8px */}
        <div className="p-3 bg-white border-t border-graphite-200 shrink-0 space-y-2.5">
          <form onSubmit={handleSend} className="flex items-center gap-2">
            <input
              type="text"
              placeholder={isLive ? "Speak into microphone or type..." : "Start call to converse..."}
              value={typedMessage}
              onChange={(e) => setTypedMessage(e.target.value)}
              disabled={!isLive}
              className="flex-1 h-8 px-3 text-xs rounded-md border border-graphite-200 focus:outline-none focus:border-graphite-400 disabled:bg-graphite-100 disabled:text-graphite-400"
            />
            <button
              type="submit"
              disabled={!isLive || !typedMessage.trim()}
              className="h-8 px-3 rounded-md bg-graphite-900 hover:bg-graphite-800 text-white text-xs font-medium transition-colors disabled:opacity-40"
            >
              <Send className="w-3 h-3 stroke-[1.5]" />
            </button>
          </form>

          <div className="flex items-center justify-between pt-0.5">
            <div>
              {isLive && (
                <button
                  type="button"
                  onClick={toggleMute}
                  className={`h-7 px-2.5 rounded text-xs font-medium border transition-colors flex items-center gap-1.5 ${
                    isMuted
                      ? 'bg-rose-50 border-rose-200 text-rose-700'
                      : 'bg-graphite-100 hover:bg-graphite-200 border-graphite-200 text-graphite-700'
                  }`}
                >
                  {isMuted ? <MicOff className="w-3 h-3 stroke-[1.5]" /> : <Mic className="w-3 h-3 stroke-[1.5]" />}
                  <span>{isMuted ? 'Unmute' : 'Mute'}</span>
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              {!isLive ? (
                <button
                  onClick={startCall}
                  className="h-8 px-4 rounded-md bg-telemetry-accent hover:bg-teal-700 text-white text-xs font-medium transition-colors shadow-2xs"
                >
                  Start call
                </button>
              ) : (
                <button
                  onClick={endCall}
                  className="h-8 px-3.5 rounded-md bg-graphite-900 hover:bg-rose-700 text-white text-xs font-medium transition-colors flex items-center gap-1.5"
                >
                  <PhoneOff className="w-3 h-3 stroke-[1.5]" />
                  <span>End call</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
