import React, { useState, useEffect, useContext, useRef } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Header } from '../components/Header';
import API from '../api/axios';
import { findValidCoupon, markCouponUsed } from '../utils/customerCareStore';
import {
  Calendar,
  Clock,
  Wrench,
  AlertTriangle,
  CheckCircle,
  CreditCard,
  Building2,
  Smartphone,
  QrCode,
  ShieldCheck,
  Zap,
  Fuel,
  ArrowRight,
  ArrowLeft,
  Package,
  Layers,
  Timer,
  AlertCircle
} from 'lucide-react';

// ================================================================
// FUEL-SEGREGATED SERVICES CATALOG IN RUPEES & SIMPLE WORDS
// ================================================================
export const SERVICE_CATALOG = {
  Petrol: {
    single: [
      { id: 'P-OIL', name: 'Engine Oil Change', time: '45 mins', price: 1499, desc: 'Fresh engine oil and new oil filter replacement.' },
      { id: 'P-SPARK', name: 'Spark Plug Change', time: '30 mins', price: 899, desc: 'New spark plugs for easy engine start and better mileage.' },
      { id: 'P-BRAKE', name: 'Brake Service', time: '40 mins', price: 1199, desc: 'Front and rear brake pads cleaning and brake fluid top-up.' },
      { id: 'P-FILTER', name: 'Air Filter Cleaning', time: '20 mins', price: 499, desc: 'Engine air filter and AC cabin air filter cleaning.' },
      { id: 'P-SAFETY', name: 'General Car Check', time: '35 mins', price: 799, desc: 'Complete check of battery, lights, fluids, and safety.' },
      { id: 'P-ALIGN', name: 'Wheel Alignment', time: '30 mins', price: 699, desc: 'Tire alignment and wheel balancing for smooth drive.' }
    ],
    combo: [
      {
        id: 'P-COMBO-BASIC',
        name: 'Basic Petrol Service',
        tag: 'SAVE ₹500',
        price: 2499,
        originalPrice: 2999,
        desc: 'Routine maintenance: Oil change, Air filter, and General Car Check.',
        services: ['Engine Oil Change', 'Air Filter Cleaning', 'General Car Check']
      },
      {
        id: 'P-COMBO-FULL',
        name: 'Full Petrol Service',
        tag: 'BEST VALUE - SAVE ₹1,200',
        price: 4299,
        originalPrice: 5499,
        desc: 'Complete service: Oil + Spark Plugs + Brakes + Wheel Alignment + Car Wash.',
        services: ['Engine Oil Change', 'Spark Plug Change', 'Brake Service', 'Wheel Alignment', 'General Car Check', 'Car Wash']
      }
    ]
  },
  Diesel: {
    single: [
      { id: 'D-OIL', name: 'Diesel Oil Change', time: '50 mins', price: 1999, desc: 'Fresh diesel engine oil and new oil filter.' },
      { id: 'D-FUEL', name: 'Fuel Filter Change', time: '35 mins', price: 1199, desc: 'New fuel filter to protect pump and clean diesel flow.' },
      { id: 'D-TURBO', name: 'Engine & Turbo Check', time: '40 mins', price: 1499, desc: 'Check turbo boost pressure and exhaust system.' },
      { id: 'D-INJECT', name: 'Fuel Injector Cleaning', time: '35 mins', price: 1299, desc: 'Clean injectors for smooth power and better pickup.' },
      { id: 'D-BRAKE', name: 'Brake Service', time: '45 mins', price: 1399, desc: 'Front and rear brake pads cleaning and disc check.' },
      { id: 'D-DPF', name: 'Smoke & Pollution Check', time: '30 mins', price: 799, desc: 'Exhaust smoke test and pollution level check.' }
    ],
    combo: [
      {
        id: 'D-COMBO-BASIC',
        name: 'Basic Diesel Service',
        tag: 'SAVE ₹700',
        price: 3299,
        originalPrice: 3999,
        desc: 'Essential care: Diesel oil, Fuel filter, and Car Check.',
        services: ['Diesel Oil Change', 'Fuel Filter Change', 'General Car Check', 'Fluids Top-Up']
      },
      {
        id: 'D-COMBO-FULL',
        name: 'Full Diesel Service',
        tag: 'BEST VALUE - SAVE ₹1,600',
        price: 5899,
        originalPrice: 7499,
        desc: 'Complete diesel care: Oil + Fuel Filter + Engine Check + Injectors + Brakes.',
        services: ['Diesel Oil Change', 'Fuel Filter Change', 'Engine & Turbo Check', 'Fuel Injector Cleaning', 'Brake Service', 'Car Wash']
      }
    ]
  },
  Electric: {
    single: [
      { id: 'EV-BATT', name: 'Battery Health Check', time: '40 mins', price: 1299, desc: 'EV main battery health and voltage test.' },
      { id: 'EV-MOTOR', name: 'Electric Motor Check', time: '40 mins', price: 1199, desc: 'Motor cooling and wiring safety inspection.' },
      { id: 'EV-REGEN', name: 'Brake System Service', time: '35 mins', price: 999, desc: 'Brake fluid, brake pads, and regen braking check.' },
      { id: 'EV-HEPA', name: 'AC Filter Cleaning', time: '20 mins', price: 699, desc: 'Clean AC filter replacement for fresh cabin air.' },
      { id: 'EV-TIRE', name: 'Tire Rotation', time: '30 mins', price: 699, desc: 'Tire rotation and pressure balancing.' },
      { id: 'EV-CHARGE', name: 'Charging Port Check', time: '25 mins', price: 799, desc: 'Charging port socket and cable test.' }
    ],
    combo: [
      {
        id: 'EV-COMBO-BASIC',
        name: 'Basic EV Service',
        tag: 'SAVE ₹500',
        price: 2499,
        originalPrice: 2999,
        desc: 'Regular check: Battery test, AC filter, and Brake check.',
        services: ['Battery Health Check', 'AC Filter Cleaning', 'Brake System Service', 'Charging Port Check']
      },
      {
        id: 'EV-COMBO-FULL',
        name: 'Full EV Service',
        tag: 'BEST VALUE - SAVE ₹1,200',
        price: 4499,
        originalPrice: 5699,
        desc: 'Complete EV care: Battery + Motor + Brakes + Charging + Tires + Car Wash.',
        services: ['Battery Health Check', 'Electric Motor Check', 'Brake System Service', 'Charging Port Check', 'Tire Rotation', 'AC Filter Cleaning', 'Car Wash']
      }
    ]
  }
};

export const BookService = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  // Step 1: Services & Scheduling | Step 2: Payment Gateway
  const [currentStep, setCurrentStep] = useState(1);

  // Customer vehicles
  const [vehicles, setVehicles] = useState([]);
  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const [fuelMode, setFuelMode] = useState('Petrol'); // 'Petrol' | 'Diesel' | 'Electric'

  // Service selections
  const [selectedSingleServices, setSelectedSingleServices] = useState([]);
  const [selectedCombo, setSelectedCombo] = useState(null);

  // Booking schedule details
  const [scheduleData, setScheduleData] = useState({
    serviceDate: new Date().toISOString().split('T')[0],
    startTime: '10:00',
    endTime: '11:30',
    serviceBay: 'Bay-1',
    notes: '',
  });

  // Payment Gateway states
  const [paymentOption, setPaymentOption] = useState('card'); // 'card' | 'netbanking' | 'upi' | 'qr'
  const [qrGenerated, setQrGenerated] = useState(false);

  // 2 minutes 50 seconds Countdown Timer (170 seconds)
  const [secondsRemaining, setSecondsRemaining] = useState(170);
  const [timerActive, setTimerActive] = useState(false);
  const timerRef = useRef(null);

  // Form states
  const [cardDetails, setCardDetails] = useState({
    number: '4532 •••• •••• 8821',
    name: user?.name || 'Customer Name',
    expiry: '09/28',
    cvv: '554'
  });
  const [selectedBank, setSelectedBank] = useState('HDFC Bank');
  const [upiId, setUpiId] = useState(`${user?.email?.split('@')[0] || 'customer'}@okhdfcbank`);

  // Submission & Modal states
  const [processingPayment, setProcessingPayment] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [successBookingData, setSuccessBookingData] = useState(null);
  const [error, setError] = useState('');
  const [searchParams] = useSearchParams();
  const [couponCodeInput, setCouponCodeInput] = useState(() => searchParams.get('coupon') || '');
  const [appliedCoupon, setAppliedCoupon] = useState(() => {
    const paramCode = searchParams.get('coupon');
    return paramCode ? findValidCoupon(paramCode) : null;
  });

  useEffect(() => {
    fetchVehicles();
  }, [user]);

  // When step 2 is entered, activate the 2:50 timer
  useEffect(() => {
    if (currentStep === 2) {
      setSecondsRemaining(170);
      setTimerActive(true);
      setQrGenerated(false);
    } else {
      setTimerActive(false);
      if (timerRef.current) clearInterval(timerRef.current);
    }
  }, [currentStep]);

  // Countdown timer effect
  useEffect(() => {
    if (!timerActive) return;

    timerRef.current = setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          handlePaymentTimeout();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [timerActive]);

  // Handle Payment Timeout (Timer reached 0:00)
  const handlePaymentTimeout = async () => {
    setTimerActive(false);
    setProcessingPayment(false);

    // Record the failed payment in record-service
    try {
      const vehicleId = selectedVehicle ? selectedVehicle.id : (vehicles[0]?.id || 1);
      const serviceName = selectedCombo ? selectedCombo.name : (selectedSingleServices[0]?.name || 'Auto Service');

      await API.post('/records', {
        vehicleId: vehicleId,
        serviceDate: scheduleData.serviceDate,
        serviceType: serviceName,
        description: `Payment Session Expired: User failed to complete payment within the 2:50 time limit. Mode: ${paymentOption.toUpperCase()}`,
        status: 'PAYMENT_FAILED',
        laborHours: 0,
        partsUsed: 'None',
        technicianNotes: 'Auto-cancelled by Payment Gateway Timer (2:50 timeout).'
      });
    } catch (err) {
      console.error('Failed to log payment timeout record:', err);
    }

    // Return to step 1 and display error alert
    setCurrentStep(1);
    setError('Payment session expired! The 2 minutes 50 seconds time limit was exceeded and your booking was cancelled. A failed attempt has been logged in your Service History.');
  };

  const fetchVehicles = async () => {
    try {
      const res = await API.get(`/vehicles/customer/${user.id}`);
      const list = res.data || [];
      setVehicles(list);
      if (list.length > 0) {
        setSelectedVehicle(list[0]);
        matchFuelMode(list[0].fuelType);
      }
    } catch (err) {
      console.error('Failed to load customer vehicles:', err);
    }
  };

  const matchFuelMode = (vehicleFuel) => {
    if (!vehicleFuel) return;
    const lower = vehicleFuel.toLowerCase();
    if (lower.includes('electric') || lower.includes('ev')) {
      setFuelMode('Electric');
    } else if (lower.includes('diesel')) {
      setFuelMode('Diesel');
    } else {
      setFuelMode('Petrol');
    }
  };

  const handleVehicleSelect = (vehicleId) => {
    const v = vehicles.find((item) => String(item.id) === String(vehicleId));
    if (v) {
      setSelectedVehicle(v);
      matchFuelMode(v.fuelType);
      setSelectedSingleServices([]);
      setSelectedCombo(null);
    }
  };

  const handleFuelPillClick = (mode) => {
    setFuelMode(mode);
    setSelectedSingleServices([]);
    setSelectedCombo(null);
  };

  const toggleSingleService = (srv) => {
    if (selectedSingleServices.some((s) => s.id === srv.id)) {
      setSelectedSingleServices(selectedSingleServices.filter((s) => s.id !== srv.id));
    } else {
      setSelectedSingleServices([...selectedSingleServices, srv]);
    }
  };

  const selectComboPackage = (combo) => {
    if (selectedCombo?.id === combo.id) {
      setSelectedCombo(null);
    } else {
      setSelectedCombo(combo);
    }
  };

  // Pricing calculations in Rupees
  const singleServicesTotal = selectedSingleServices.reduce((acc, curr) => acc + curr.price, 0);
  const comboTotal = selectedCombo ? selectedCombo.price : 0;
  const subtotal = singleServicesTotal + comboTotal;
  const workshopServiceCharge = subtotal > 0 ? 250 : 0;
  const taxAmount = (subtotal + workshopServiceCharge) * 0.18;
  const rawTotal = Math.round(subtotal + workshopServiceCharge + taxAmount);
  const couponDiscount = appliedCoupon ? Math.min(rawTotal, appliedCoupon.amount) : 0;
  const grandTotal = Math.max(0, rawTotal - couponDiscount);

  // Validation before going to Step 2 (Payment)
  const handleProceedToPayment = (e) => {
    e.preventDefault();
    setError('');

    if (!selectedVehicle) {
      setError('Please select a vehicle from your registered fleet.');
      return;
    }
    if (selectedSingleServices.length === 0 && !selectedCombo) {
      setError('Please select at least one Single Service or a Combination Package.');
      return;
    }
    if (!scheduleData.serviceDate) {
      setError('Please select a valid service date.');
      return;
    }

    setCurrentStep(2);
  };

  // On-demand QR generator handler
  const handleGenerateQR = () => {
    setQrGenerated(true);
  };

  // Execute payment & complete booking
  const handleCompleteBooking = async (e) => {
    e.preventDefault();
    if (grandTotal <= 0 && !appliedCoupon) return;

    setProcessingPayment(true);
    setError('');

    try {
      const activeServiceName = selectedCombo
        ? `${selectedCombo.name} (${fuelMode})`
        : selectedSingleServices.map((s) => s.name).join(', ');

      // 1. Create Appointment in booking-service
      const apptRes = await API.post('/bookings/appointments', {
        customerId: user.id,
        vehicleId: selectedVehicle.id,
        serviceType: activeServiceName,
        serviceDate: scheduleData.serviceDate,
        startTime: `${scheduleData.startTime}:00`,
        endTime: `${scheduleData.endTime}:00`,
        serviceBay: scheduleData.serviceBay,
        status: 'CONFIRMED',
        notes: scheduleData.notes || `Paid via ${paymentOption.toUpperCase()} - Fuel Mode: ${fuelMode}`,
      });

      const appointment = apptRes.data;

      // 2. Create Invoice in billing-service
      const invoiceNumber = 'INV-' + Math.floor(100000 + Math.random() * 900000);
      try {
        await API.post('/billing/invoices', {
          invoiceNumber: invoiceNumber,
          customerId: user.id,
          vehicleId: selectedVehicle.id,
          appointmentId: appointment.id,
          invoiceDate: scheduleData.serviceDate,
          laborCost: Math.round(subtotal * 0.6),
          partsCost: Math.round(subtotal * 0.4),
          serviceCharge: workshopServiceCharge,
          tax: Math.round(taxAmount),
          discount: selectedCombo ? (selectedCombo.originalPrice - selectedCombo.price) : 0,
          totalAmount: grandTotal,
          paymentStatus: 'PAID'
        });
      } catch (invErr) {
        console.warn('Invoice registration log:', invErr);
      }

      // 3. Create Service Record in record-service (CONFIRMED)
      const txnRef = 'TXN-' + Math.floor(10000000 + Math.random() * 90000000);
      try {
        await API.post('/records', {
          vehicleId: selectedVehicle.id,
          appointmentId: appointment.id,
          serviceDate: scheduleData.serviceDate,
          serviceType: activeServiceName,
          description: `Booking Confirmed & Paid: ₹${grandTotal.toLocaleString('en-IN')} via ${paymentOption.toUpperCase()}. Txn Ref: ${txnRef}`,
          partsUsed: selectedCombo ? selectedCombo.services.join(', ') : selectedSingleServices.map(s => s.name).join(', '),
          laborHours: 1.5,
          technicianNotes: `Allocated to ${scheduleData.serviceBay}. Customer: ${user.name}`,
          status: 'CONFIRMED'
        });
      } catch (recErr) {
        console.warn('Record registration log:', recErr);
      }

      // Stop timer and trigger success modal
      if (appliedCoupon) {
        markCouponUsed(appliedCoupon.code);
      }
      setTimerActive(false);
      setSuccessBookingData({
        appointmentId: appointment.id,
        invoiceNumber,
        txnRef,
        serviceBay: scheduleData.serviceBay,
        serviceDate: scheduleData.serviceDate,
        timeSlot: `${scheduleData.startTime} - ${scheduleData.endTime}`,
        vehicle: `${selectedVehicle.make} ${selectedVehicle.model} (${selectedVehicle.registrationNumber})`,
        serviceName: activeServiceName,
        rawTotal,
        gstAmount: Math.round(taxAmount),
        couponCode: appliedCoupon ? appliedCoupon.code : null,
        couponDiscount,
        totalPaid: grandTotal,
        paymentMethod: paymentOption.toUpperCase()
      });

      setShowSuccessModal(true);
    } catch (err) {
      if (err.response?.status === 409) {
        setError(err.response?.data?.message || 'Selected service bay is already booked for the selected time window. Please choose another slot.');
        setCurrentStep(1);
      } else {
        setError(err.response?.data?.message || 'Failed to complete booking payment.');
      }
    } finally {
      setProcessingPayment(false);
    }
  };

  // Format seconds to mm:ss
  const formatTimer = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const currentCatalog = SERVICE_CATALOG[fuelMode] || SERVICE_CATALOG.Petrol;

  return (
    <div>
      <Header title="Book Service Bay & Interactive Checkout" />

      {error && (
        <div className="alert-error" style={{ marginBottom: '1.5rem' }}>
          <AlertTriangle size={20} />
          <span>{error}</span>
        </div>
      )}

      {/* STEP PROGRESS BAR */}
      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', background: '#ffffff', border: '1px solid var(--border-color)', padding: '0.6rem 1.5rem', borderRadius: '9999px', boxShadow: 'var(--shadow-sm)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: currentStep === 1 ? 'var(--accent-primary)' : 'var(--accent-success)', fontWeight: 700 }}>
            <span style={{ width: '26px', height: '26px', borderRadius: '50%', background: currentStep === 1 ? 'var(--accent-primary)' : 'var(--accent-success)', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.85rem' }}>1</span>
            <span>1. Select Services & Bay</span>
          </div>

          <div style={{ width: '40px', height: '2px', background: currentStep === 2 ? 'var(--accent-primary)' : 'var(--border-color)' }} />

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: currentStep === 2 ? 'var(--accent-primary)' : 'var(--text-muted)', fontWeight: currentStep === 2 ? 700 : 500 }}>
            <span style={{ width: '26px', height: '26px', borderRadius: '50%', background: currentStep === 2 ? 'var(--accent-primary)' : '#e2e8f0', color: currentStep === 2 ? '#ffffff' : 'var(--text-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.85rem' }}>2</span>
            <span>2. Payment Option & Confirm</span>
          </div>
        </div>
      </div>

      {/* ======================================================== */}
      {/* STEP 1: SERVICE SELECTION & FUEL SEGREGATION */}
      {/* ======================================================== */}
      {currentStep === 1 && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '1.5rem', alignItems: 'start' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            
            {/* Vehicle Selection & Fuel Mode Bar */}
            <div className="glass-panel" style={{ padding: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                  <h3 style={{ margin: 0, fontSize: '1.15rem' }}>1. Select Your Vehicle</h3>
                  <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                    Services automatically configure to your car's powertrain
                  </p>
                </div>

                {/* Fuel Mode Switcher Pills */}
                <div style={{ display: 'flex', gap: '0.4rem', background: 'var(--bg-primary)', padding: '0.35rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
                  <button
                    type="button"
                    onClick={() => handleFuelPillClick('Petrol')}
                    style={{
                      border: 'none',
                      background: fuelMode === 'Petrol' ? '#ffffff' : 'transparent',
                      color: fuelMode === 'Petrol' ? 'var(--accent-primary)' : 'var(--text-secondary)',
                      padding: '0.35rem 0.75rem',
                      borderRadius: 'var(--radius-sm)',
                      fontWeight: 700,
                      fontSize: '0.8rem',
                      cursor: 'pointer',
                      boxShadow: fuelMode === 'Petrol' ? 'var(--shadow-sm)' : 'none'
                    }}
                  >
                    ⛽ Petrol
                  </button>
                  <button
                    type="button"
                    onClick={() => handleFuelPillClick('Diesel')}
                    style={{
                      border: 'none',
                      background: fuelMode === 'Diesel' ? '#ffffff' : 'transparent',
                      color: fuelMode === 'Diesel' ? '#b45309' : 'var(--text-secondary)',
                      padding: '0.35rem 0.75rem',
                      borderRadius: 'var(--radius-sm)',
                      fontWeight: 700,
                      fontSize: '0.8rem',
                      cursor: 'pointer',
                      boxShadow: fuelMode === 'Diesel' ? 'var(--shadow-sm)' : 'none'
                    }}
                  >
                    🛢️ Diesel
                  </button>
                  <button
                    type="button"
                    onClick={() => handleFuelPillClick('Electric')}
                    style={{
                      border: 'none',
                      background: fuelMode === 'Electric' ? '#ffffff' : 'transparent',
                      color: fuelMode === 'Electric' ? 'var(--accent-success)' : 'var(--text-secondary)',
                      padding: '0.35rem 0.75rem',
                      borderRadius: 'var(--radius-sm)',
                      fontWeight: 700,
                      fontSize: '0.8rem',
                      cursor: 'pointer',
                      boxShadow: fuelMode === 'Electric' ? 'var(--shadow-sm)' : 'none'
                    }}
                  >
                    ⚡ EV / Electric
                  </button>
                </div>
              </div>

              {vehicles.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '1.5rem', background: 'var(--bg-primary)', borderRadius: 'var(--radius-md)' }}>
                  <p style={{ margin: '0 0 1rem 0', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                    No registered vehicles found in your garage profile.
                  </p>
                  <Link to="/vehicles" className="btn btn-primary">
                    Register Vehicle First
                  </Link>
                </div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '0.75rem' }}>
                  {vehicles.map((v) => {
                    const isSelected = selectedVehicle?.id === v.id;
                    return (
                      <div
                        key={v.id}
                        onClick={() => handleVehicleSelect(v.id)}
                        style={{
                          border: isSelected ? '2px solid var(--accent-primary)' : '1px solid var(--border-color)',
                          background: isSelected ? 'var(--accent-blue-subtle)' : '#ffffff',
                          padding: '0.85rem 1rem',
                          borderRadius: 'var(--radius-md)',
                          cursor: 'pointer',
                          transition: 'var(--transition)'
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                          <div>
                            <div style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--text-primary)' }}>{v.make} {v.model}</div>
                            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{v.registrationNumber}</div>
                          </div>
                          <span
                            className="status-badge"
                            style={{
                              padding: '0.2rem 0.5rem',
                              fontSize: '0.7rem',
                              background: v.fuelType === 'Electric' ? '#ecfdf5' : v.fuelType === 'Diesel' ? '#fef3c7' : '#eff6ff',
                              color: v.fuelType === 'Electric' ? '#047857' : v.fuelType === 'Diesel' ? '#b45309' : '#1d4ed8'
                            }}
                          >
                            {v.fuelType}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* COMBINATION PACKAGES (ALL-IN-ONE BUNDLES) */}
            <div className="glass-panel" style={{ padding: '1.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1rem' }}>
                <Package size={20} color="var(--accent-primary)" />
                <h3 style={{ margin: 0, fontSize: '1.15rem' }}>Service Combo Packages ({fuelMode})</h3>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem' }}>
                {currentCatalog.combo.map((combo) => {
                  const isSelected = selectedCombo?.id === combo.id;
                  return (
                    <div
                      key={combo.id}
                      onClick={() => selectComboPackage(combo)}
                      style={{
                        border: isSelected ? '2px solid var(--accent-primary)' : '1px solid var(--border-color)',
                        background: isSelected ? 'var(--accent-blue-subtle)' : '#ffffff',
                        padding: '1.25rem',
                        borderRadius: 'var(--radius-md)',
                        cursor: 'pointer',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        boxShadow: isSelected ? 'var(--shadow-card-hover)' : 'var(--shadow-card)',
                        transition: 'var(--transition)'
                      }}
                    >
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                          <span style={{ fontSize: '0.75rem', fontWeight: 800, background: '#eff6ff', color: 'var(--accent-primary)', padding: '0.25rem 0.6rem', borderRadius: '4px', border: '1px solid var(--accent-blue-border)' }}>
                            {combo.tag}
                          </span>
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => {}}
                            style={{ width: '18px', height: '18px', accentColor: 'var(--accent-primary)', cursor: 'pointer' }}
                          />
                        </div>

                        <h4 style={{ margin: '0.25rem 0', fontSize: '1.1rem', color: 'var(--text-primary)' }}>{combo.name}</h4>
                        <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', margin: '0 0 0.85rem 0' }}>{combo.desc}</p>

                        <div style={{ borderTop: '1px dashed var(--border-color)', paddingTop: '0.75rem', marginBottom: '0.75rem' }}>
                          <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-primary)', display: 'block', marginBottom: '0.35rem' }}>Included Services:</span>
                          <ul style={{ margin: 0, paddingLeft: '1.2rem', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                            {combo.services.map((s, i) => (
                              <li key={i} style={{ marginBottom: '0.2rem' }}>{s}</li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', paddingTop: '0.5rem', borderTop: '1px solid var(--border-color)' }}>
                        <div>
                          <span style={{ textDecoration: 'line-through', color: 'var(--text-muted)', fontSize: '0.85rem', marginRight: '0.4rem' }}>
                            ₹{combo.originalPrice.toLocaleString('en-IN')}
                          </span>
                          <span style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--accent-primary)' }}>
                            ₹{combo.price.toLocaleString('en-IN')}
                          </span>
                        </div>
                        <span style={{ fontSize: '0.8rem', fontWeight: 700, color: isSelected ? 'var(--accent-primary)' : 'var(--text-secondary)' }}>
                          {isSelected ? '✓ Selected' : '+ Select Combo'}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* SINGLE SERVICES CATALOG */}
            <div className="glass-panel" style={{ padding: '1.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1rem' }}>
                <Layers size={20} color="var(--accent-primary)" />
                <h3 style={{ margin: 0, fontSize: '1.15rem' }}>Individual Services ({fuelMode})</h3>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '0.75rem' }}>
                {currentCatalog.single.map((srv) => {
                  const isChecked = selectedSingleServices.some((s) => s.id === srv.id);
                  return (
                    <div
                      key={srv.id}
                      onClick={() => toggleSingleService(srv)}
                      style={{
                        border: isChecked ? '2px solid var(--accent-primary)' : '1px solid var(--border-color)',
                        background: isChecked ? 'var(--accent-blue-subtle)' : '#ffffff',
                        padding: '1rem',
                        borderRadius: 'var(--radius-md)',
                        cursor: 'pointer',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        transition: 'var(--transition)'
                      }}
                    >
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                          <h4 style={{ margin: '0 0 0.35rem 0', fontSize: '0.98rem', color: 'var(--text-primary)' }}>{srv.name}</h4>
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => {}}
                            style={{ width: '16px', height: '16px', accentColor: 'var(--accent-primary)', cursor: 'pointer' }}
                          />
                        </div>
                        <p style={{ margin: '0 0 0.5rem 0', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{srv.desc}</p>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>⏱ Est. {srv.time}</div>
                      </div>

                      <div style={{ marginTop: '0.75rem', paddingTop: '0.5rem', borderTop: '1px dashed var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                          ₹{srv.price.toLocaleString('en-IN')}
                        </span>
                        <span style={{ fontSize: '0.75rem', fontWeight: 600, color: isChecked ? 'var(--accent-primary)' : 'var(--text-secondary)' }}>
                          {isChecked ? '✓ Added' : '+ Add'}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* SCHEDULE & SERVICE BAY SELECTION */}
            <div className="glass-panel" style={{ padding: '1.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1rem' }}>
                <Calendar size={20} color="var(--accent-primary)" />
                <h3 style={{ margin: 0, fontSize: '1.15rem' }}>Select Service Date & Bay</h3>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Service Date *</label>
                  <input
                    type="date"
                    className="form-input"
                    value={scheduleData.serviceDate}
                    onChange={(e) => setScheduleData({ ...scheduleData, serviceDate: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Start Time *</label>
                  <input
                    type="time"
                    className="form-input"
                    value={scheduleData.startTime}
                    onChange={(e) => setScheduleData({ ...scheduleData, startTime: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">End Time *</label>
                  <input
                    type="time"
                    className="form-input"
                    value={scheduleData.endTime}
                    onChange={(e) => setScheduleData({ ...scheduleData, endTime: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Service Bay *</label>
                  <select
                    className="form-select"
                    value={scheduleData.serviceBay}
                    onChange={(e) => setScheduleData({ ...scheduleData, serviceBay: e.target.value })}
                  >
                    <option value="Bay-1">Bay-1 (General Service Bay)</option>
                    <option value="Bay-2">Bay-2 (Heavy Diesel Bay)</option>
                    <option value="Bay-3">Bay-3 (EV Specialist Bay)</option>
                    <option value="Bay-4">Bay-4 (Quick Service Bay)</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Additional Instructions / Notes (Optional)</label>
                <textarea
                  className="form-input"
                  rows="2"
                  placeholder="e.g. Check brake noise, AC cooling issue, tire vibration..."
                  value={scheduleData.notes}
                  onChange={(e) => setScheduleData({ ...scheduleData, notes: e.target.value })}
                />
              </div>
            </div>
          </div>

          {/* STICKY LIVE PRICING SUMMARY PANEL */}
          <div
            style={{
              position: 'sticky',
              top: '1.5rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '1.25rem'
            }}
          >
            <div className="glass-panel" style={{ padding: '1.5rem', background: '#ffffff' }}>
              <h3 style={{ margin: '0 0 1rem 0', fontSize: '1.15rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem' }}>
                Service Bill Summary
              </h3>

              {selectedVehicle && (
                <div style={{ background: 'var(--bg-primary)', padding: '0.75rem', borderRadius: 'var(--radius-sm)', marginBottom: '1rem', fontSize: '0.825rem' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Selected Car:</span>
                  <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{selectedVehicle.make} {selectedVehicle.model}</div>
                  <span style={{ color: 'var(--accent-primary)', fontWeight: 600 }}>{selectedVehicle.registrationNumber} ({fuelMode})</span>
                </div>
              )}

              {/* Itemized list */}
              <div style={{ fontSize: '0.85rem', marginBottom: '1.25rem' }}>
                {selectedCombo && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', color: 'var(--text-primary)' }}>
                    <span>📦 {selectedCombo.name}</span>
                    <strong>₹{selectedCombo.price.toLocaleString('en-IN')}</strong>
                  </div>
                )}

                {selectedSingleServices.map((s) => (
                  <div key={s.id} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem', color: 'var(--text-secondary)' }}>
                    <span>• {s.name}</span>
                    <span>₹{s.price.toLocaleString('en-IN')}</span>
                  </div>
                ))}

                {selectedSingleServices.length === 0 && !selectedCombo && (
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', fontStyle: 'italic', margin: '0.5rem 0' }}>
                    No services selected yet. Choose Single Services or a Combo Package.
                  </p>
                )}

                <div style={{ borderTop: '1px dashed var(--border-color)', paddingTop: '0.75rem', marginTop: '0.75rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.35rem', color: 'var(--text-secondary)' }}>
                    <span>Subtotal:</span>
                    <span>₹{subtotal.toLocaleString('en-IN')}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.35rem', color: 'var(--text-secondary)' }}>
                    <span>Workshop Service Charge:</span>
                    <span>₹{workshopServiceCharge.toLocaleString('en-IN')}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.35rem', color: 'var(--text-secondary)' }}>
                    <span>GST (18%):</span>
                    <span>₹{Math.round(taxAmount).toLocaleString('en-IN')}</span>
                  </div>
                  {appliedCoupon && (
                    <>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.45rem', paddingTop: '0.45rem', borderTop: '1px dashed var(--border-color)', fontWeight: 600, color: 'var(--text-primary)' }}>
                        <span>Selected Total Cost (incl. GST):</span>
                        <span>₹{rawTotal.toLocaleString('en-IN')}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.3rem', color: '#047857', fontWeight: 700 }}>
                        <span>🎟️ Coupon ({appliedCoupon.code}):</span>
                        <span>- ₹{couponDiscount.toLocaleString('en-IN')}</span>
                      </div>
                    </>
                  )}
                </div>

                <div style={{ borderTop: '2px solid var(--accent-primary)', paddingTop: '0.75rem', marginTop: '0.75rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontWeight: 800, fontSize: '1rem' }}>
                    {appliedCoupon ? 'Difference Payable:' : 'Total Payable:'}
                  </span>
                  <span style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--accent-primary)' }}>
                    ₹{grandTotal.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

              <button
                onClick={handleProceedToPayment}
                disabled={rawTotal <= 0}
                className="btn btn-primary"
                style={{ width: '100%', justifyContent: 'center', padding: '0.85rem', fontSize: '0.95rem' }}
              >
                <span>Proceed to Payment</span>
                <ArrowRight size={18} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* STEP 2: PAYMENT GATEWAY WITH 2:50 COUNTDOWN TIMER & ON-DEMAND QR */}
      {/* ======================================================== */}
      {currentStep === 2 && (
        <div style={{ maxWidth: '820px', margin: '0 auto' }}>
          
          {/* 2:50 COUNTDOWN TIMER BAR */}
          <div
            style={{
              background: secondsRemaining < 30 ? '#fef2f2' : secondsRemaining < 60 ? '#fffbeb' : '#eff6ff',
              border: `2px solid ${secondsRemaining < 30 ? '#ef4444' : secondsRemaining < 60 ? '#f59e0b' : 'var(--accent-primary)'}`,
              padding: '1rem 1.5rem',
              borderRadius: 'var(--radius-md)',
              marginBottom: '1.5rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              boxShadow: 'var(--shadow-sm)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{ background: '#ffffff', padding: '0.5rem', borderRadius: '50%', color: secondsRemaining < 30 ? '#ef4444' : 'var(--accent-primary)', display: 'flex' }}>
                <Timer size={24} />
              </div>
              <div>
                <h4 style={{ margin: 0, fontSize: '1rem', color: secondsRemaining < 30 ? '#991b1b' : 'var(--text-primary)' }}>
                  Complete Payment Before Session Timeout
                </h4>
                <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                  Strict 2:50 payment window. If timer reaches 0:00, booking will automatically cancel and log as failed.
                </p>
              </div>
            </div>

            <div style={{ textAlign: 'right' }}>
              <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-secondary)', display: 'block' }}>Time Remaining</span>
              <span style={{ fontSize: '1.85rem', fontWeight: 800, fontFamily: 'monospace', color: secondsRemaining < 30 ? '#dc2626' : secondsRemaining < 60 ? '#d97706' : 'var(--accent-primary)' }}>
                {formatTimer(secondsRemaining)}
              </span>
            </div>
          </div>

          {/* Payment Card & Form */}
          <div className="glass-panel" style={{ padding: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem', marginBottom: '1.5rem' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '1.25rem' }}>Select Payment Option</h3>
                <p style={{ margin: '0.2rem 0 0 0', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                  {appliedCoupon ? (
                    <>
                      Total Cost: <strong>₹{rawTotal.toLocaleString('en-IN')}</strong> (incl. ₹{Math.round(taxAmount).toLocaleString('en-IN')} GST) •{' '}
                      <span style={{ color: '#047857', fontWeight: 700 }}>
                        Coupon ({appliedCoupon.code}): -₹{couponDiscount.toLocaleString('en-IN')}
                      </span>{' '}
                      • Difference to Pay:{' '}
                      <strong style={{ color: 'var(--accent-primary)', fontSize: '1.15rem' }}>₹{grandTotal.toLocaleString('en-IN')}</strong>
                    </>
                  ) : (
                    <>
                      Total to Pay: <strong style={{ color: 'var(--accent-primary)', fontSize: '1.15rem' }}>₹{grandTotal.toLocaleString('en-IN')}</strong> for {selectedVehicle?.make} {selectedVehicle?.model}
                    </>
                  )}
                </p>
              </div>

              <button onClick={() => setCurrentStep(1)} className="btn btn-secondary" style={{ padding: '0.45rem 0.85rem', fontSize: '0.85rem' }}>
                <ArrowLeft size={16} /> Back to Services
              </button>
            </div>

            {/* 4 Payment Option Selector Tabs */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.6rem', marginBottom: '1.5rem' }}>
              <button
                type="button"
                onClick={() => setPaymentOption('card')}
                style={{
                  padding: '0.85rem 0.5rem',
                  borderRadius: 'var(--radius-md)',
                  border: paymentOption === 'card' ? '2px solid var(--accent-primary)' : '1px solid var(--border-color)',
                  background: paymentOption === 'card' ? 'var(--accent-blue-subtle)' : '#ffffff',
                  color: paymentOption === 'card' ? 'var(--accent-primary)' : 'var(--text-secondary)',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '0.4rem',
                  fontWeight: 700,
                  fontSize: '0.85rem'
                }}
              >
                <CreditCard size={22} />
                <span>Card</span>
              </button>

              <button
                type="button"
                onClick={() => setPaymentOption('netbanking')}
                style={{
                  padding: '0.85rem 0.5rem',
                  borderRadius: 'var(--radius-md)',
                  border: paymentOption === 'netbanking' ? '2px solid var(--accent-primary)' : '1px solid var(--border-color)',
                  background: paymentOption === 'netbanking' ? 'var(--accent-blue-subtle)' : '#ffffff',
                  color: paymentOption === 'netbanking' ? 'var(--accent-primary)' : 'var(--text-secondary)',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '0.4rem',
                  fontWeight: 700,
                  fontSize: '0.85rem'
                }}
              >
                <Building2 size={22} />
                <span>Net Banking</span>
              </button>

              <button
                type="button"
                onClick={() => setPaymentOption('upi')}
                style={{
                  padding: '0.85rem 0.5rem',
                  borderRadius: 'var(--radius-md)',
                  border: paymentOption === 'upi' ? '2px solid var(--accent-primary)' : '1px solid var(--border-color)',
                  background: paymentOption === 'upi' ? 'var(--accent-blue-subtle)' : '#ffffff',
                  color: paymentOption === 'upi' ? 'var(--accent-primary)' : 'var(--text-secondary)',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '0.4rem',
                  fontWeight: 700,
                  fontSize: '0.85rem'
                }}
              >
                <Smartphone size={22} />
                <span>UPI Apps</span>
              </button>

              <button
                type="button"
                onClick={() => setPaymentOption('qr')}
                style={{
                  padding: '0.85rem 0.5rem',
                  borderRadius: 'var(--radius-md)',
                  border: paymentOption === 'qr' ? '2px solid var(--accent-primary)' : '1px solid var(--border-color)',
                  background: paymentOption === 'qr' ? 'var(--accent-blue-subtle)' : '#ffffff',
                  color: paymentOption === 'qr' ? 'var(--accent-primary)' : 'var(--text-secondary)',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '0.4rem',
                  fontWeight: 700,
                  fontSize: '0.85rem'
                }}
              >
                <QrCode size={22} />
                <span>QR Code</span>
              </button>
            </div>

            <form onSubmit={handleCompleteBooking}>
              
              {/* OPTION 1: CREDIT / DEBIT CARD */}
              {paymentOption === 'card' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '1.5rem', background: 'var(--bg-primary)', padding: '1.5rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
                  <div>
                    <label className="form-label">Card Number</label>
                    <input
                      type="text"
                      className="form-input"
                      value={cardDetails.number}
                      onChange={(e) => setCardDetails({ ...cardDetails, number: e.target.value })}
                      placeholder="•••• •••• •••• ••••"
                      required
                    />
                  </div>
                  <div>
                    <label className="form-label">Cardholder Name</label>
                    <input
                      type="text"
                      className="form-input"
                      value={cardDetails.name}
                      onChange={(e) => setCardDetails({ ...cardDetails, name: e.target.value })}
                      placeholder="Name on card"
                      required
                    />
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                    <div>
                      <label className="form-label">Expiry (MM/YY)</label>
                      <input
                        type="text"
                        className="form-input"
                        value={cardDetails.expiry}
                        onChange={(e) => setCardDetails({ ...cardDetails, expiry: e.target.value })}
                        placeholder="MM/YY"
                        required
                      />
                    </div>
                    <div>
                      <label className="form-label">CVV / Security Code</label>
                      <input
                        type="password"
                        maxLength="4"
                        className="form-input"
                        value={cardDetails.cvv}
                        onChange={(e) => setCardDetails({ ...cardDetails, cvv: e.target.value })}
                        placeholder="•••"
                        required
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* OPTION 2: NET BANKING */}
              {paymentOption === 'netbanking' && (
                <div style={{ marginBottom: '1.5rem', background: 'var(--bg-primary)', padding: '1.5rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
                  <label className="form-label">Choose Your Bank</label>
                  <select
                    className="form-select"
                    value={selectedBank}
                    onChange={(e) => setSelectedBank(e.target.value)}
                  >
                    <option value="State Bank of India">State Bank of India (SBI)</option>
                    <option value="HDFC Bank">HDFC Bank</option>
                    <option value="ICICI Bank">ICICI Bank</option>
                    <option value="Axis Bank">Axis Bank</option>
                    <option value="Kotak Mahindra Bank">Kotak Mahindra Bank</option>
                    <option value="Punjab National Bank">Punjab National Bank</option>
                    <option value="Bank of Baroda">Bank of Baroda</option>
                  </select>
                  <p style={{ margin: '0.75rem 0 0 0', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                    You will authenticate securely with your bank portal.
                  </p>
                </div>
              )}

              {/* OPTION 3: UPI APPS */}
              {paymentOption === 'upi' && (
                <div style={{ marginBottom: '1.5rem', background: 'var(--bg-primary)', padding: '1.5rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
                  <label className="form-label">Enter UPI ID (VPA)</label>
                  <input
                    type="text"
                    className="form-input"
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    placeholder="mobile@upi / username@okhdfcbank"
                    required
                  />
                  <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.75rem', flexWrap: 'wrap' }}>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', alignSelf: 'center' }}>Supported Apps:</span>
                    <span className="status-badge" style={{ background: '#ffffff', color: '#16a34a', border: '1px solid #bbf7d0' }}>Google Pay</span>
                    <span className="status-badge" style={{ background: '#ffffff', color: '#6366f1', border: '1px solid #c7d2fe' }}>PhonePe</span>
                    <span className="status-badge" style={{ background: '#ffffff', color: '#0ea5e9', border: '1px solid #bae6fd' }}>Paytm</span>
                    <span className="status-badge" style={{ background: '#ffffff', color: '#f59e0b', border: '1px solid #fde68a' }}>BHIM UPI</span>
                  </div>
                </div>
              )}

              {/* OPTION 4: ON-DEMAND QR CODE GENERATOR */}
              {paymentOption === 'qr' && (
                <div style={{ marginBottom: '1.5rem', background: 'var(--bg-primary)', padding: '1.5rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', textAlign: 'center' }}>
                  {!qrGenerated ? (
                    <div style={{ padding: '1.5rem 0' }}>
                      <QrCode size={48} color="var(--text-muted)" style={{ margin: '0 auto 0.75rem' }} />
                      <h4 style={{ margin: '0 0 0.5rem 0', fontSize: '1rem', color: 'var(--text-primary)' }}>
                        Dynamic UPI QR Code
                      </h4>
                      <p style={{ margin: '0 auto 1.25rem', fontSize: '0.85rem', color: 'var(--text-secondary)', maxWidth: '360px' }}>
                        Click below to generate an instant payment QR code for ₹{grandTotal.toLocaleString('en-IN')}.
                      </p>
                      <button
                        type="button"
                        onClick={handleGenerateQR}
                        className="btn btn-primary"
                        style={{ padding: '0.6rem 1.4rem' }}
                      >
                        <QrCode size={18} /> Generate QR Code
                      </button>
                    </div>
                  ) : (
                    <div style={{ padding: '0.5rem 0' }}>
                      <div
                        style={{
                          width: '180px',
                          height: '180px',
                          background: '#ffffff',
                          border: '2px solid var(--accent-primary)',
                          borderRadius: 'var(--radius-md)',
                          margin: '0 auto 1rem',
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          justifyContent: 'center',
                          padding: '0.5rem',
                          boxShadow: 'var(--shadow-sm)'
                        }}
                      >
                        {/* High-visibility simulated QR code graphic */}
                        <svg viewBox="0 0 100 100" width="150" height="150">
                          <rect width="100" height="100" fill="#ffffff" />
                          <rect x="10" y="10" width="25" height="25" fill="#0f172a" />
                          <rect x="15" y="15" width="15" height="15" fill="#ffffff" />
                          <rect x="18" y="18" width="9" height="9" fill="#0f172a" />
                          <rect x="65" y="10" width="25" height="25" fill="#0f172a" />
                          <rect x="70" y="15" width="15" height="15" fill="#ffffff" />
                          <rect x="73" y="18" width="9" height="9" fill="#0f172a" />
                          <rect x="10" y="65" width="25" height="25" fill="#0f172a" />
                          <rect x="15" y="70" width="15" height="15" fill="#ffffff" />
                          <rect x="18" y="73" width="9" height="9" fill="#0f172a" />
                          <rect x="45" y="15" width="10" height="10" fill="#0f172a" />
                          <rect x="45" y="45" width="10" height="10" fill="#2563eb" />
                          <rect x="65" y="45" width="10" height="10" fill="#0f172a" />
                          <rect x="45" y="75" width="10" height="10" fill="#0f172a" />
                          <rect x="75" y="75" width="10" height="10" fill="#2563eb" />
                          <rect x="65" y="65" width="5" height="5" fill="#0f172a" />
                          <rect x="85" y="65" width="5" height="5" fill="#0f172a" />
                        </svg>
                      </div>
                      <div style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--text-primary)' }}>
                        Scan & Pay ₹{grandTotal.toLocaleString('en-IN')} with Any UPI App
                      </div>
                      <p style={{ margin: '0.2rem 0 0 0', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                        Google Pay • PhonePe • Paytm • BHIM
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* Order Confirmation CTA */}
              <button
                type="submit"
                disabled={processingPayment}
                className="btn btn-primary"
                style={{ width: '100%', justifyContent: 'center', padding: '1rem', fontSize: '1.05rem' }}
              >
                {processingPayment ? (
                  <span>Processing Secure Payment...</span>
                ) : (
                  <>
                    <ShieldCheck size={20} />
                    <span>Pay ₹{grandTotal.toLocaleString('en-IN')}</span>
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* ANIMATED SUCCESS POPUP WINDOW */}
      {/* ======================================================== */}
      {showSuccessModal && successBookingData && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.75)',
            backdropFilter: 'blur(6px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 2000,
            padding: '1rem'
          }}
        >
          <div
            className="glass-panel"
            style={{
              width: '100%',
              maxWidth: '540px',
              background: '#ffffff',
              borderRadius: 'var(--radius-lg)',
              boxShadow: 'var(--shadow-lg)',
              padding: '2.5rem 2rem',
              textAlign: 'center'
            }}
          >
            <div
              style={{
                width: '72px',
                height: '72px',
                borderRadius: '50%',
                background: '#ecfdf5',
                color: '#047857',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 1.25rem',
                border: '2px solid #a7f3d0'
              }}
            >
              <CheckCircle size={42} />
            </div>

            <h3 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--accent-success)', margin: '0 0 0.4rem 0' }}>
              Service Booked Successfully! 🎉
            </h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', margin: '0 auto 1.5rem', maxWidth: '420px' }}>
              Your service bay is reserved and your payment has been received. A confirmed service record has been added to your history.
            </p>

            {/* Booking Receipt Breakdown Card */}
            <div
              style={{
                background: 'var(--bg-primary)',
                border: '1px solid var(--border-color)',
                borderRadius: 'var(--radius-md)',
                padding: '1.25rem',
                textAlign: 'left',
                fontSize: '0.875rem',
                marginBottom: '1.75rem'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.45rem' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Booking ID:</span>
                <strong style={{ color: 'var(--accent-primary)' }}>#{successBookingData.appointmentId}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.45rem' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Invoice Number:</span>
                <strong>{successBookingData.invoiceNumber}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.45rem' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Vehicle:</span>
                <strong>{successBookingData.vehicle}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.45rem' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Service Bay:</span>
                <span style={{ fontWeight: 700, color: '#b45309' }}>{successBookingData.serviceBay}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.45rem' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Date & Slot:</span>
                <span>{successBookingData.serviceDate} ({successBookingData.timeSlot})</span>
              </div>
              {successBookingData.couponCode && (
                <>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.35rem', paddingTop: '0.45rem', borderTop: '1px dashed var(--border-color)' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Selected Total Cost (incl. ₹{successBookingData.gstAmount?.toLocaleString('en-IN')} GST):</span>
                    <strong>₹{successBookingData.rawTotal?.toLocaleString('en-IN')}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.45rem', color: '#047857', fontWeight: 700 }}>
                    <span>🎟️ Coupon Applied ({successBookingData.couponCode}):</span>
                    <span>- ₹{successBookingData.couponDiscount?.toLocaleString('en-IN')}</span>
                  </div>
                </>
              )}
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.45rem', paddingTop: '0.45rem', borderTop: '1px solid var(--border-color)' }}>
                <span style={{ color: 'var(--text-secondary)', fontWeight: 700 }}>
                  {successBookingData.couponCode ? 'Difference / Amount Paid:' : 'Amount Paid:'}
                </span>
                <strong style={{ color: 'var(--accent-success)', fontSize: '1.1rem' }}>₹{successBookingData.totalPaid?.toLocaleString('en-IN')}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Transaction Ref:</span>
                <span style={{ fontFamily: 'monospace', fontSize: '0.8rem' }}>{successBookingData.txnRef}</span>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center' }}>
              <button
                onClick={() => navigate('/service-history')}
                className="btn btn-primary"
                style={{ flex: 1, justifyContent: 'center' }}
              >
                View in Service History
              </button>
              <button
                onClick={() => navigate('/appointments')}
                className="btn btn-secondary"
                style={{ flex: 1, justifyContent: 'center' }}
              >
                View Appointments
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
