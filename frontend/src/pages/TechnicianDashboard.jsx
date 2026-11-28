import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Header } from '../components/Header';
import API from '../api/axios';
import { 
  UserCheck, 
  Wrench, 
  CheckCircle, 
  Clock, 
  PlayCircle, 
  AlertTriangle, 
  PauseCircle, 
  CheckCircle2, 
  ArrowRight, 
  RotateCcw,
  FileText,
  Activity,
  Layers,
  Sparkles
} from 'lucide-react';

export const TechnicianDashboard = () => {
  const { user } = useContext(AuthContext);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  // Active step-by-step workflow modal state
  const [activeWorkflowAppt, setActiveWorkflowAppt] = useState(null);
  const [workflowStep, setWorkflowStep] = useState(1);
  const [stepChecklist, setStepChecklist] = useState({
    // Step 1: Diagnostics
    obdScan: true,
    fluidsCheck: true,
    batteryTest: false,
    brakesInspect: false,
    // Step 2: Mechanical Work
    oilDrain: true,
    filterReplace: true,
    partsFitted: false,
    fluidRefill: false,
    // Step 3: Quality Check
    torqueCheck: false,
    roadTest: false,
    ecuReset: false,
  });

  // Completion Form (Step 4)
  const [completionForm, setCompletionForm] = useState({
    mileage: 45000,
    partsUsed: 'Synthetic Engine Oil 5W30, Oil Filter, Air Filter',
    laborHours: 2.0,
    technicianNotes: 'Full vehicle diagnostics and maintenance completed. Road tested and certified.',
  });

  // Waiting / Delay Reason Modal State
  const [waitingModalAppt, setWaitingModalAppt] = useState(null);
  const [waitingCategory, setWaitingCategory] = useState('WAITING_PARTS');
  const [waitingReason, setWaitingReason] = useState('');
  const [submittingAction, setSubmittingAction] = useState(false);

  useEffect(() => {
    fetchTechnicianAppointments();
  }, [user]);

  const fetchTechnicianAppointments = async () => {
    try {
      setLoading(true);
      const res = await API.get('/bookings/appointments');
      setAppointments(res.data || []);
    } catch (err) {
      console.error('Failed to load technician workspace:', err);
    } finally {
      setLoading(false);
    }
  };

  // Open Step-by-Step workflow
  const handleOpenWorkflow = (appt, initialStep = 1) => {
    setActiveWorkflowAppt(appt);
    setWorkflowStep(initialStep);
  };

  // Start service transitioning from PENDING/CONFIRMED to IN_PROGRESS
  const handleStartService = async (appt) => {
    try {
      setSubmittingAction(true);
      await API.put(`/bookings/appointments/${appt.id}/status?status=IN_PROGRESS`);
      await fetchTechnicianAppointments();
      handleOpenWorkflow({ ...appt, status: 'IN_PROGRESS' }, 1);
    } catch (err) {
      alert('Failed to start service. Please ensure API Gateway is reachable.');
    } finally {
      setSubmittingAction(false);
    }
  };

  // Put service on Waiting with a customer-facing reason
  const handleOpenWaitingModal = (appt) => {
    setWaitingModalAppt(appt);
    // Pre-populate if notes already contain a waiting notice
    if (appt.notes && appt.notes.includes('[WAITING:')) {
      const match = appt.notes.match(/\[WAITING:\s*(.*?)\]/);
      setWaitingReason(match ? match[1] : '');
    } else {
      setWaitingReason('Waiting for original replacement parts from garage warehouse.');
    }
  };

  const handleSaveWaitingReason = async (e) => {
    e.preventDefault();
    if (!waitingModalAppt || !waitingReason.trim()) return;

    try {
      setSubmittingAction(true);
      const cleanReason = waitingReason.trim();
      const updatedNotes = `[WAITING: ${cleanReason}]`;

      await API.put(
        `/bookings/appointments/${waitingModalAppt.id}/status?status=${waitingCategory}&notes=${encodeURIComponent(
          updatedNotes
        )}`
      );

      alert(`Service #${waitingModalAppt.id} set to ${waitingCategory}. Customer has been notified with the reason!`);
      setWaitingModalAppt(null);
      if (activeWorkflowAppt && activeWorkflowAppt.id === waitingModalAppt.id) {
        setActiveWorkflowAppt(null);
      }
      await fetchTechnicianAppointments();
    } catch (err) {
      alert('Failed to set waiting reason.');
    } finally {
      setSubmittingAction(false);
    }
  };

  // Resume service from Waiting back to IN_PROGRESS
  const handleResumeService = async (appt) => {
    try {
      setSubmittingAction(true);
      const resumedNote = appt.notes ? appt.notes.replace(/\[WAITING:.*?\]/g, '').trim() : '';
      await API.put(
        `/bookings/appointments/${appt.id}/status?status=IN_PROGRESS&notes=${encodeURIComponent(
          resumedNote || 'Service resumed by technician.'
        )}`
      );
      alert(`Service #${appt.id} resumed! Resuming active maintenance steps.`);
      await fetchTechnicianAppointments();
      handleOpenWorkflow({ ...appt, status: 'IN_PROGRESS' }, 2);
    } catch (err) {
      alert('Failed to resume service.');
    } finally {
      setSubmittingAction(false);
    }
  };

  // Step 4: Final Complete Service
  const handleCompleteService = async (e) => {
    e.preventDefault();
    if (!activeWorkflowAppt) return;

    try {
      setSubmittingAction(true);
      // 1. Update status to COMPLETED (triggers Booking -> Record -> Billing pipeline in backend)
      await API.put(
        `/bookings/appointments/${activeWorkflowAppt.id}/status?status=COMPLETED&notes=${encodeURIComponent(
          completionForm.technicianNotes
        )}`
      );

      // 2. Also log full service record
      await API.post('/records', {
        vehicleId: activeWorkflowAppt.vehicleId,
        appointmentId: activeWorkflowAppt.id,
        technicianId: user.id,
        serviceDate: activeWorkflowAppt.serviceDate,
        mileage: completionForm.mileage,
        serviceType: activeWorkflowAppt.serviceType,
        description: `Service completed for appointment #${activeWorkflowAppt.id} - ${activeWorkflowAppt.serviceType}`,
        partsUsed: completionForm.partsUsed,
        laborHours: completionForm.laborHours,
        technicianNotes: completionForm.technicianNotes,
        status: 'COMPLETED',
      });

      alert(`Service #${activeWorkflowAppt.id} completed successfully! Invoice and records generated.`);
      setActiveWorkflowAppt(null);
      await fetchTechnicianAppointments();
    } catch (err) {
      alert('Failed to complete service workspace.');
    } finally {
      setSubmittingAction(false);
    }
  };

  const isWaitingStatus = (status) =>
    status === 'WAITING_PARTS' || status === 'WAITING_APPROVAL' || status === 'ON_HOLD';

  const extractWaitingReason = (notes) => {
    if (!notes) return null;
    const match = notes.match(/\[WAITING:\s*(.*?)\]/);
    return match ? match[1] : null;
  };

  // Metrics
  const activeJobs = appointments.filter((a) => a.status === 'IN_PROGRESS');
  const waitingJobs = appointments.filter((a) => isWaitingStatus(a.status));
  const completedJobs = appointments.filter((a) => a.status === 'COMPLETED');
  const pendingJobs = appointments.filter((a) => a.status === 'PENDING' || a.status === 'CONFIRMED');

  return (
    <div>
      <Header title="Technician Service Workspace" />

      {/* Metrics Row */}
      <div className="grid-metrics" style={{ marginBottom: '1.75rem' }}>
        <div className="metric-card">
          <div className="metric-header">
            <span className="metric-title">Active Services</span>
            <div className="metric-icon" style={{ background: '#f5f3ff', color: '#6d28d9' }}>
              <PlayCircle size={20} />
            </div>
          </div>
          <div className="metric-value">{activeJobs.length}</div>
          <div className="metric-footer" style={{ color: 'var(--text-secondary)' }}>Currently on garage bays</div>
        </div>

        <div className="metric-card" style={{ border: waitingJobs.length > 0 ? '1px solid #fed7aa' : 'inherit' }}>
          <div className="metric-header">
            <span className="metric-title">Waiting / Delayed</span>
            <div className="metric-icon" style={{ background: '#fff7ed', color: '#c2410c' }}>
              <Clock size={20} />
            </div>
          </div>
          <div className="metric-value" style={{ color: '#c2410c' }}>{waitingJobs.length}</div>
          <div className="metric-footer" style={{ color: 'var(--text-secondary)' }}>Waiting parts or approval</div>
        </div>

        <div className="metric-card">
          <div className="metric-header">
            <span className="metric-title">Ready to Start</span>
            <div className="metric-icon" style={{ background: 'var(--accent-blue-subtle)', color: 'var(--accent-primary)' }}>
              <Wrench size={20} />
            </div>
          </div>
          <div className="metric-value">{pendingJobs.length}</div>
          <div className="metric-footer" style={{ color: 'var(--text-secondary)' }}>Queued in garage bays</div>
        </div>

        <div className="metric-card">
          <div className="metric-header">
            <span className="metric-title">Completed Today</span>
            <div className="metric-icon" style={{ background: '#ecfdf5', color: '#047857' }}>
              <CheckCircle size={20} />
            </div>
          </div>
          <div className="metric-value" style={{ color: 'var(--accent-success)' }}>{completedJobs.length}</div>
          <div className="metric-footer" style={{ color: 'var(--text-secondary)' }}>Passed quality test & invoiced</div>
        </div>
      </div>

      {/* Main Garage Appointments Table */}
      <div className="glass-panel">
        <div className="panel-header" style={{ flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h3 style={{ margin: 0 }}>Garaged Appointments Overview ({appointments.length})</h3>
            <p style={{ margin: '0.2rem 0 0 0', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              Step-by-step diagnostic, repair, parts tracking, and customer waiting notifications
            </p>
          </div>
          <button onClick={fetchTechnicianAppointments} className="btn btn-secondary" style={{ padding: '0.4rem 0.85rem', fontSize: '0.85rem' }}>
            <RotateCcw size={15} /> Refresh List
          </button>
        </div>

        {loading ? (
          <p style={{ padding: '2rem 0', textAlign: 'center' }}>Loading technician workspace...</p>
        ) : appointments.length === 0 ? (
          <p style={{ color: 'var(--text-secondary)', padding: '2rem 0', textAlign: 'center' }}>
            No assigned appointments found for today.
          </p>
        ) : (
          <div className="custom-table-container">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Service Type</th>
                  <th>Vehicle ID</th>
                  <th>Date & Time</th>
                  <th>Service Bay</th>
                  <th>Status & Live Notes</th>
                  <th>Service Operations</th>
                </tr>
              </thead>
              <tbody>
                {appointments.map((a) => {
                  const isWaiting = isWaitingStatus(a.status);
                  const reason = extractWaitingReason(a.notes);

                  return (
                    <tr key={a.id} style={{ background: isWaiting ? 'rgba(255, 247, 237, 0.4)' : 'inherit' }}>
                      <td style={{ fontWeight: 700 }}>#{a.id}</td>
                      <td>
                        <strong style={{ color: 'var(--accent-primary)', display: 'block' }}>{a.serviceType}</strong>
                      </td>
                      <td>Vehicle #{a.vehicleId}</td>
                      <td>{a.serviceDate} ({a.startTime})</td>
                      <td>
                        <span style={{ fontWeight: 600, padding: '0.2rem 0.5rem', background: '#f1f5f9', borderRadius: '4px' }}>
                          {a.serviceBay}
                        </span>
                      </td>
                      <td>
                        <div>
                          <span className={`status-badge status-${a.status}`}>
                            {isWaiting && <Clock size={12} />}
                            {a.status}
                          </span>

                          {reason && (
                            <div
                              style={{
                                marginTop: '0.4rem',
                                padding: '0.35rem 0.6rem',
                                background: '#fff7ed',
                                border: '1px solid #fed7aa',
                                borderRadius: 'var(--radius-sm)',
                                fontSize: '0.75rem',
                                color: '#9a3412',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.4rem',
                                maxWidth: '300px'
                              }}
                            >
                              <AlertTriangle size={13} color="#ea580c" />
                              <span><strong>Customer Notice:</strong> {reason}</span>
                            </div>
                          )}
                        </div>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', alignItems: 'center' }}>
                          {/* When Pending or Confirmed */}
                          {(a.status === 'PENDING' || a.status === 'CONFIRMED') && (
                            <button
                              onClick={() => handleStartService(a)}
                              disabled={submittingAction}
                              className="btn btn-primary"
                              style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}
                            >
                              <PlayCircle size={14} /> Start Service
                            </button>
                          )}

                          {/* When Active In Progress */}
                          {a.status === 'IN_PROGRESS' && (
                            <>
                              <button
                                onClick={() => handleOpenWorkflow(a, 1)}
                                className="btn btn-secondary"
                                style={{ padding: '0.4rem 0.75rem', fontSize: '0.8rem' }}
                                title="Open Step-by-Step Service Workflow"
                              >
                                <Layers size={14} /> Step-by-Step Work
                              </button>

                              <button
                                onClick={() => handleOpenWaitingModal(a)}
                                className="btn btn-secondary"
                                style={{
                                  padding: '0.4rem 0.75rem',
                                  fontSize: '0.8rem',
                                  color: '#c2410c',
                                  borderColor: '#fed7aa',
                                  background: '#fff7ed'
                                }}
                                title="Enter Delay / Waiting Reason for Customer"
                              >
                                <PauseCircle size={14} /> Put on Waiting
                              </button>

                              <button
                                onClick={() => handleOpenWorkflow(a, 4)}
                                className="btn btn-primary"
                                style={{
                                  padding: '0.4rem 0.75rem',
                                  fontSize: '0.8rem',
                                  background: 'var(--accent-success)',
                                  borderColor: 'var(--accent-success)'
                                }}
                              >
                                <CheckCircle size={14} /> Finish & Invoice
                              </button>
                            </>
                          )}

                          {/* When on Waiting / Delay */}
                          {isWaiting && (
                            <>
                              <button
                                onClick={() => handleResumeService(a)}
                                disabled={submittingAction}
                                className="btn btn-primary"
                                style={{
                                  padding: '0.4rem 0.85rem',
                                  fontSize: '0.8rem',
                                  background: '#0284c7',
                                  borderColor: '#0284c7'
                                }}
                              >
                                <PlayCircle size={14} /> Resume Service
                              </button>

                              <button
                                onClick={() => handleOpenWaitingModal(a)}
                                className="btn btn-secondary"
                                style={{ padding: '0.4rem 0.65rem', fontSize: '0.8rem' }}
                              >
                                Edit Reason
                              </button>
                            </>
                          )}

                          {/* When Completed */}
                          {a.status === 'COMPLETED' && (
                            <span style={{ color: 'var(--accent-success)', fontSize: '0.85rem', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                              <CheckCircle2 size={16} /> Certified & Invoiced
                            </span>
                          )}

                          {a.status === 'CANCELLED' && (
                            <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Cancelled</span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ======================================================== */}
      {/* 1. STEP-BY-STEP SERVICE WORKFLOW MODAL */}
      {/* ======================================================== */}
      {activeWorkflowAppt && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(5px)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 110, padding: '1rem' }}>
          <div className="glass-panel" style={{ width: '100%', maxWidth: '680px', maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem', marginBottom: '1.25rem' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '1.25rem' }}>
                  Service Job #{activeWorkflowAppt.id} — {activeWorkflowAppt.serviceType}
                </h3>
                <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                  Service Bay: <strong>{activeWorkflowAppt.serviceBay}</strong> | Vehicle ID: <strong>#{activeWorkflowAppt.vehicleId}</strong>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveWorkflowAppt(null)}
                className="btn btn-secondary"
                style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem' }}
              >
                ✕ Close
              </button>
            </div>

            {/* Stepper Header (4 steps) */}
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.75rem', gap: '0.5rem' }}>
              {[
                { step: 1, title: '1. Diagnostics', desc: 'Inspection' },
                { step: 2, title: '2. Maintenance', desc: 'Mechanical Work' },
                { step: 3, title: '3. Quality Check', desc: 'Road Test' },
                { step: 4, title: '4. Invoice', desc: 'Completion' },
              ].map((s) => {
                const isActive = workflowStep === s.step;
                const isPassed = workflowStep > s.step;
                return (
                  <button
                    key={s.step}
                    type="button"
                    onClick={() => setWorkflowStep(s.step)}
                    style={{
                      flex: 1,
                      padding: '0.65rem 0.5rem',
                      borderRadius: 'var(--radius-md)',
                      border: isActive ? '2px solid var(--accent-primary)' : '1px solid var(--border-color)',
                      background: isActive ? 'var(--accent-blue-subtle)' : isPassed ? '#ecfdf5' : 'var(--bg-primary)',
                      color: isActive ? 'var(--accent-primary)' : isPassed ? '#047857' : 'var(--text-secondary)',
                      cursor: 'pointer',
                      textAlign: 'center',
                      transition: 'all 0.2s'
                    }}
                  >
                    <div style={{ fontWeight: 700, fontSize: '0.85rem' }}>
                      {isPassed ? '✓ ' : ''}{s.title}
                    </div>
                    <div style={{ fontSize: '0.72rem', opacity: 0.85 }}>{s.desc}</div>
                  </button>
                );
              })}
            </div>

            {/* STEP 1: INITIAL INSPECTION & DIAGNOSTICS */}
            {workflowStep === 1 && (
              <div>
                <h4 style={{ marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Activity size={18} color="var(--accent-primary)" /> Step 1: Initial Diagnostics & Safety Inspection
                </h4>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '1.25rem' }}>
                  Perform diagnostic scan and inspect fundamental safety systems before mechanical dismantling.
                </p>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '1.5rem' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.65rem', background: '#f8fafc', borderRadius: 'var(--radius-sm)', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={stepChecklist.obdScan}
                      onChange={(e) => setStepChecklist({ ...stepChecklist, obdScan: e.target.checked })}
                    />
                    <span style={{ fontSize: '0.85rem' }}>OBD-II Error Code Scan</span>
                  </label>

                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.65rem', background: '#f8fafc', borderRadius: 'var(--radius-sm)', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={stepChecklist.fluidsCheck}
                      onChange={(e) => setStepChecklist({ ...stepChecklist, fluidsCheck: e.target.checked })}
                    />
                    <span style={{ fontSize: '0.85rem' }}>Engine Oil & Coolant Levels</span>
                  </label>

                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.65rem', background: '#f8fafc', borderRadius: 'var(--radius-sm)', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={stepChecklist.batteryTest}
                      onChange={(e) => setStepChecklist({ ...stepChecklist, batteryTest: e.target.checked })}
                    />
                    <span style={{ fontSize: '0.85rem' }}>12V Battery Voltage & Alternator</span>
                  </label>

                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.65rem', background: '#f8fafc', borderRadius: 'var(--radius-sm)', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={stepChecklist.brakesInspect}
                      onChange={(e) => setStepChecklist({ ...stepChecklist, brakesInspect: e.target.checked })}
                    />
                    <span style={{ fontSize: '0.85rem' }}>Brake Disc & Pad Wear</span>
                  </label>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1.5rem', borderTop: '1px solid var(--border-color)', paddingTop: '1rem' }}>
                  <button
                    type="button"
                    onClick={() => handleOpenWaitingModal(activeWorkflowAppt)}
                    className="btn btn-secondary"
                    style={{ color: '#c2410c', borderColor: '#fed7aa', background: '#fff7ed' }}
                  >
                    <Clock size={15} /> Put on Waiting (Notify Customer)
                  </button>

                  <button
                    type="button"
                    onClick={() => setWorkflowStep(2)}
                    className="btn btn-primary"
                  >
                    Proceed to Step 2: Maintenance <ArrowRight size={15} />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 2: ACTIVE MAINTENANCE & PARTS SERVICING */}
            {workflowStep === 2 && (
              <div>
                <h4 style={{ marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Wrench size={18} color="var(--accent-primary)" /> Step 2: Active Maintenance & Mechanical Replacement
                </h4>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '1.25rem' }}>
                  Perform oil change, part replacements, and consumable installations in the assigned service bay.
                </p>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '1.5rem' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.65rem', background: '#f8fafc', borderRadius: 'var(--radius-sm)', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={stepChecklist.oilDrain}
                      onChange={(e) => setStepChecklist({ ...stepChecklist, oilDrain: e.target.checked })}
                    />
                    <span style={{ fontSize: '0.85rem' }}>Drain Old Oil & Replace Sump Washer</span>
                  </label>

                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.65rem', background: '#f8fafc', borderRadius: 'var(--radius-sm)', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={stepChecklist.filterReplace}
                      onChange={(e) => setStepChecklist({ ...stepChecklist, filterReplace: e.target.checked })}
                    />
                    <span style={{ fontSize: '0.85rem' }}>Install New Oil & Air Filters</span>
                  </label>

                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.65rem', background: '#f8fafc', borderRadius: 'var(--radius-sm)', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={stepChecklist.partsFitted}
                      onChange={(e) => setStepChecklist({ ...stepChecklist, partsFitted: e.target.checked })}
                    />
                    <span style={{ fontSize: '0.85rem' }}>Fit Consumables & Brake Components</span>
                  </label>

                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.65rem', background: '#f8fafc', borderRadius: 'var(--radius-sm)', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={stepChecklist.fluidRefill}
                      onChange={(e) => setStepChecklist({ ...stepChecklist, fluidRefill: e.target.checked })}
                    />
                    <span style={{ fontSize: '0.85rem' }}>Refill Fresh Grade Synthetic Oil</span>
                  </label>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1.5rem', borderTop: '1px solid var(--border-color)', paddingTop: '1rem' }}>
                  <button
                    type="button"
                    onClick={() => handleOpenWaitingModal(activeWorkflowAppt)}
                    className="btn btn-secondary"
                    style={{ color: '#c2410c', borderColor: '#fed7aa', background: '#fff7ed' }}
                  >
                    <Clock size={15} /> Put on Waiting (Parts / Approval)
                  </button>

                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button type="button" onClick={() => setWorkflowStep(1)} className="btn btn-secondary">
                      Back
                    </button>
                    <button type="button" onClick={() => setWorkflowStep(3)} className="btn btn-primary">
                      Proceed to Step 3: Quality Check <ArrowRight size={15} />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* STEP 3: QUALITY CHECK & ROAD TEST */}
            {workflowStep === 3 && (
              <div>
                <h4 style={{ marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <CheckCircle size={18} color="var(--accent-primary)" /> Step 3: Quality Check & Road Safety Test
                </h4>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '1.25rem' }}>
                  Verify bolt torque specifications, clear ECU diagnostic trouble codes, and perform safety drive.
                </p>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '0.75rem', marginBottom: '1.5rem' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.65rem', background: '#f8fafc', borderRadius: 'var(--radius-sm)', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={stepChecklist.torqueCheck}
                      onChange={(e) => setStepChecklist({ ...stepChecklist, torqueCheck: e.target.checked })}
                    />
                    <span style={{ fontSize: '0.85rem' }}>Wheel Lug Nut & Caliper Torque Verification</span>
                  </label>

                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.65rem', background: '#f8fafc', borderRadius: 'var(--radius-sm)', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={stepChecklist.ecuReset}
                      onChange={(e) => setStepChecklist({ ...stepChecklist, ecuReset: e.target.checked })}
                    />
                    <span style={{ fontSize: '0.85rem' }}>ECU Diagnostic Clearing & Service Interval Reminder Reset</span>
                  </label>

                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.65rem', background: '#f8fafc', borderRadius: 'var(--radius-sm)', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={stepChecklist.roadTest}
                      onChange={(e) => setStepChecklist({ ...stepChecklist, roadTest: e.target.checked })}
                    />
                    <span style={{ fontSize: '0.85rem' }}>Road Safety Drive Check (Braking, Alignment & Smooth Idle)</span>
                  </label>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1.5rem', borderTop: '1px solid var(--border-color)', paddingTop: '1rem' }}>
                  <button type="button" onClick={() => setWorkflowStep(2)} className="btn btn-secondary">
                    Back
                  </button>

                  <button
                    type="button"
                    onClick={() => setWorkflowStep(4)}
                    className="btn btn-primary"
                    style={{ background: 'var(--accent-success)', borderColor: 'var(--accent-success)' }}
                  >
                    Proceed to Step 4: Final Invoicing <ArrowRight size={15} />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 4: FINAL COMPLETION & INVOICE GENERATION */}
            {workflowStep === 4 && (
              <div>
                <h4 style={{ marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <FileText size={18} color="var(--accent-success)" /> Step 4: Complete Job & Generate Billing Invoice
                </h4>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '1.25rem' }}>
                  Enter verified odometer reading, parts installed, and labor hours to certify the vehicle service.
                </p>

                <form onSubmit={handleCompleteService}>
                  <div className="form-group">
                    <label className="form-label">Verified Odometer Mileage (km)</label>
                    <input
                      type="number"
                      className="form-input"
                      value={completionForm.mileage}
                      onChange={(e) => setCompletionForm({ ...completionForm, mileage: parseInt(e.target.value) || 0 })}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Parts & Materials Used</label>
                    <input
                      type="text"
                      className="form-input"
                      value={completionForm.partsUsed}
                      onChange={(e) => setCompletionForm({ ...completionForm, partsUsed: e.target.value })}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Actual Labor Hours</label>
                    <input
                      type="number"
                      step="0.5"
                      className="form-input"
                      value={completionForm.laborHours}
                      onChange={(e) => setCompletionForm({ ...completionForm, laborHours: parseFloat(e.target.value) || 0 })}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Technician Final Report Notes (For Customer)</label>
                    <textarea
                      className="form-textarea"
                      rows="3"
                      value={completionForm.technicianNotes}
                      onChange={(e) => setCompletionForm({ ...completionForm, technicianNotes: e.target.value })}
                    ></textarea>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1.5rem', borderTop: '1px solid var(--border-color)', paddingTop: '1rem' }}>
                    <button type="button" onClick={() => setWorkflowStep(3)} className="btn btn-secondary">
                      Back to Quality Check
                    </button>

                    <button
                      type="submit"
                      disabled={submittingAction}
                      className="btn btn-primary"
                      style={{ background: 'var(--accent-success)', borderColor: 'var(--accent-success)', padding: '0.6rem 1.25rem' }}
                    >
                      <CheckCircle size={16} /> Certify Service & Generate Invoice
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 2. ENTER WAITING / DELAY REASON MODAL (SENT TO CUSTOMER) */}
      {/* ======================================================== */}
      {waitingModalAppt && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(5px)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 120, padding: '1rem' }}>
          <div className="glass-panel" style={{ width: '100%', maxWidth: '520px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1rem' }}>
              <div style={{ background: '#fff7ed', padding: '0.5rem', borderRadius: '50%', color: '#ea580c' }}>
                <Clock size={24} />
              </div>
              <div>
                <h3 style={{ margin: 0, fontSize: '1.2rem' }}>
                  Put Service #{waitingModalAppt.id} on Waiting
                </h3>
                <p style={{ margin: '0.2rem 0 0 0', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                  This reason will be instantly dispatched to the car customer's dashboard
                </p>
              </div>
            </div>

            <form onSubmit={handleSaveWaitingReason}>
              <div className="form-group">
                <label className="form-label">Waiting Category</label>
                <select
                  className="form-select"
                  value={waitingCategory}
                  onChange={(e) => setWaitingCategory(e.target.value)}
                >
                  <option value="WAITING_PARTS">Waiting for Parts / Materials Delivery</option>
                  <option value="WAITING_APPROVAL">Waiting for Customer Approval / Confirmation</option>
                  <option value="ON_HOLD">Garage Bay / Equipment Hold</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Reason for Delay / Waiting (Visible to Customer)</label>
                <textarea
                  className="form-textarea"
                  rows="3"
                  placeholder="e.g. Waiting for original brake pads delivery from warehouse. Estimated arrival: 30 minutes."
                  value={waitingReason}
                  onChange={(e) => setWaitingReason(e.target.value)}
                  required
                ></textarea>
                <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '0.35rem' }}>
                  💡 This reason will be prominently displayed on the customer's portal under their vehicle's service history.
                </p>
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.5rem', borderTop: '1px solid var(--border-color)', paddingTop: '1rem' }}>
                <button
                  type="button"
                  onClick={() => setWaitingModalAppt(null)}
                  className="btn btn-secondary"
                  style={{ flex: 1 }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingAction}
                  className="btn btn-primary"
                  style={{ flex: 2, background: '#ea580c', borderColor: '#ea580c' }}
                >
                  <Clock size={16} /> Send Waiting Notice to Customer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
