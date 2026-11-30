import {useCallback, useEffect, useMemo, useState, type FormEvent} from 'react';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  Edit3,
  Inbox,
  KeyRound,
  LogIn,
  LogOut,
  MessageCircle,
  Phone,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
  Truck,
  X,
  XCircle,
} from 'lucide-react';
import {PRODUCTS, buildWhatsAppUrl} from '../data/materials';
import {
  BOOKING_STATUSES,
  PREFERRED_SLOTS,
  createAdminBooking,
  deleteBookingRecord,
  fetchAdminBookings,
  getAdminAuthStatus,
  loginAdminAccount,
  setupAdminAccount,
  updateBookingRecord,
  updateBookingStatus,
  type AdminAuthStatus,
  type BookingRecord,
  type BookingStatus,
  type BookingUnit,
  type PreferredSlot,
  type UpdateBookingInput,
} from '../services/bookings';

interface AdminPanelProps {
  onBackToSite: () => void;
}

type StatusFilter = 'all' | BookingStatus;

const STATUS_META: Record<
  BookingStatus,
  {label: string; textClass: string; bgClass: string; Icon: typeof Clock}
> = {
  pending: {
    label: 'Pending',
    textClass: 'text-[#B45309]',
    bgClass: 'bg-[#FEF3C7] border-[#F59E0B]/30',
    Icon: Clock,
  },
  confirmed: {
    label: 'Confirmed',
    textClass: 'text-[#1D4ED8]',
    bgClass: 'bg-[#DBEAFE] border-[#3B82F6]/30',
    Icon: CheckCircle2,
  },
  dispatched: {
    label: 'Dispatched',
    textClass: 'text-[#C2410C]',
    bgClass: 'bg-[#FFEDD5] border-[#F97316]/30',
    Icon: Truck,
  },
  completed: {
    label: 'Completed',
    textClass: 'text-[#15803D]',
    bgClass: 'bg-[#DCFCE7] border-[#22C55E]/30',
    Icon: CheckCircle2,
  },
  cancelled: {
    label: 'Cancelled',
    textClass: 'text-[#B91C1C]',
    bgClass: 'bg-[#FEE2E2] border-[#EF4444]/30',
    Icon: XCircle,
  },
};

function formatCreatedAt(isoDate: string): string {
  if (!isoDate) return 'Just now';
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return 'Just now';
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function getDefaultDate(): string {
  return new Date().toISOString().split('T')[0];
}

const EMPTY_EDITOR_STATE: UpdateBookingInput = {
  customerName: '',
  phoneNumber: '',
  material: PRODUCTS[0].name,
  quantity: '',
  unit: 'Tons',
  deliveryLocation: '',
  preferredDate: getDefaultDate(),
  preferredSlot: 'Flexible',
  requirements: '',
  adminNotes: '',
  assignedVehicle: '',
  status: 'confirmed',
};

export function AdminPanel({onBackToSite}: AdminPanelProps) {
  // Session token kept strictly in React memory (never persisted to localStorage/sessionStorage)
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [adminUsername, setAdminUsername] = useState<string | null>(null);
  const [authStatus, setAuthStatus] = useState<AdminAuthStatus | null>(null);
  const [checkingStatus, setCheckingStatus] = useState(true);

  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [submittingAuth, setSubmittingAuth] = useState(false);

  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [dataError, setDataError] = useState<string | null>(null);

  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [materialFilter, setMaterialFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Modal state for Create / Edit
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<BookingRecord | null>(null);
  const [editorForm, setEditorForm] = useState<UpdateBookingInput>(EMPTY_EDITOR_STATE);
  const [editorError, setEditorError] = useState<string | null>(null);
  const [savingEditor, setSavingEditor] = useState(false);

  // Inline confirmation for destructive delete
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [busyRowId, setBusyRowId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const refreshAuthStatus = useCallback(async (token?: string | null) => {
    setCheckingStatus(true);
    try {
      const status = await getAdminAuthStatus(token);
      setAuthStatus(status);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Unable to reach admin server.');
    } finally {
      setCheckingStatus(false);
    }
  }, []);

  useEffect(() => {
    void refreshAuthStatus(null);
  }, [refreshAuthStatus]);

  const loadBookings = useCallback(async (token: string) => {
    setLoadingData(true);
    setDataError(null);
    try {
      const items = await fetchAdminBookings(token);
      setBookings(items);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to load bookings.';
      if (msg.toLowerCase().includes('session') || msg.toLowerCase().includes('authentication')) {
        setAuthToken(null);
        setAdminUsername(null);
        setAuthError(msg);
      } else {
        setDataError(msg);
      }
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    if (!authToken) {
      setBookings([]);
      return;
    }
    void loadBookings(authToken);
  }, [authToken, loadBookings]);

  useEffect(() => {
    if (!toastMessage) return;
    const t = window.setTimeout(() => setToastMessage(null), 3500);
    return () => window.clearTimeout(t);
  }, [toastMessage]);

  const handleFirstRunSetup = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (loginPassword !== confirmPassword) {
      setAuthError('Passwords do not match.');
      return;
    }
    setSubmittingAuth(true);
    try {
      const res = await setupAdminAccount(loginUsername, loginPassword);
      setAuthToken(res.token);
      setAdminUsername(res.username);
      setLoginPassword('');
      setConfirmPassword('');
      await refreshAuthStatus(res.token);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Could not complete setup.');
    } finally {
      setSubmittingAuth(false);
    }
  };

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setSubmittingAuth(true);
    try {
      const res = await loginAdminAccount(loginUsername, loginPassword);
      setAuthToken(res.token);
      setAdminUsername(res.username);
      setLoginPassword('');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Invalid username or password.');
    } finally {
      setSubmittingAuth(false);
    }
  };

  const handleSignOut = () => {
    setAuthToken(null);
    setAdminUsername(null);
    setBookings([]);
    setDataError(null);
    setAuthError(null);
  };

  const counts = useMemo(() => {
    const map: Record<StatusFilter, number> = {
      all: bookings.length,
      pending: 0,
      confirmed: 0,
      dispatched: 0,
      completed: 0,
      cancelled: 0,
    };
    for (const item of bookings) {
      map[item.status] = (map[item.status] ?? 0) + 1;
    }
    return map;
  }, [bookings]);

  const filteredBookings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return bookings.filter((b) => {
      if (statusFilter !== 'all' && b.status !== statusFilter) return false;
      if (materialFilter !== 'all' && b.material !== materialFilter) return false;
      if (!q) return true;
      return (
        b.bookingCode.toLowerCase().includes(q) ||
        b.customerName.toLowerCase().includes(q) ||
        b.phoneNumber.toLowerCase().includes(q) ||
        b.material.toLowerCase().includes(q) ||
        b.deliveryLocation.toLowerCase().includes(q) ||
        b.assignedVehicle.toLowerCase().includes(q)
      );
    });
  }, [bookings, statusFilter, materialFilter, searchQuery]);

  const openCreateModal = () => {
    setEditingRecord(null);
    setEditorForm({
      ...EMPTY_EDITOR_STATE,
      preferredDate: getDefaultDate(),
    });
    setEditorError(null);
    setEditorOpen(true);
  };

  const openEditModal = (record: BookingRecord) => {
    setEditingRecord(record);
    setEditorForm({
      customerName: record.customerName,
      phoneNumber: record.phoneNumber,
      material: record.material,
      quantity: record.quantity,
      unit: record.unit,
      deliveryLocation: record.deliveryLocation,
      preferredDate: record.preferredDate,
      preferredSlot: record.preferredSlot,
      requirements: record.requirements,
      adminNotes: record.adminNotes,
      assignedVehicle: record.assignedVehicle,
      status: record.status,
    });
    setEditorError(null);
    setEditorOpen(true);
  };

  const handleSaveEditor = async (e: FormEvent) => {
    e.preventDefault();
    if (!authToken) return;
    setEditorError(null);

    if (editorForm.customerName.trim().length < 2) {
      setEditorError('Customer name must be at least 2 characters.');
      return;
    }
    const trimmedPhone = editorForm.phoneNumber.trim();
    const cleanPhone = trimmedPhone.replace(/[\s\-+()]/g, '');
    if (!/^[0-9+\-\s()]{8,20}$/.test(trimmedPhone) || !/^\d{8,15}$/.test(cleanPhone)) {
      setEditorError('Phone number must be 8 to 15 digits (max 20 characters).');
      return;
    }
    if (!editorForm.quantity.trim()) {
      setEditorError('Required quantity cannot be empty.');
      return;
    }
    if (editorForm.deliveryLocation.trim().length < 3) {
      setEditorError('Delivery location must be at least 3 characters.');
      return;
    }

    setSavingEditor(true);
    try {
      if (editingRecord) {
        const updated = await updateBookingRecord(authToken, editingRecord.id, editorForm);
        setBookings((prev) => prev.map((b) => (b.id === updated.id ? updated : b)));
        setToastMessage(`Updated booking ${editingRecord.bookingCode}`);
      } else {
        const created = await createAdminBooking(authToken, editorForm);
        setBookings((prev) => [created, ...prev]);
        setToastMessage(`Logged new booking ${created.bookingCode}`);
      }
      setEditorOpen(false);
    } catch (err) {
      setEditorError(err instanceof Error ? err.message : 'Unable to save booking changes.');
    } finally {
      setSavingEditor(false);
    }
  };

  const handleQuickStatus = async (record: BookingRecord, nextStatus: BookingStatus) => {
    if (!authToken) return;
    setBusyRowId(record.id);
    try {
      const updated = await updateBookingStatus(authToken, record.id, record, nextStatus);
      setBookings((prev) => prev.map((b) => (b.id === updated.id ? updated : b)));
      setToastMessage(`Booking ${record.bookingCode} marked ${nextStatus}`);
    } catch (err) {
      setToastMessage(err instanceof Error ? err.message : 'Status update failed.');
    } finally {
      setBusyRowId(null);
    }
  };

  const handleDelete = async (record: BookingRecord) => {
    if (!authToken) return;
    setBusyRowId(record.id);
    try {
      await deleteBookingRecord(authToken, record.id);
      setBookings((prev) => prev.filter((b) => b.id !== record.id));
      setConfirmDeleteId(null);
      setToastMessage(`Removed booking ${record.bookingCode}`);
    } catch (err) {
      setToastMessage(err instanceof Error ? err.message : 'Delete failed.');
    } finally {
      setBusyRowId(null);
    }
  };

  if (checkingStatus) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F6F3EE] text-[#141517]">
        <div className="text-sm font-medium text-[#5A5E66]">Connecting to dispatch server...</div>
      </div>
    );
  }

  // Unauthenticated gate (First-Run Setup OR Login)
  if (!authToken) {
    const needsFirstRunSetup = authStatus && !authStatus.configured;

    return (
      <div className="flex min-h-screen flex-col justify-between bg-[#141517] px-4 py-8 text-white">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between">
          <button
            type="button"
            onClick={onBackToSite}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-md border border-white/15 px-3.5 py-2 text-sm font-medium text-white/85 transition-colors hover:bg-white/10 hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to MKN TRADERS</span>
          </button>
          <span className="font-mono text-xs text-white/60">
            {authStatus?.storageMode === 'postgresql' ? 'POSTGRESQL BACKEND' : 'RENDER SERVER'}
          </span>
        </div>

        <div className="mx-auto my-auto w-full max-w-md rounded-lg border border-white/12 bg-[#1D1F23] p-8">
          <div className="flex items-center gap-2.5">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <polygon points="2,20 9,5 15,20" fill="#E85D1A" />
              <polygon points="10,20 16,9 22,20" fill="#F6F3EE" opacity="0.9" />
            </svg>
            <span className="font-display text-lg font-extrabold tracking-tight">
              MKN TRADERS
            </span>
          </div>

          {needsFirstRunSetup ? (
            <>
              <div className="mt-6 flex items-center gap-2 text-xs font-semibold text-[#E85D1A]">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                <span>One-Time Admin Setup</span>
              </div>
              <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight">
                Claim Admin Credentials
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-white/75">
                Create your admin username and password for this dispatch console. Your password
                is hashed securely on the server. Once claimed, setup locks automatically.
              </p>

              {authError && (
                <div
                  role="alert"
                  className="mt-4 rounded-md border border-[#EF4444]/40 bg-[#EF4444]/10 p-3 text-xs text-[#FCA5A5]"
                >
                  {authError}
                </div>
              )}

              <form onSubmit={handleFirstRunSetup} className="mt-5 space-y-4">
                <div>
                  <label
                    htmlFor="setup-username"
                    className="block text-xs font-semibold text-white/85"
                  >
                    Admin Username
                  </label>
                  <input
                    id="setup-username"
                    type="text"
                    required
                    autoComplete="username"
                    value={loginUsername}
                    onChange={(e) => setLoginUsername(e.target.value)}
                    placeholder="Choose your admin username"
                    className="mt-1.5 min-h-[44px] w-full rounded-md border border-white/15 bg-[#141517] px-3.5 py-2 text-sm text-white placeholder:text-white/40 focus:border-[#E85D1A] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="setup-password"
                    className="block text-xs font-semibold text-white/85"
                  >
                    Password
                  </label>
                  <input
                    id="setup-password"
                    type="password"
                    required
                    autoComplete="new-password"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Minimum 4 characters"
                    className="mt-1.5 min-h-[44px] w-full rounded-md border border-white/15 bg-[#141517] px-3.5 py-2 text-sm text-white placeholder:text-white/40 focus:border-[#E85D1A] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="setup-confirm"
                    className="block text-xs font-semibold text-white/85"
                  >
                    Confirm Password
                  </label>
                  <input
                    id="setup-confirm"
                    type="password"
                    required
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                    className="mt-1.5 min-h-[44px] w-full rounded-md border border-white/15 bg-[#141517] px-3.5 py-2 text-sm text-white placeholder:text-white/40 focus:border-[#E85D1A] focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submittingAuth}
                  className="mt-2 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-md bg-[#E85D1A] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#CC4B0E] disabled:opacity-60"
                >
                  <KeyRound className="h-4 w-4" aria-hidden="true" />
                  <span>{submittingAuth ? 'Creating Admin...' : 'Set Admin Account & Open Panel'}</span>
                </button>
              </form>
            </>
          ) : (
            <>
              <h1 className="mt-6 font-display text-2xl font-bold tracking-tight">
                Admin Dispatch Sign-In
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-white/75">
                Enter your administrator username and password to view bookings, schedule
                deliveries, edit appointments, or cancel orders.
              </p>

              {authError && (
                <div
                  role="alert"
                  className="mt-4 rounded-md border border-[#EF4444]/40 bg-[#EF4444]/10 p-3 text-xs text-[#FCA5A5]"
                >
                  {authError}
                </div>
              )}

              <form onSubmit={handleLogin} className="mt-5 space-y-4">
                <div>
                  <label
                    htmlFor="login-username"
                    className="block text-xs font-semibold text-white/85"
                  >
                    Username
                  </label>
                  <input
                    id="login-username"
                    type="text"
                    required
                    autoComplete="username"
                    value={loginUsername}
                    onChange={(e) => setLoginUsername(e.target.value)}
                    placeholder="Enter admin username"
                    className="mt-1.5 min-h-[44px] w-full rounded-md border border-white/15 bg-[#141517] px-3.5 py-2 text-sm text-white placeholder:text-white/40 focus:border-[#E85D1A] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="login-password"
                    className="block text-xs font-semibold text-white/85"
                  >
                    Password
                  </label>
                  <input
                    id="login-password"
                    type="password"
                    required
                    autoComplete="current-password"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Enter admin password"
                    className="mt-1.5 min-h-[44px] w-full rounded-md border border-white/15 bg-[#141517] px-3.5 py-2 text-sm text-white placeholder:text-white/40 focus:border-[#E85D1A] focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submittingAuth}
                  className="mt-2 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-md bg-[#E85D1A] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#CC4B0E] disabled:opacity-60"
                >
                  <LogIn className="h-4 w-4" aria-hidden="true" />
                  <span>{submittingAuth ? 'Verifying...' : 'Sign In to Dispatch Panel'}</span>
                </button>
              </form>
            </>
          )}
        </div>

        <div className="text-center text-xs text-white/45">
          Server-verified session · MKN TRADERS Operations
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#F6F3EE] text-[#141517]">
      {/* Desktop Sidebar (240px width per SaaS dashboard guidelines) */}
      <aside className="hidden w-60 shrink-0 flex-col justify-between border-r border-black/10 bg-[#141517] text-white lg:flex">
        <div>
          <div className="flex h-16 items-center gap-2.5 border-b border-white/10 px-5">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <polygon points="2,20 9,5 15,20" fill="#E85D1A" />
              <polygon points="10,20 16,9 22,20" fill="#F6F3EE" opacity="0.9" />
            </svg>
            <span className="font-display text-base font-extrabold tracking-tight whitespace-nowrap">
              MKN TRADERS
            </span>
          </div>

          <div className="px-3 py-5">
            <p className="px-3 text-xs font-semibold text-white/50">Booking Queues</p>
            <nav aria-label="Admin queues" className="mt-2 space-y-1">
              {(
                [
                  {id: 'all', label: 'All Bookings'},
                  {id: 'pending', label: 'Pending Review'},
                  {id: 'confirmed', label: 'Confirmed'},
                  {id: 'dispatched', label: 'Dispatched'},
                  {id: 'completed', label: 'Completed'},
                  {id: 'cancelled', label: 'Cancelled'},
                ] as {id: StatusFilter; label: string}[]
              ).map((item) => {
                const active = statusFilter === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setStatusFilter(item.id)}
                    className={`flex min-h-[40px] w-full items-center justify-between rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                      active
                        ? 'bg-[#E85D1A] text-white'
                        : 'text-white/75 hover:bg-white/8 hover:text-white'
                    }`}
                  >
                    <span className="truncate">{item.label}</span>
                    <span
                      className={`font-mono text-xs tabular-nums ${
                        active ? 'text-white' : 'text-white/55'
                      }`}
                    >
                      {counts[item.id]}
                    </span>
                  </button>
                );
              })}
            </nav>
          </div>
        </div>

        <div className="border-t border-white/10 p-4">
          <div className="truncate text-xs font-semibold text-white/90">{adminUsername}</div>
          <div className="mt-0.5 font-mono text-[11px] text-white/50">
            {authStatus?.storageMode === 'postgresql' ? 'PostgreSQL DB' : 'Render Local Store'}
          </div>
          <div className="mt-3 flex flex-col gap-2">
            <button
              type="button"
              onClick={onBackToSite}
              className="flex min-h-[38px] w-full items-center gap-2 rounded-md border border-white/15 px-3 py-1.5 text-xs font-semibold text-white/85 transition-colors hover:bg-white/10 hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Public Website</span>
            </button>
            <button
              type="button"
              onClick={handleSignOut}
              className="flex min-h-[38px] w-full items-center gap-2 rounded-md px-3 py-1.5 text-xs font-medium text-white/65 transition-colors hover:bg-white/8 hover:text-white"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Workspace */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar Contract */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-black/10 bg-white px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={onBackToSite}
              aria-label="Back to public website"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-black/12 text-[#141517] hover:bg-black/5 lg:hidden"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <div className="flex min-w-0 items-center gap-2 text-sm">
              <span className="hidden font-semibold text-[#5A5E66] sm:inline">MKN TRADERS</span>
              <span className="hidden text-[#5A5E66] sm:inline" aria-hidden="true">
                /
              </span>
              <h1 className="truncate font-display text-base font-bold text-[#141517] sm:text-lg">
                Booking &amp; Dispatch Manager
              </h1>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2.5">
            <button
              type="button"
              onClick={() => authToken && void loadBookings(authToken)}
              aria-label="Refresh bookings"
              className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-md border border-black/15 bg-white px-3 py-2 text-xs font-semibold text-[#141517] transition-colors hover:bg-black/5 whitespace-nowrap sm:text-sm"
            >
              <RefreshCw
                className={`h-4 w-4 ${loadingData ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span className="hidden sm:inline">Refresh</span>
            </button>

            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-md bg-[#E85D1A] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#CC4B0E] whitespace-nowrap sm:text-sm"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>New Booking</span>
            </button>

            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-md border border-black/15 bg-white px-3 py-2 text-xs font-semibold text-[#141517] transition-colors hover:bg-black/5 whitespace-nowrap lg:hidden"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          {/* Toast feedback banner */}
          {toastMessage && (
            <div
              role="status"
              className="mb-5 flex items-center justify-between rounded-md border border-[#15803D]/30 bg-[#DCFCE7] px-4 py-2.5 text-sm font-medium text-[#15803D]"
            >
              <span>{toastMessage}</span>
              <button
                type="button"
                onClick={() => setToastMessage(null)}
                aria-label="Dismiss notification"
                className="p-1 hover:opacity-75"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          {/* 4-column flat summary metric strip */}
          <div className="grid grid-cols-2 divide-x divide-y divide-black/10 rounded-lg border border-black/10 bg-white sm:grid-cols-4 sm:divide-y-0">
            <div className="p-4 sm:p-5">
              <div className="text-xs font-medium text-[#5A5E66]">Total Bookings</div>
              <div className="mt-1 font-mono text-2xl font-medium text-[#141517] tabular-nums">
                {counts.all}
              </div>
            </div>
            <div className="p-4 sm:p-5">
              <div className="text-xs font-medium text-[#5A5E66]">Pending Review</div>
              <div className="mt-1 font-mono text-2xl font-medium text-[#B45309] tabular-nums">
                {counts.pending}
              </div>
            </div>
            <div className="p-4 sm:p-5">
              <div className="text-xs font-medium text-[#5A5E66]">Confirmed &amp; Dispatched</div>
              <div className="mt-1 font-mono text-2xl font-medium text-[#1D4ED8] tabular-nums">
                {counts.confirmed + counts.dispatched}
              </div>
            </div>
            <div className="p-4 sm:p-5">
              <div className="text-xs font-medium text-[#5A5E66]">Completed / Cancelled</div>
              <div className="mt-1 font-mono text-2xl font-medium text-[#141517] tabular-nums">
                {counts.completed}{' '}
                <span className="text-sm text-[#5A5E66]">/ {counts.cancelled}</span>
              </div>
            </div>
          </div>

          {/* Search & filter controls */}
          <div className="mt-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative flex-1 sm:max-w-sm">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#5A5E66]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search booking code, customer, phone, site..."
                  aria-label="Search bookings"
                  className="min-h-[42px] w-full rounded-md border border-black/15 bg-white pr-3 pl-9 text-sm text-[#141517] placeholder:text-[#888C94] focus:border-[#E85D1A] focus:outline-none"
                />
              </div>

              <select
                aria-label="Filter by material"
                value={materialFilter}
                onChange={(e) => setMaterialFilter(e.target.value)}
                className="min-h-[42px] rounded-md border border-black/15 bg-white px-3 text-sm text-[#141517] focus:border-[#E85D1A] focus:outline-none"
              >
                <option value="all">All Materials</option>
                {PRODUCTS.map((p) => (
                  <option key={p.id} value={p.name}>
                    {p.name}
                  </option>
                ))}
                <option value="Bulk Mixed Order (Multiple Grades)">
                  Bulk Mixed Order (Multiple Grades)
                </option>
              </select>
            </div>

            {/* Mobile / Tablet status tabs */}
            <div className="flex flex-wrap gap-1.5 lg:hidden">
              {(['all', ...BOOKING_STATUSES] as StatusFilter[]).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`min-h-[36px] rounded-md px-3 py-1.5 text-xs font-semibold capitalize ${
                    statusFilter === st
                      ? 'bg-[#141517] text-white'
                      : 'border border-black/12 bg-white text-[#3D4148]'
                  }`}
                >
                  {st} ({counts[st]})
                </button>
              ))}
            </div>
          </div>

          {/* Data error state */}
          {dataError && (
            <div
              role="alert"
              className="mt-6 rounded-md border border-[#DC2626]/30 bg-[#FEE2E2] p-4 text-sm text-[#991B1B]"
            >
              Failed to load bookings: {dataError}
            </div>
          )}

          {/* Bookings table */}
          <div className="mt-5 overflow-hidden rounded-lg border border-black/10 bg-white">
            {loadingData ? (
              <div className="divide-y divide-black/8">
                {[1, 2, 3, 4].map((row) => (
                  <div
                    key={row}
                    className="grid grid-cols-6 gap-4 px-5 py-4"
                    aria-hidden="true"
                  >
                    <div className="h-4 rounded bg-black/8" />
                    <div className="h-4 rounded bg-black/8" />
                    <div className="h-4 rounded bg-black/8" />
                    <div className="h-4 rounded bg-black/8" />
                    <div className="h-4 rounded bg-black/8" />
                    <div className="h-4 rounded bg-black/8" />
                  </div>
                ))}
              </div>
            ) : filteredBookings.length === 0 ? (
              <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-md bg-[#F6F3EE] text-[#5A5E66]">
                  <Inbox className="h-6 w-6" aria-hidden="true" />
                </div>
                <h2 className="mt-4 font-display text-lg font-bold text-[#141517]">
                  {bookings.length === 0 ? 'No Bookings Recorded Yet' : 'No Matching Bookings'}
                </h2>
                <p className="mt-1 max-w-md text-sm text-[#5A5E66]">
                  {bookings.length === 0
                    ? 'Customer orders submitted from the website quote form will appear here automatically. You can also log phone or WhatsApp bookings manually.'
                    : 'Try clearing your search terms or switching to All Bookings.'}
                </p>
                {bookings.length === 0 ? (
                  <button
                    type="button"
                    onClick={openCreateModal}
                    className="mt-5 inline-flex min-h-[42px] items-center gap-2 rounded-md bg-[#E85D1A] px-4 py-2 text-sm font-semibold text-white hover:bg-[#CC4B0E]"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    <span>Log First Booking</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setMaterialFilter('all');
                      setStatusFilter('all');
                    }}
                    className="mt-5 inline-flex min-h-[40px] items-center rounded-md border border-black/15 px-4 py-2 text-sm font-semibold text-[#141517] hover:bg-black/5"
                  >
                    Reset Filters
                  </button>
                )}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[920px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-black/10 bg-[#F6F3EE]/70 text-xs font-semibold text-[#5A5E66]">
                      <th className="px-4 py-3">Booking ID</th>
                      <th className="px-4 py-3">Customer</th>
                      <th className="px-4 py-3">Material &amp; Qty</th>
                      <th className="px-4 py-3">Delivery Site</th>
                      <th className="px-4 py-3">Appointment</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-black/8">
                    {filteredBookings.map((booking) => {
                      const statusMeta = STATUS_META[booking.status];
                      const StatusIcon = statusMeta.Icon;
                      const isBusy = busyRowId === booking.id;
                      const isConfirmingDelete = confirmDeleteId === booking.id;

                      return (
                        <tr
                          key={booking.id}
                          className="transition-colors hover:bg-[#F6F3EE]/50"
                        >
                          <td className="px-4 py-3.5 align-top">
                            <div className="font-mono text-xs font-medium text-[#141517] tabular-nums">
                              {booking.bookingCode}
                            </div>
                            <div className="mt-0.5 font-mono text-[11px] text-[#5A5E66] tabular-nums">
                              {formatCreatedAt(booking.createdAt)}
                            </div>
                          </td>

                          <td className="px-4 py-3.5 align-top">
                            <div className="font-semibold text-[#141517]">
                              {booking.customerName}
                            </div>
                            <a
                              href={`tel:${booking.phoneNumber.replace(/\s+/g, '')}`}
                              className="mt-0.5 inline-flex items-center gap-1 font-mono text-xs text-[#5A5E66] hover:text-[#E85D1A] tabular-nums"
                            >
                              <Phone className="h-3 w-3" aria-hidden="true" />
                              <span>{booking.phoneNumber}</span>
                            </a>
                          </td>

                          <td className="px-4 py-3.5 align-top">
                            <div className="font-medium text-[#141517]">{booking.material}</div>
                            <div className="mt-0.5 font-mono text-xs text-[#5A5E66] tabular-nums">
                              {booking.quantity} {booking.unit}
                            </div>
                          </td>

                          <td className="max-w-[210px] px-4 py-3.5 align-top">
                            <div className="line-clamp-2 text-xs leading-relaxed text-[#2A2D33]">
                              {booking.deliveryLocation}
                            </div>
                            {booking.assignedVehicle && (
                              <div className="mt-1 font-mono text-[11px] text-[#D94E0F] tabular-nums">
                                Truck: {booking.assignedVehicle}
                              </div>
                            )}
                          </td>

                          <td className="px-4 py-3.5 align-top">
                            <div className="inline-flex items-center gap-1.5 font-mono text-xs text-[#141517] tabular-nums">
                              <Calendar className="h-3.5 w-3.5 text-[#5A5E66]" aria-hidden="true" />
                              <span>{booking.preferredDate}</span>
                            </div>
                            <div className="mt-0.5 text-xs text-[#5A5E66]">
                              {booking.preferredSlot}
                            </div>
                          </td>

                          <td className="px-4 py-3.5 align-top">
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-semibold ${statusMeta.bgClass} ${statusMeta.textClass}`}
                            >
                              <StatusIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                              <span>{statusMeta.label}</span>
                            </span>
                          </td>

                          <td className="px-4 py-3.5 text-right align-top">
                            {isConfirmingDelete ? (
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => handleDelete(booking)}
                                  className="min-h-[34px] rounded-md bg-[#DC2626] px-2.5 py-1 text-xs font-semibold text-white hover:bg-[#B91C1C]"
                                >
                                  Delete
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="min-h-[34px] rounded-md border border-black/15 px-2.5 py-1 text-xs font-semibold text-[#141517] hover:bg-black/5"
                                >
                                  Keep
                                </button>
                              </div>
                            ) : (
                              <div className="inline-flex items-center justify-end gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => openEditModal(booking)}
                                  className="inline-flex min-h-[34px] items-center gap-1 rounded-md border border-black/15 bg-white px-2.5 py-1 text-xs font-semibold text-[#141517] transition-colors hover:border-[#E85D1A] hover:text-[#E85D1A]"
                                >
                                  <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>Edit</span>
                                </button>

                                {booking.status !== 'cancelled' &&
                                  booking.status !== 'completed' && (
                                    <button
                                      type="button"
                                      disabled={isBusy}
                                      onClick={() => handleQuickStatus(booking, 'cancelled')}
                                      className="inline-flex min-h-[34px] items-center gap-1 rounded-md border border-[#DC2626]/30 bg-white px-2.5 py-1 text-xs font-semibold text-[#B91C1C] transition-colors hover:bg-[#FEE2E2]"
                                    >
                                      <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                                      <span>Cancel</span>
                                    </button>
                                  )}

                                <button
                                  type="button"
                                  aria-label={`Delete booking ${booking.bookingCode}`}
                                  onClick={() => setConfirmDeleteId(booking.id)}
                                  className="inline-flex min-h-[34px] min-w-[34px] items-center justify-center rounded-md border border-black/12 text-[#5A5E66] transition-colors hover:border-[#DC2626]/40 hover:text-[#DC2626]"
                                >
                                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                </button>
                              </div>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Create / Edit Appointment Slide-Over Modal */}
      {editorOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={editingRecord ? `Edit ${editingRecord.bookingCode}` : 'New Booking'}
          onClick={() => setEditorOpen(false)}
          className="fixed inset-0 z-50 flex justify-end bg-[#111214]/65 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full max-w-xl flex-col bg-white text-[#141517] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-black/10 px-6 py-4">
              <div>
                <p className="font-mono text-xs font-medium text-[#D94E0F] tabular-nums">
                  {editingRecord ? editingRecord.bookingCode : 'MANUAL DISPATCH ENTRY'}
                </p>
                <h2 className="font-display text-lg font-bold">
                  {editingRecord ? 'Manage & Edit Appointment' : 'Log New Customer Booking'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                aria-label="Close editor"
                className="flex h-10 w-10 items-center justify-center rounded-md border border-black/12 text-[#141517] hover:bg-black/5"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form
              onSubmit={handleSaveEditor}
              className="flex-1 space-y-4 overflow-y-auto px-6 py-5"
            >
              {editorError && (
                <div
                  role="alert"
                  className="rounded-md border border-[#DC2626]/30 bg-[#FEE2E2] p-3 text-xs font-medium text-[#991B1B]"
                >
                  {editorError}
                </div>
              )}

              {editingRecord && (
                <div className="rounded-md border border-black/10 bg-[#F6F3EE] p-3.5">
                  <div className="text-xs font-semibold text-[#5A5E66]">
                    Appointment Status
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {BOOKING_STATUSES.map((st) => {
                      const active = editorForm.status === st;
                      return (
                        <button
                          key={st}
                          type="button"
                          onClick={() => setEditorForm({...editorForm, status: st})}
                          className={`min-h-[34px] rounded-md px-3 py-1 text-xs font-semibold capitalize transition-colors ${
                            active
                              ? 'bg-[#141517] text-white'
                              : 'border border-black/15 bg-white text-[#3D4148] hover:border-black/30'
                          }`}
                        >
                          {st}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-[#141517]">
                    Customer / Company Name
                  </label>
                  <input
                    type="text"
                    required
                    value={editorForm.customerName}
                    onChange={(e) =>
                      setEditorForm({...editorForm, customerName: e.target.value})
                    }
                    className="mt-1 min-h-[42px] w-full rounded-md border border-black/15 px-3 py-2 text-sm focus:border-[#E85D1A] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#141517]">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    required
                    value={editorForm.phoneNumber}
                    onChange={(e) =>
                      setEditorForm({...editorForm, phoneNumber: e.target.value})
                    }
                    className="mt-1 min-h-[42px] w-full rounded-md border border-black/15 px-3 py-2 font-mono text-sm focus:border-[#E85D1A] focus:outline-none tabular-nums"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-[#141517]">Material</label>
                  <select
                    value={editorForm.material}
                    onChange={(e) =>
                      setEditorForm({...editorForm, material: e.target.value})
                    }
                    className="mt-1 min-h-[42px] w-full rounded-md border border-black/15 bg-white px-3 py-2 text-sm focus:border-[#E85D1A] focus:outline-none"
                  >
                    {PRODUCTS.map((p) => (
                      <option key={p.id} value={p.name}>
                        {p.name}
                      </option>
                    ))}
                    <option value="Bulk Mixed Order (Multiple Grades)">
                      Bulk Mixed Order (Multiple Grades)
                    </option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#141517]">Quantity</label>
                  <div className="mt-1 flex gap-2">
                    <input
                      type="text"
                      required
                      value={editorForm.quantity}
                      onChange={(e) =>
                        setEditorForm({...editorForm, quantity: e.target.value})
                      }
                      className="min-h-[42px] w-full flex-1 rounded-md border border-black/15 px-3 py-2 font-mono text-sm focus:border-[#E85D1A] focus:outline-none tabular-nums"
                    />
                    <select
                      value={editorForm.unit}
                      onChange={(e) =>
                        setEditorForm({
                          ...editorForm,
                          unit: e.target.value as BookingUnit,
                        })
                      }
                      className="min-h-[42px] rounded-md border border-black/15 bg-white px-2.5 py-2 text-sm focus:border-[#E85D1A] focus:outline-none"
                    >
                      <option value="Tons">Tons</option>
                      <option value="CFT">CFT</option>
                      <option value="Tipper Loads">Tipper Loads</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-[#141517]">
                    Appointment Date
                  </label>
                  <input
                    type="date"
                    value={
                      /^\d{4}-\d{2}-\d{2}$/.test(editorForm.preferredDate)
                        ? editorForm.preferredDate
                        : getDefaultDate()
                    }
                    onChange={(e) =>
                      setEditorForm({...editorForm, preferredDate: e.target.value})
                    }
                    className="mt-1 min-h-[42px] w-full rounded-md border border-black/15 px-3 py-2 font-mono text-sm focus:border-[#E85D1A] focus:outline-none tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#141517]">
                    Delivery Time Window
                  </label>
                  <select
                    value={editorForm.preferredSlot}
                    onChange={(e) =>
                      setEditorForm({
                        ...editorForm,
                        preferredSlot: e.target.value as PreferredSlot,
                      })
                    }
                    className="mt-1 min-h-[42px] w-full rounded-md border border-black/15 bg-white px-3 py-2 text-sm focus:border-[#E85D1A] focus:outline-none"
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
                <label className="block text-xs font-semibold text-[#141517]">
                  Delivery Location / Site Address
                </label>
                <input
                  type="text"
                  required
                  value={editorForm.deliveryLocation}
                  onChange={(e) =>
                    setEditorForm({...editorForm, deliveryLocation: e.target.value})
                  }
                  className="mt-1 min-h-[42px] w-full rounded-md border border-black/15 px-3 py-2 text-sm focus:border-[#E85D1A] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#141517]">
                  Assigned Tipper / Vehicle Number
                </label>
                <input
                  type="text"
                  placeholder="e.g., KA-40-AB-4421 (10-Wheel Tipper)"
                  value={editorForm.assignedVehicle}
                  onChange={(e) =>
                    setEditorForm({...editorForm, assignedVehicle: e.target.value})
                  }
                  className="mt-1 min-h-[42px] w-full rounded-md border border-black/15 px-3 py-2 font-mono text-sm placeholder:font-sans focus:border-[#E85D1A] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#141517]">
                  Customer Instructions
                </label>
                <textarea
                  rows={2}
                  value={editorForm.requirements}
                  onChange={(e) =>
                    setEditorForm({...editorForm, requirements: e.target.value})
                  }
                  className="mt-1 w-full rounded-md border border-black/15 px-3 py-2 text-sm focus:border-[#E85D1A] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#141517]">
                  Internal Dispatch Notes
                </label>
                <textarea
                  rows={2}
                  placeholder="Weighbridge ticket #, driver contact, or cancellation reason..."
                  value={editorForm.adminNotes}
                  onChange={(e) =>
                    setEditorForm({...editorForm, adminNotes: e.target.value})
                  }
                  className="mt-1 w-full rounded-md border border-black/15 px-3 py-2 text-sm focus:border-[#E85D1A] focus:outline-none"
                />
              </div>

              {editingRecord && (
                <div className="pt-1">
                  <a
                    href={buildWhatsAppUrl(
                      `Hello ${editorForm.customerName}, regarding your MKN TRADERS booking ${editingRecord.bookingCode} (${editorForm.material}, ${editorForm.quantity} ${editorForm.unit}) — Status: ${editorForm.status.toUpperCase()}.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[40px] items-center gap-2 rounded-md border border-[#15803D] px-3.5 py-2 text-xs font-semibold text-[#15803D] hover:bg-[#15803D] hover:text-white"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    <span>Message Customer Update on WhatsApp</span>
                  </a>
                </div>
              )}

              <div className="flex items-center justify-end gap-3 border-t border-black/10 pt-4">
                <button
                  type="button"
                  onClick={() => setEditorOpen(false)}
                  className="min-h-[44px] rounded-md border border-black/15 px-4 py-2 text-sm font-semibold text-[#141517] hover:bg-black/5"
                >
                  Close
                </button>
                <button
                  type="submit"
                  disabled={savingEditor}
                  className="min-h-[44px] rounded-md bg-[#E85D1A] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#CC4B0E] disabled:opacity-60"
                >
                  {savingEditor
                    ? 'Saving...'
                    : editingRecord
                      ? 'Save Changes'
                      : 'Create Booking'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
