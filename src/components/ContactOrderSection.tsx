import {useEffect, useMemo, useState, type FormEvent} from 'react';
import {
  Phone,
  MessageCircle,
  MapPin,
  Clock,
  CheckCircle2,
  Send,
  Mail,
} from 'lucide-react';
import {BUSINESS_CONTACT, PRODUCTS, buildWhatsAppUrl} from '../data/materials';
import {
  PREFERRED_SLOTS,
  createCustomerBooking,
  type BookingUnit,
  type PreferredSlot,
} from '../services/bookings';

interface ContactOrderSectionProps {
  selectedMaterial: string;
  selectionToken: number;
}

interface FormState {
  customerName: string;
  phoneNumber: string;
  material: string;
  quantity: string;
  unit: BookingUnit;
  deliveryLocation: string;
  preferredDate: string;
  preferredSlot: PreferredSlot;
  requirements: string;
}

interface FormErrors {
  customerName?: string;
  phoneNumber?: string;
  quantity?: string;
  deliveryLocation?: string;
}

function getTodayDateString(): string {
  return new Date().toISOString().split('T')[0];
}

export function ContactOrderSection({
  selectedMaterial,
  selectionToken,
}: ContactOrderSectionProps) {
  const [form, setForm] = useState<FormState>({
    customerName: '',
    phoneNumber: '',
    material: selectedMaterial || PRODUCTS[0].name,
    quantity: '',
    unit: 'Tons',
    deliveryLocation: '',
    preferredDate: getTodayDateString(),
    preferredSlot: 'Flexible',
    requirements: '',
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [highlightSelect, setHighlightSelect] = useState(false);

  useEffect(() => {
    if (!selectedMaterial) return;
    setForm((prev) => ({...prev, material: selectedMaterial}));
    setSubmittedRef(null);
    if (selectionToken > 0) {
      setHighlightSelect(true);
      const timer = window.setTimeout(() => setHighlightSelect(false), 1200);
      return () => window.clearTimeout(timer);
    }
  }, [selectedMaterial, selectionToken]);

  const liveWhatsAppUrl = useMemo(() => {
    const lines = [
      'Hello MKN TRADERS, I would like to book a material delivery:',
      submittedRef ? `Booking Ref: ${submittedRef}` : null,
      form.customerName.trim() ? `Name: ${form.customerName.trim()}` : null,
      form.phoneNumber.trim() ? `Phone: ${form.phoneNumber.trim()}` : null,
      `Material: ${form.material}`,
      form.quantity.trim()
        ? `Required Quantity: ${form.quantity.trim()} ${form.unit}`
        : null,
      form.deliveryLocation.trim()
        ? `Delivery Location: ${form.deliveryLocation.trim()}`
        : null,
      form.preferredDate ? `Preferred Date: ${form.preferredDate}` : null,
      `Time Window: ${form.preferredSlot}`,
      form.requirements.trim() ? `Notes: ${form.requirements.trim()}` : null,
    ].filter(Boolean);

    return buildWhatsAppUrl(lines.join('\n'));
  }, [form, submittedRef]);

  const validate = (): boolean => {
    const nextErrors: FormErrors = {};
    if (!form.customerName.trim() || form.customerName.trim().length < 2) {
      nextErrors.customerName = 'Please enter your full name or company name.';
    }
    const trimmedPhone = form.phoneNumber.trim();
    const cleanPhone = trimmedPhone.replace(/[\s\-+()]/g, '');
    if (!/^[0-9+\-\s()]{8,20}$/.test(trimmedPhone) || !/^\d{8,15}$/.test(cleanPhone)) {
      nextErrors.phoneNumber = 'Please enter a valid 8–15 digit phone number (max 20 chars).';
    }
    if (!form.quantity.trim()) {
      nextErrors.quantity = 'Please enter the approximate quantity needed.';
    }
    if (!form.deliveryLocation.trim() || form.deliveryLocation.trim().length < 3) {
      nextErrors.deliveryLocation = 'Please enter your delivery site or area name.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    if (!validate()) return;

    setSubmitting(true);
    try {
      const {bookingCode} = await createCustomerBooking({
        customerName: form.customerName,
        phoneNumber: form.phoneNumber,
        material: form.material,
        quantity: form.quantity,
        unit: form.unit,
        deliveryLocation: form.deliveryLocation,
        preferredDate: form.preferredDate || 'Immediate',
        preferredSlot: form.preferredSlot,
        requirements: form.requirements,
      });
      setSubmittedRef(bookingCode);
    } catch (err) {
      let msg = 'Could not save your booking right now. Please order directly via WhatsApp or call us.';
      if (err instanceof Error) {
        try {
          const parsed = JSON.parse(err.message) as {error?: string};
          if (parsed?.error) msg = parsed.error;
        } catch {
          // keep fallback
        }
      }
      setSubmitError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setSubmittedRef(null);
    setSubmitError(null);
    setErrors({});
    setForm((prev) => ({
      ...prev,
      quantity: '',
      deliveryLocation: '',
      preferredDate: getTodayDateString(),
      preferredSlot: 'Flexible',
      requirements: '',
    }));
  };

  return (
    <section id="contact" className="border-t border-black/10 bg-white py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left direct-contact column */}
          <div className="flex flex-col justify-between lg:col-span-5">
            <div>
              <p className="text-sm font-semibold text-[#D94E0F]">Contact &amp; Dispatch Desk</p>
              <h2
                className="mt-2 font-display text-3xl font-bold tracking-tight text-[#141517] sm:text-4xl"
                style={{textWrap: 'balance'}}
              >
                Need Quality Materials for Your Next Project?
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#5A5E66]">
                Get current yard rates, book a delivery appointment, or schedule bulk site
                dispatches directly with our team. Every booking is saved in our dispatch system
                for priority slot allocation.
              </p>

              {/* Direct action cards */}
              <div className="mt-8 space-y-3">
                <a
                  href={liveWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-[54px] w-full items-center justify-center gap-3 rounded-md bg-[#15803D] px-5 py-3.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#166534] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#15803D]"
                >
                  <MessageCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
                  <span>WhatsApp Instant Order</span>
                </a>

                <a
                  href={BUSINESS_CONTACT.phoneHref}
                  className="flex min-h-[54px] w-full items-center justify-center gap-3 rounded-md border border-[#141517] bg-[#141517] px-5 py-3.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#272A30] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E85D1A]"
                >
                  <Phone className="h-5 w-5 shrink-0 text-[#E85D1A]" aria-hidden="true" />
                  <span className="tabular-nums">
                    Call Dispatch: {BUSINESS_CONTACT.phoneDisplay}
                  </span>
                </a>
              </div>
            </div>

            <div className="mt-10 space-y-4 rounded-lg border border-black/10 bg-[#F6F3EE] p-6">
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#E85D1A]" aria-hidden="true" />
                <div>
                  <div className="text-xs font-semibold text-[#5A5E66]">Yard &amp; Weighbridge</div>
                  <div className="mt-0.5 text-sm font-medium text-[#141517]">
                    {BUSINESS_CONTACT.yardLocation}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#E85D1A]" aria-hidden="true" />
                <div>
                  <div className="text-xs font-semibold text-[#5A5E66]">Dispatch Hours</div>
                  <div className="mt-0.5 text-sm font-medium text-[#141517] tabular-nums">
                    {BUSINESS_CONTACT.dispatchHours}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="mt-0.5 h-5 w-5 shrink-0 text-[#E85D1A]" aria-hidden="true" />
                <div>
                  <div className="text-xs font-semibold text-[#5A5E66]">Order Desk Email</div>
                  <a
                    href={`mailto:${BUSINESS_CONTACT.email}`}
                    className="mt-0.5 block text-sm font-medium text-[#141517] underline-offset-2 hover:underline"
                  >
                    {BUSINESS_CONTACT.email}
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Right booking & quote form column */}
          <div className="lg:col-span-7">
            <div className="rounded-lg border border-black/12 bg-[#F6F3EE] p-6 sm:p-8">
              {submittedRef ? (
                <div className="py-6">
                  <div className="flex h-12 w-12 items-center justify-center rounded-md bg-[#15803D]/15 text-[#15803D]">
                    <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 font-display text-2xl font-bold text-[#141517]">
                    Delivery Booking Confirmed in Queue
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#5A5E66]">
                    Your booking reference{' '}
                    <span className="font-mono font-medium text-[#141517] tabular-nums">
                      {submittedRef}
                    </span>{' '}
                    for <span className="font-semibold text-[#141517]">{form.customerName}</span>{' '}
                    has been recorded in our dispatch database. You can also send this summary
                    directly to our WhatsApp desk for fastest rate confirmation.
                  </p>

                  <dl className="mt-6 grid grid-cols-1 gap-3 rounded-md border border-black/10 bg-white p-4 text-sm sm:grid-cols-2">
                    <div>
                      <dt className="text-xs text-[#5A5E66]">Material</dt>
                      <dd className="font-semibold text-[#141517]">{form.material}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#5A5E66]">Quantity</dt>
                      <dd className="font-mono font-medium text-[#141517] tabular-nums">
                        {form.quantity} {form.unit}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#5A5E66]">Preferred Appointment</dt>
                      <dd className="font-mono text-xs font-medium text-[#141517] tabular-nums">
                        {form.preferredDate} · {form.preferredSlot}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#5A5E66]">Delivery Location</dt>
                      <dd className="font-semibold text-[#141517]">{form.deliveryLocation}</dd>
                    </div>
                  </dl>

                  <div className="mt-6 flex flex-wrap items-center gap-3">
                    <a
                      href={liveWhatsAppUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[48px] items-center gap-2 rounded-md bg-[#15803D] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#166534]"
                    >
                      <MessageCircle className="h-4 w-4" aria-hidden="true" />
                      <span>Send Booking on WhatsApp</span>
                    </a>
                    <button
                      type="button"
                      onClick={handleReset}
                      className="inline-flex min-h-[48px] items-center rounded-md border border-black/15 bg-white px-5 py-3 text-sm font-semibold text-[#141517] transition-colors hover:bg-black/5"
                    >
                      Book Another Delivery
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  <div className="border-b border-black/10 pb-4">
                    <h3 className="font-display text-xl font-bold text-[#141517]">
                      Book Delivery &amp; Request Quote
                    </h3>
                    <p className="mt-1 text-sm text-[#5A5E66]">
                      Submit your material quantities and delivery schedule to reserve a tipper
                      slot, or order directly via WhatsApp.
                    </p>
                  </div>

                  {submitError && (
                    <div
                      role="alert"
                      className="rounded-md border border-[#DC2626]/30 bg-[#FEE2E2] p-3 text-xs font-medium text-[#991B1B]"
                    >
                      {submitError}
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="customerName"
                        className="block text-sm font-semibold text-[#141517]"
                      >
                        Customer / Company Name <span className="text-[#D94E0F]">*</span>
                      </label>
                      <input
                        id="customerName"
                        name="customerName"
                        type="text"
                        required
                        value={form.customerName}
                        onChange={(e) => {
                          setForm({...form, customerName: e.target.value});
                          if (errors.customerName) setErrors({...errors, customerName: undefined});
                        }}
                        placeholder="e.g., Rajesh Builders Pvt. Ltd."
                        className="mt-1.5 min-h-[44px] w-full rounded-md border border-black/15 bg-white px-3.5 py-2.5 text-sm text-[#141517] placeholder:text-[#888C94] focus:border-[#E85D1A] focus:outline-none"
                      />
                      {errors.customerName && (
                        <p className="mt-1 text-xs font-medium text-[#B91C1C]" role="alert">
                          {errors.customerName}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="phoneNumber"
                        className="block text-sm font-semibold text-[#141517]"
                      >
                        Phone Number <span className="text-[#D94E0F]">*</span>
                      </label>
                      <input
                        id="phoneNumber"
                        name="phoneNumber"
                        type="tel"
                        required
                        value={form.phoneNumber}
                        onChange={(e) => {
                          setForm({...form, phoneNumber: e.target.value});
                          if (errors.phoneNumber) setErrors({...errors, phoneNumber: undefined});
                        }}
                        placeholder="e.g., +91 82965 64256"
                        className="mt-1.5 min-h-[44px] w-full rounded-md border border-black/15 bg-white px-3.5 py-2.5 font-mono text-sm text-[#141517] placeholder:font-sans placeholder:text-[#888C94] focus:border-[#E85D1A] focus:outline-none tabular-nums"
                      />
                      {errors.phoneNumber && (
                        <p className="mt-1 text-xs font-medium text-[#B91C1C]" role="alert">
                          {errors.phoneNumber}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="material"
                        className="block text-sm font-semibold text-[#141517]"
                      >
                        Material Selection
                      </label>
                      <select
                        id="material"
                        name="material"
                        value={form.material}
                        onChange={(e) => setForm({...form, material: e.target.value})}
                        className={`mt-1.5 min-h-[44px] w-full rounded-md border bg-white px-3.5 py-2.5 text-sm text-[#141517] transition-colors focus:border-[#E85D1A] focus:outline-none ${
                          highlightSelect
                            ? 'border-[#E85D1A] ring-2 ring-[#E85D1A]/30'
                            : 'border-black/15'
                        }`}
                      >
                        {PRODUCTS.map((product) => (
                          <option key={product.id} value={product.name}>
                            {product.name}
                          </option>
                        ))}
                        <option value="Bulk Mixed Order (Multiple Grades)">
                          Bulk Mixed Order (Multiple Grades)
                        </option>
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="quantity"
                        className="block text-sm font-semibold text-[#141517]"
                      >
                        Required Quantity <span className="text-[#D94E0F]">*</span>
                      </label>
                      <div className="mt-1.5 flex gap-2">
                        <input
                          id="quantity"
                          name="quantity"
                          type="text"
                          required
                          value={form.quantity}
                          onChange={(e) => {
                            setForm({...form, quantity: e.target.value});
                            if (errors.quantity) setErrors({...errors, quantity: undefined});
                          }}
                          placeholder="e.g., 25"
                          className="min-h-[44px] w-full flex-1 rounded-md border border-black/15 bg-white px-3.5 py-2.5 font-mono text-sm text-[#141517] placeholder:font-sans placeholder:text-[#888C94] focus:border-[#E85D1A] focus:outline-none tabular-nums"
                        />
                        <select
                          aria-label="Quantity unit"
                          value={form.unit}
                          onChange={(e) =>
                            setForm({
                              ...form,
                              unit: e.target.value as BookingUnit,
                            })
                          }
                          className="min-h-[44px] rounded-md border border-black/15 bg-white px-3 py-2.5 text-sm font-medium text-[#141517] focus:border-[#E85D1A] focus:outline-none"
                        >
                          <option value="Tons">Tons</option>
                          <option value="CFT">CFT</option>
                          <option value="Tipper Loads">Loads</option>
                        </select>
                      </div>
                      {errors.quantity && (
                        <p className="mt-1 text-xs font-medium text-[#B91C1C]" role="alert">
                          {errors.quantity}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="preferredDate"
                        className="block text-sm font-semibold text-[#141517]"
                      >
                        Preferred Delivery Date
                      </label>
                      <input
                        id="preferredDate"
                        name="preferredDate"
                        type="date"
                        value={form.preferredDate}
                        onChange={(e) => setForm({...form, preferredDate: e.target.value})}
                        className="mt-1.5 min-h-[44px] w-full rounded-md border border-black/15 bg-white px-3.5 py-2.5 font-mono text-sm text-[#141517] focus:border-[#E85D1A] focus:outline-none tabular-nums"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="preferredSlot"
                        className="block text-sm font-semibold text-[#141517]"
                      >
                        Preferred Time Window
                      </label>
                      <select
                        id="preferredSlot"
                        name="preferredSlot"
                        value={form.preferredSlot}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            preferredSlot: e.target.value as PreferredSlot,
                          })
                        }
                        className="mt-1.5 min-h-[44px] w-full rounded-md border border-black/15 bg-white px-3.5 py-2.5 text-sm text-[#141517] focus:border-[#E85D1A] focus:outline-none"
                      >
                        {PREFERRED_SLOTS.map((slot) => (
                          <option key={slot} value={slot}>
                            {slot}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="deliveryLocation"
                      className="block text-sm font-semibold text-[#141517]"
                    >
                      Delivery Location / Site Address <span className="text-[#D94E0F]">*</span>
                    </label>
                    <input
                      id="deliveryLocation"
                      name="deliveryLocation"
                      type="text"
                      required
                      value={form.deliveryLocation}
                      onChange={(e) => {
                        setForm({...form, deliveryLocation: e.target.value});
                        if (errors.deliveryLocation) {
                          setErrors({...errors, deliveryLocation: undefined});
                        }
                      }}
                      placeholder="e.g., Plot 14, Industrial Estate Phase II"
                      className="mt-1.5 min-h-[44px] w-full rounded-md border border-black/15 bg-white px-3.5 py-2.5 text-sm text-[#141517] placeholder:text-[#888C94] focus:border-[#E85D1A] focus:outline-none"
                    />
                    {errors.deliveryLocation && (
                      <p className="mt-1 text-xs font-medium text-[#B91C1C]" role="alert">
                        {errors.deliveryLocation}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="requirements"
                      className="block text-sm font-semibold text-[#141517]"
                    >
                      Additional Requirements
                    </label>
                    <textarea
                      id="requirements"
                      name="requirements"
                      rows={3}
                      value={form.requirements}
                      onChange={(e) => setForm({...form, requirements: e.target.value})}
                      placeholder="Preferred tipper capacity (10-wheel / 6-wheel), unloading timing, or recurring weekly schedule..."
                      className="mt-1.5 w-full rounded-md border border-black/15 bg-white px-3.5 py-2.5 text-sm text-[#141517] placeholder:text-[#888C94] focus:border-[#E85D1A] focus:outline-none"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-md bg-[#E85D1A] px-6 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#CC4B0E] disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141517] sm:flex-none whitespace-nowrap"
                    >
                      <Send className="h-4 w-4" aria-hidden="true" />
                      <span>{submitting ? 'Saving Booking...' : 'Submit Booking Request'}</span>
                    </button>

                    <a
                      href={liveWhatsAppUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-md border border-[#15803D] bg-white px-5 py-3 text-sm font-semibold text-[#15803D] transition-colors duration-150 hover:bg-[#15803D] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#15803D] sm:flex-none whitespace-nowrap"
                    >
                      <MessageCircle className="h-4 w-4" aria-hidden="true" />
                      <span>Order via WhatsApp</span>
                    </a>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
