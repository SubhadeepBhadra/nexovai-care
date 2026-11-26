import React, { useState, useEffect, useCallback } from 'react';
import { Sidebar } from './components/Sidebar';
import { Navbar } from './components/Navbar';
import { Overview } from './pages/Overview';
import { Doctors } from './pages/Doctors';
import { Appointments } from './pages/Appointments';
import { SlotModal } from './components/SlotModal';
import { CancelModal } from './components/CancelModal';
import { VoiceAssistantModal } from './components/VoiceAssistantModal';
import { useVoiceAssistant } from './hooks/useVoiceAssistant';
import {
  fetchStats,
  fetchDoctors,
  fetchSpecialties,
  fetchAppointments,
  cancelAppointment,
  fetchDoctorDetail
} from './services/api';
import { Doctor, Appointment, DashboardStats, SpecialtyCount } from './types';

export function App() {
  const [currentTab, setCurrentTab] = useState<string>('overview');
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [specialties, setSpecialties] = useState<SpecialtyCount[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);
  const [cancellingAppointment, setCancellingAppointment] = useState<Appointment | null>(null);
  const [isCallModalOpen, setIsCallModalOpen] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);

  // Refresh data function
  const refreshAllData = useCallback(async () => {
    try {
      const [statsData, docsData, specsData, aptsData] = await Promise.all([
        fetchStats(),
        fetchDoctors(),
        fetchSpecialties(),
        fetchAppointments()
      ]);
      setStats(statsData);
      setDoctors(docsData);
      setSpecialties(specsData);
      setAppointments(aptsData);
    } catch (err) {
      console.error('Error fetching clinical data:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshAllData();
  }, [refreshAllData]);

  // Hook for voice assistant
  const voiceHook = useVoiceAssistant({
    onBookingSuccess: () => {
      refreshAllData();
    },
    onCancellationSuccess: () => {
      refreshAllData();
    }
  });

  const handleOpenDoctorSlots = async (doc: Doctor) => {
    try {
      const fullDoc = await fetchDoctorDetail(doc.id);
      setSelectedDoctor(fullDoc);
    } catch (e) {
      setSelectedDoctor(doc);
    }
  };

  const handleConfirmCancel = async (aptId: string, phone: string, reason: string) => {
    await cancelAppointment(aptId, phone, reason);
    await refreshAllData();
  };

  const isCallActive =
    voiceHook.callState === 'connected' ||
    voiceHook.callState === 'speaking' ||
    voiceHook.callState === 'listening';

  const tabTitles: { [key: string]: string } = {
    overview: 'Clinical Operations Overview',
    doctors: 'Medical Staff & Doctor Directory',
    appointments: 'Appointment Registry & Schedules'
  };

  return (
    <div className="flex h-screen bg-slate-50 font-sans overflow-hidden">
      {/* Navigation Sidebar */}
      <Sidebar
        currentTab={currentTab}
        setCurrentTab={setCurrentTab}
        onOpenCall={() => setIsCallModalOpen(true)}
        isCallActive={isCallActive}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Navbar
          onOpenCall={() => setIsCallModalOpen(true)}
          isCallActive={isCallActive}
          activeTabTitle={tabTitles[currentTab] || 'Clinical Management'}
        />

        <main className="flex-1 overflow-y-auto p-8">
          {currentTab === 'overview' && (
            <Overview
              stats={stats}
              appointments={appointments}
              specialties={specialties}
              doctors={doctors}
              onOpenCall={() => setIsCallModalOpen(true)}
              onNavigateTab={setCurrentTab}
              onViewDoctorSlots={handleOpenDoctorSlots}
            />
          )}

          {currentTab === 'doctors' && (
            <Doctors
              doctors={doctors}
              specialties={specialties}
              onViewSlots={handleOpenDoctorSlots}
            />
          )}

          {currentTab === 'appointments' && (
            <Appointments
              appointments={appointments}
              onOpenCancelModal={setCancellingAppointment}
              onRefresh={refreshAllData}
            />
          )}
        </main>
      </div>

      {/* Voice Assistant Calling Overlay */}
      <VoiceAssistantModal
        isOpen={isCallModalOpen}
        onClose={() => setIsCallModalOpen(false)}
        voiceHook={voiceHook}
      />

      {/* Doctor Slot Modal */}
      <SlotModal
        doctor={selectedDoctor}
        onClose={() => setSelectedDoctor(null)}
        onOpenCall={() => setIsCallModalOpen(true)}
      />

      {/* Cancel Appointment Modal */}
      <CancelModal
        appointment={cancellingAppointment}
        onClose={() => setCancellingAppointment(null)}
        onConfirmCancel={handleConfirmCancel}
      />
    </div>
  );
}
export default App;
