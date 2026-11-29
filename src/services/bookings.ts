import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  type Unsubscribe,
} from 'firebase/firestore';
import {db, handleFirestoreError, OperationType} from '../firebase';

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
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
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

function generateBookingId(): string {
  const randomPart = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `bk_${Date.now()}_${randomPart}`;
}

function generateBookingCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 6; i++) {
    suffix += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `MKN-${suffix}`;
}

function clampString(value: string, maxLen: number): string {
  return value.trim().slice(0, maxLen);
}

export async function createCustomerBooking(
  input: CreateBookingInput
): Promise<{id: string; bookingCode: string}> {
  const id = generateBookingId();
  const bookingCode = generateBookingCode();
  const path = `bookings/${id}`;

  const payload = {
    bookingCode,
    customerName: clampString(input.customerName, 100),
    phoneNumber: clampString(input.phoneNumber, 20),
    material: clampString(input.material, 80),
    quantity: clampString(input.quantity, 30),
    unit: input.unit,
    deliveryLocation: clampString(input.deliveryLocation, 200),
    preferredDate: clampString(input.preferredDate || 'Immediate', 30),
    preferredSlot: input.preferredSlot,
    requirements: clampString(input.requirements, 600),
    adminNotes: '',
    assignedVehicle: '',
    status: 'pending' as BookingStatus,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'bookings', id), payload);
    return {id, bookingCode};
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function createAdminBooking(
  input: UpdateBookingInput
): Promise<{id: string; bookingCode: string}> {
  const id = generateBookingId();
  const bookingCode = generateBookingCode();
  const path = `bookings/${id}`;

  const payload = {
    bookingCode,
    customerName: clampString(input.customerName, 100),
    phoneNumber: clampString(input.phoneNumber, 20),
    material: clampString(input.material, 80),
    quantity: clampString(input.quantity, 30),
    unit: input.unit,
    deliveryLocation: clampString(input.deliveryLocation, 200),
    preferredDate: clampString(input.preferredDate || 'Immediate', 30),
    preferredSlot: input.preferredSlot,
    requirements: clampString(input.requirements, 600),
    adminNotes: clampString(input.adminNotes, 600),
    assignedVehicle: clampString(input.assignedVehicle, 60),
    status: input.status,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'bookings', id), payload);
    return {id, bookingCode};
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export function subscribeToBookings(
  onData: (bookings: BookingRecord[]) => void,
  onError: (error: Error) => void
): Unsubscribe {
  const bookingsQuery = query(
    collection(db, 'bookings'),
    orderBy('createdAt', 'desc')
  );

  return onSnapshot(
    bookingsQuery,
    (snapshot) => {
      const records: BookingRecord[] = snapshot.docs.map((docSnap) => {
        const data = docSnap.data();
        return {
          id: docSnap.id,
          bookingCode: String(data.bookingCode ?? ''),
          customerName: String(data.customerName ?? ''),
          phoneNumber: String(data.phoneNumber ?? ''),
          material: String(data.material ?? ''),
          quantity: String(data.quantity ?? ''),
          unit: (data.unit as BookingUnit) ?? 'Tons',
          deliveryLocation: String(data.deliveryLocation ?? ''),
          preferredDate: String(data.preferredDate ?? 'Immediate'),
          preferredSlot: (data.preferredSlot as PreferredSlot) ?? 'Flexible',
          requirements: String(data.requirements ?? ''),
          adminNotes: String(data.adminNotes ?? ''),
          assignedVehicle: String(data.assignedVehicle ?? ''),
          status: (data.status as BookingStatus) ?? 'pending',
          createdAt: data.createdAt instanceof Timestamp ? data.createdAt : null,
          updatedAt: data.updatedAt instanceof Timestamp ? data.updatedAt : null,
        };
      });
      onData(records);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, 'bookings');
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export async function updateBookingRecord(
  id: string,
  updates: UpdateBookingInput
): Promise<void> {
  const path = `bookings/${id}`;
  try {
    await updateDoc(doc(db, 'bookings', id), {
      customerName: clampString(updates.customerName, 100),
      phoneNumber: clampString(updates.phoneNumber, 20),
      material: clampString(updates.material, 80),
      quantity: clampString(updates.quantity, 30),
      unit: updates.unit,
      deliveryLocation: clampString(updates.deliveryLocation, 200),
      preferredDate: clampString(updates.preferredDate || 'Immediate', 30),
      preferredSlot: updates.preferredSlot,
      requirements: clampString(updates.requirements, 600),
      adminNotes: clampString(updates.adminNotes, 600),
      assignedVehicle: clampString(updates.assignedVehicle, 60),
      status: updates.status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateBookingStatus(
  id: string,
  booking: BookingRecord,
  nextStatus: BookingStatus,
  adminNoteAppend?: string
): Promise<void> {
  return updateBookingRecord(id, {
    customerName: booking.customerName,
    phoneNumber: booking.phoneNumber,
    material: booking.material,
    quantity: booking.quantity,
    unit: booking.unit,
    deliveryLocation: booking.deliveryLocation,
    preferredDate: booking.preferredDate,
    preferredSlot: booking.preferredSlot,
    requirements: booking.requirements,
    adminNotes: adminNoteAppend ?? booking.adminNotes,
    assignedVehicle: booking.assignedVehicle,
    status: nextStatus,
  });
}

export async function deleteBookingRecord(id: string): Promise<void> {
  const path = `bookings/${id}`;
  try {
    await deleteDoc(doc(db, 'bookings', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
