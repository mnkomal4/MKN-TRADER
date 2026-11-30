export type BookingUnit = 'Tons' | 'CFT' | 'Tipper Loads';

export type PreferredSlot =
  | 'Morning (6AM - 12PM)'
  | 'Afternoon (12PM - 4PM)'
  | 'Evening (4PM - 8PM)'
  | 'Flexible';

export type BookingStatus =
  | 'pending'
  | 'confirmed'
  | 'dispatched'
  | 'completed'
  | 'cancelled';

export const PREFERRED_SLOTS: PreferredSlot[] = [
  'Morning (6AM - 12PM)',
  'Afternoon (12PM - 4PM)',
  'Evening (4PM - 8PM)',
  'Flexible',
];

export const BOOKING_STATUSES: BookingStatus[] = [
  'pending',
  'confirmed',
  'dispatched',
  'completed',
  'cancelled',
];

export interface BookingRecord {
  id: string;
  bookingCode: string;
  customerName: string;
  phoneNumber: string;
  material: string;
  quantity: string;
  unit: BookingUnit;
  deliveryLocation: string;
  preferredDate: string;
  preferredSlot: PreferredSlot;
  requirements: string;
  adminNotes: string;
  assignedVehicle: string;
  status: BookingStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CreateBookingInput {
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

export interface UpdateBookingInput {
  customerName: string;
  phoneNumber: string;
  material: string;
  quantity: string;
  unit: BookingUnit;
  deliveryLocation: string;
  preferredDate: string;
  preferredSlot: PreferredSlot;
  requirements: string;
  adminNotes: string;
  assignedVehicle: string;
  status: BookingStatus;
}

export interface AdminAuthStatus {
  configured: boolean;
  envOverride: boolean;
  storageMode: 'postgresql' | 'local-disk';
  authenticated: boolean;
  username: string | null;
}

async function parseApiResponse<T>(res: Response): Promise<T> {
  const data = (await res.json().catch(() => ({}))) as T & {error?: string};
  if (!res.ok) {
    throw new Error(data?.error || `Request failed with status ${res.status}`);
  }
  return data;
}

export async function createCustomerBooking(
  input: CreateBookingInput
): Promise<{id: string; bookingCode: string}> {
  const res = await fetch('/api/bookings', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify(input),
  });
  return parseApiResponse<{id: string; bookingCode: string}>(res);
}

export async function getAdminAuthStatus(token?: string | null): Promise<AdminAuthStatus> {
  const headers: Record<string, string> = {};
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  const res = await fetch('/api/admin/auth/status', {headers});
  return parseApiResponse<AdminAuthStatus>(res);
}

export async function setupAdminAccount(
  username: string,
  password: string
): Promise<{token: string; username: string}> {
  const res = await fetch('/api/admin/setup', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({username, password}),
  });
  return parseApiResponse<{token: string; username: string}>(res);
}

export async function loginAdminAccount(
  username: string,
  password: string
): Promise<{token: string; username: string}> {
  const res = await fetch('/api/admin/login', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({username, password}),
  });
  return parseApiResponse<{token: string; username: string}>(res);
}

export async function fetchAdminBookings(token: string): Promise<BookingRecord[]> {
  const res = await fetch('/api/admin/bookings', {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  const data = await parseApiResponse<{bookings: BookingRecord[]}>(res);
  return data.bookings;
}

export async function createAdminBooking(
  token: string,
  input: UpdateBookingInput
): Promise<BookingRecord> {
  const res = await fetch('/api/admin/bookings', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(input),
  });
  const data = await parseApiResponse<{booking: BookingRecord}>(res);
  return data.booking;
}

export async function updateBookingRecord(
  token: string,
  id: string,
  updates: UpdateBookingInput
): Promise<BookingRecord> {
  const res = await fetch(`/api/admin/bookings/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(updates),
  });
  const data = await parseApiResponse<{booking: BookingRecord}>(res);
  return data.booking;
}

export async function updateBookingStatus(
  token: string,
  id: string,
  booking: BookingRecord,
  nextStatus: BookingStatus
): Promise<BookingRecord> {
  return updateBookingRecord(token, id, {
    customerName: booking.customerName,
    phoneNumber: booking.phoneNumber,
    material: booking.material,
    quantity: booking.quantity,
    unit: booking.unit,
    deliveryLocation: booking.deliveryLocation,
    preferredDate: booking.preferredDate,
    preferredSlot: booking.preferredSlot,
    requirements: booking.requirements,
    adminNotes: booking.adminNotes,
    assignedVehicle: booking.assignedVehicle,
    status: nextStatus,
  });
}

export async function deleteBookingRecord(token: string, id: string): Promise<void> {
  const res = await fetch(`/api/admin/bookings/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  await parseApiResponse<{deleted: boolean}>(res);
}
