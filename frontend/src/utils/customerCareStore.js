// Shared Customer Care, Refund & 1-Month Coupon store (synced across Customer & Owner views)

const RESOLUTIONS_KEY = 'precision_auto_care_resolutions';
const COUPONS_KEY = 'precision_auto_coupons';
const DISMISSED_CANCELS_KEY = 'precision_auto_dismissed_cancels';

const readJson = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

const writeJson = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota errors
  }
};

export const getDismissedCancels = () => readJson(DISMISSED_CANCELS_KEY, []);

export const dismissCancelBanner = (apptId) => {
  const list = getDismissedCancels();
  const idStr = String(apptId);
  if (!list.includes(idStr)) {
    writeJson(DISMISSED_CANCELS_KEY, [...list, idStr]);
  }
};

export const getCareResolutions = () => readJson(RESOLUTIONS_KEY, []);

/**
 * Find any resolution matching an appointmentId, invoiceId, or recordId.
 */
export const findResolution = ({ appointmentId, invoiceId, recordId } = {}) => {
  const all = getCareResolutions();
  return all.find(
    (r) =>
      (appointmentId && String(r.appointmentId) === String(appointmentId)) ||
      (invoiceId && String(r.invoiceId) === String(invoiceId)) ||
      (recordId && String(r.recordId) === String(recordId))
  );
};

export const saveRefundResolution = ({
  appointmentId = null,
  invoiceId = null,
  recordId = null,
  invoiceNumber = null,
  customerId,
  customerName,
  amount,
  accountHint = 'Original Payment Account (UPI / Card)',
  actorRole = 'CUSTOMER'
}) => {
  const refId = 'RFD-' + Math.floor(100000 + Math.random() * 900000);
  const entry = {
    id: refId,
    type: 'REFUND',
    status: 'REFUND_INITIATED',
    refundRef: refId,
    appointmentId,
    invoiceId,
    recordId,
    invoiceNumber,
    customerId,
    customerName,
    amount: Math.round(Number(amount) || 0),
    accountHint,
    actorRole,
    summary: `Refund of ₹${Math.round(Number(amount) || 0).toLocaleString('en-IN')} initiated to ${accountHint} (Ref: ${refId})`,
    createdAt: new Date().toISOString()
  };

  const existing = getCareResolutions().filter(
    (r) =>
      !(appointmentId && String(r.appointmentId) === String(appointmentId)) &&
      !(invoiceId && String(r.invoiceId) === String(invoiceId))
  );
  writeJson(RESOLUTIONS_KEY, [entry, ...existing]);
  return entry;
};

export const saveCouponResolution = ({
  appointmentId = null,
  invoiceId = null,
  recordId = null,
  invoiceNumber = null,
  customerId,
  customerName,
  amount,
  actorRole = 'CUSTOMER'
}) => {
  const code = 'CARE-' + Math.random().toString(36).substring(2, 8).toUpperCase();
  const issuedDate = new Date();
  const expiryDate = new Date(issuedDate);
  expiryDate.setMonth(expiryDate.getMonth() + 1); // 1 month expiry
  const expiryStr = expiryDate.toISOString().split('T')[0];

  const coupon = {
    code,
    customerId,
    amount: Math.round(Number(amount) || 0) || 500,
    issuedAt: issuedDate.toISOString(),
    expiresAt: expiryStr,
    used: false,
    appointmentId,
    invoiceId
  };

  const coupons = getCoupons();
  writeJson(COUPONS_KEY, [coupon, ...coupons]);

  const entry = {
    id: code,
    type: 'COUPON',
    status: 'COUPON_ISSUED',
    couponCode: code,
    expiresAt: expiryStr,
    appointmentId,
    invoiceId,
    recordId,
    invoiceNumber,
    customerId,
    customerName,
    amount: coupon.amount,
    actorRole,
    summary: `1-Month Re-Booking Coupon ${code} issued for ₹${coupon.amount.toLocaleString('en-IN')} (Valid until ${expiryStr})`,
    createdAt: issuedDate.toISOString()
  };

  const existing = getCareResolutions().filter(
    (r) =>
      !(appointmentId && String(r.appointmentId) === String(appointmentId)) &&
      !(invoiceId && String(r.invoiceId) === String(invoiceId))
  );
  writeJson(RESOLUTIONS_KEY, [entry, ...existing]);
  return { entry, coupon };
};

export const getCoupons = () => readJson(COUPONS_KEY, []);

export const findValidCoupon = (code) => {
  if (!code) return null;
  const today = new Date().toISOString().split('T')[0];
  return getCoupons().find(
    (c) => c.code.toUpperCase() === code.trim().toUpperCase() && !c.used && c.expiresAt >= today
  );
};

export const markCouponUsed = (code) => {
  if (!code) return;
  const upper = code.trim().toUpperCase();
  const now = new Date().toISOString();
  const updatedCoupons = getCoupons().map((c) =>
    c.code.toUpperCase() === upper ? { ...c, used: true, usedAt: now } : c
  );
  writeJson(COUPONS_KEY, updatedCoupons);

  const updatedResolutions = getCareResolutions().map((r) =>
    r.couponCode && r.couponCode.toUpperCase() === upper
      ? { ...r, couponUsed: true, status: 'COUPON_COMPLETED', usedAt: now }
      : r
  );
  writeJson(RESOLUTIONS_KEY, updatedResolutions);
};
