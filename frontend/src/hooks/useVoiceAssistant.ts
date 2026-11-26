import { useState, useEffect, useRef, useCallback } from 'react';
import { TranscriptMessage, ToolEvent, BookingDetails, CancellationDetails, VoiceStatus } from '../types';
import { fetchVoiceStatus } from '../services/api';

export type CallState = 'idle' | 'connecting' | 'connected' | 'speaking' | 'listening';

interface UseVoiceAssistantProps {
  onBookingSuccess?: (booking: BookingDetails) => void;
  onCancellationSuccess?: (cancellation: CancellationDetails) => void;
}

export function useVoiceAssistant({ onBookingSuccess, onCancellationSuccess }: UseVoiceAssistantProps = {}) {
  const [callState, setCallState] = useState<CallState>('idle');
  const [callDuration, setCallDuration] = useState<number>(0);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [transcripts, setTranscripts] = useState<TranscriptMessage[]>([]);
  const [toolEvents, setToolEvents] = useState<ToolEvent[]>([]);
  const [activeTool, setActiveTool] = useState<string | null>(null);
  const [latestBooking, setLatestBooking] = useState<BookingDetails | null>(null);
  const [latestCancellation, setLatestCancellation] = useState<CancellationDetails | null>(null);
  const [voiceStatus, setVoiceStatus] = useState<VoiceStatus | null>(null);
  const [audioLevel, setAudioLevel] = useState<number>(10);
  const [connectionMode, setConnectionMode] = useState<string>('initializing');

  const wsRef = useRef<WebSocket | null>(null);
  const timerRef = useRef<number | null>(null);
  const recognitionRef = useRef<any>(null);
  const isMutedRef = useRef<boolean>(false);
  isMutedRef.current = isMuted;

  // Load voice status on mount
  useEffect(() => {
    fetchVoiceStatus()
      .then(setVoiceStatus)
      .catch((err) => console.error('Failed to load voice status:', err));
  }, []);

  // Timer effect
  useEffect(() => {
    if (callState === 'connected' || callState === 'speaking' || callState === 'listening') {
      timerRef.current = window.setInterval(() => {
        setCallDuration((prev) => prev + 1);
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
      setCallDuration(0);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [callState]);

  // Audio level animation effect
  useEffect(() => {
    let animId: number;
    if (callState === 'speaking' || callState === 'listening') {
      const updateLevel = () => {
        const base = callState === 'speaking' ? 45 : 25;
        const jitter = Math.sin(Date.now() / 150) * 20 + Math.random() * 25;
        setAudioLevel(Math.min(100, Math.max(10, base + jitter)));
        animId = requestAnimationFrame(updateLevel);
      };
      animId = requestAnimationFrame(updateLevel);
    } else {
      setAudioLevel(8);
    }
    return () => cancelAnimationFrame(animId);
  }, [callState]);

  // Text-to-speech for browser audio playback
  const speakText = useCallback((text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1.05;
      utterance.pitch = 1.0;
      setCallState('speaking');
      utterance.onend = () => {
        setCallState('listening');
      };
      utterance.onerror = () => {
        setCallState('listening');
      };
      window.speechSynthesis.speak(utterance);
    }
  }, []);

  // Speech Recognition (Microphone listening)
  const startSpeechRecognition = useCallback(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) return;

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = false;
      recognition.lang = 'en-US';

      recognition.onresult = (event: any) => {
        if (isMutedRef.current) return;
        const current = event.resultIndex;
        const transcript = event.results[current][0].transcript.trim();
        if (transcript && wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
          wsRef.current.send(JSON.stringify({ type: 'user_speech', text: transcript }));
        }
      };

      recognition.onerror = (event: any) => {
        if (event.error !== 'no-speech') {
          console.warn('Speech recognition warning:', event.error);
        }
      };

      recognition.onend = () => {
        if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
          try {
            recognition.start();
          } catch (e) {}
        }
      };

      recognition.start();
      recognitionRef.current = recognition;
    } catch (e) {
      console.warn('Speech recognition not started:', e);
    }
  }, []);

  const startCall = useCallback(() => {
    setCallState('connecting');
    setTranscripts([]);
    setToolEvents([]);
    setLatestBooking(null);
    setLatestCancellation(null);
    setActiveTool(null);

    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.host}/api/voice/ws`;
    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;

    ws.onopen = () => {
      setCallState('connected');
      startSpeechRecognition();
    };

    ws.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data);
        if (msg.type === 'connection_established') {
          setConnectionMode(msg.mode || 'simulator_fallback');
        } else if (msg.type === 'transcript') {
          setTranscripts((prev) => [
            ...prev,
            {
              id: `${Date.now()}-${Math.random()}`,
              sender: msg.sender,
              text: msg.text,
              timestamp: msg.timestamp || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            }
          ]);
          if (msg.sender === 'agent') {
            speakText(msg.text);
          }
        } else if (msg.type === 'tool_event') {
          setActiveTool(msg.tool);
          setToolEvents((prev) => [
            ...prev,
            {
              id: `${Date.now()}-${Math.random()}`,
              tool: msg.tool,
              message: msg.message,
              timestamp: msg.timestamp || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            }
          ]);
          setTimeout(() => setActiveTool(null), 3000);
        } else if (msg.type === 'booking_confirmed') {
          setLatestBooking(msg.data);
          onBookingSuccess?.(msg.data);
        } else if (msg.type === 'cancellation_confirmed') {
          setLatestCancellation(msg.data);
          onCancellationSuccess?.(msg.data);
        }
      } catch (err) {
        console.error('Error parsing WebSocket message:', err);
      }
    };

    ws.onerror = (err) => {
      console.error('WebSocket connection error:', err);
      setCallState('idle');
    };

    ws.onclose = () => {
      setCallState('idle');
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch (e) {}
      }
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [onBookingSuccess, onCancellationSuccess, speakText, startSpeechRecognition]);

  const endCall = useCallback(() => {
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {}
    }
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setCallState('idle');
  }, []);

  const sendMessage = useCallback((text: string) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN && text.trim()) {
      wsRef.current.send(JSON.stringify({ type: 'user_speech', text: text.trim() }));
    }
  }, []);

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => !prev);
  }, []);

  return {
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
  };
}
