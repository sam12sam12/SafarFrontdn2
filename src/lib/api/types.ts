import type { ImageSourcePropType } from "react-native";

export type City = "Kandahar" | "Kabul";
export type ServiceType = "shared" | "vip";
export type PaymentMethod = "hesabpay" | "cash";

export type TripStatus =
  | "scheduled"
  | "boarding"
  | "on-road"
  | "full"
  | "needs-driver"
  | "draft"
  | "completed";

export type DriverStatus = "on-road" | "trip-today" | "free" | "rest";
export type BookingStatus = "new" | "confirmed" | "rejected" | "cancelled" | "completed";

type DriverReview = {
  author: string;
  initials: string;
  rating: number;
  text: string;
  route: string;
  ago: string;
};

export type Driver = {
  id: string;
  name: string;
  initials: string;
  rating: number;
  tripsThisMonth: number;
  totalTrips: number;
  base: City;
  status: DriverStatus;
  statusNote: string;
  phone: string;
  /** Sign-in address that carries the driver role. */
  email?: string;
  vehicleModel: string;
  plate: string;
  photo?: ImageSourcePropType;
  permitEndsInDays?: number;
  joinedLabel: string;
  homeTerminal: string;
  emergencyContact: string;
  vehicleColor?: string;
  nextServiceKm?: number;
  motValid?: string;
  permitExpiry?: string;
  licenceValid?: string;
  inspectionKm?: number;
  canTakeTrips?: boolean;
  fatherName?: string;
  tazkiraNo?: string;
  licenceNo?: string;
  nameRelation?: string;
  reviewCount?: number;
  online?: boolean;
  review?: DriverReview;
  reviews?: DriverReview[];
};

type SeatStatus = "available" | "paid" | "due" | "walk-in" | "driver";

export type Seat = {
  /** "01" … "04" */
  id: string;
  status: SeatStatus;
  occupant?: string;
  price: number;
  legroom?: boolean;
  note?: string;
};

/** The assigned captain as embedded in a trip response. */
export type TripDriver = {
  id: string;
  name: string;
  initials: string;
  rating: number;
  totalTrips: number;
  vehicleModel: string;
  plate: string;
  photo?: ImageSourcePropType;
};

export type Trip = {
  id: string;
  code: string;
  from: City;
  to: City;
  /** ISO date, e.g. 2026-11-19 */
  date: string;
  departTime: string;
  departPeriod: "AM" | "PM";
  arriveTime: string;
  arrivePeriod: "AM" | "PM";
  duration: string;
  distanceKm: number;
  service: ServiceType;
  price: number;
  /** Shared trips only: fare of seat 01 (extra legroom). Defaults to 150. */
  frontSeatPrice?: number;
  seatsTotal: number;
  seatsBooked: number;
  driverId?: string;
  /** Embedded captain — present on every trip the API returns. */
  driver?: TripDriver;
  vehiclePlate: string;
  status: TripStatus;
  boardingPoint: string;
  dropOffPoint: string;
  /** 0–100, only for trips on the road */
  progress?: number;
  locationLabel?: string;
  etaLabel?: string;
  dispatchNote?: string;
  reportTime?: string;
  gate?: string;
  /** Real driver-recorded lifecycle timestamps. */
  boardingStartedAt?: string;
  departedAt?: string;
  completedAt?: string;
};

export type BookingPassenger = {
  seat: string;
  name: string;
  phone?: string;
  price: number;
  boardedAt?: string;
  noShowAt?: string;
};

export type Booking = {
  id: string;
  code: string;
  tripId: string;
  passengerName: string;
  initials: string;
  phone: string;
  seats: string[];
  /** One row per live seat: ticket, manifest and conductor's list. */
  passengers: BookingPassenger[];
  people: number;
  luggage?: string;
  pickup?: string;
  amount: number;
  payment: PaymentMethod;
  paymentStatus: "paid" | "unpaid";
  /** Ops refund state — never inferred from payment status. */
  refundStatus: "none" | "pending" | "refunded";
  refundedAt?: string;
  status: BookingStatus;
  /** ISO datetime the booking was created — rendered relative per language. */
  createdAt: string;
  /** ISO datetime the passenger called the booking off. */
  cancelledAt?: string;
  /** ISO datetime a driver confirmed cash on this booking. */
  paymentCollectedAt?: string;
  /** 1–5 stars the passenger gave the driver after the trip. */
  rating?: number;
  /** Optional review text that ships with the rating. */
  review?: string;
  reference?: string;
  thirdTrip?: boolean;
  kids?: string;
  note?: string;
};

export type OwnerStats = {
  monthLabel: string;
  booked: number;
  collected: number;
  pendingAmount: number;
  pendingBookings: number;
  driverShare: number;
  payoutsPaid: number;
  driverBalance: number;
  /** @deprecated use `booked` */
  revenue: number;
  /** @deprecated use `driverShare` */
  driverPay: number;
  trips: number;
  seatsSold: number;
  seatsCapacity: number;
  bookings: number;
  avgBookingValue: number;
  carsFullPct: number;
  cancelled: number;
  rejected: number;
  cancelledPct: number;
  weekly: { label: string; value: number; date?: string }[];
  byService: { label: string; value: number; pct: number }[];
  byPayment: { label: string; value: number; pct: number }[];
  byDirection: { label: string; value: number; pct: number }[];
  /** Name and rating ride along, so the card renders without the roster. */
  topDrivers: {
    driverId: string;
    name?: string;
    initials?: string;
    rating?: number;
    photoUrl?: string;
    value: number;
    revenue: number;
  }[];
};

export type DriverPayout = {
  id: string;
  label: string;
  meta: string;
  amount: number;
  status: "pending" | "paid";
  periodStart: string;
  paidAt: string | null;
  tripsCount: number;
  note: string | null;
};

export type DriverStats = {
  monthLabel: string;
  gross: number;
  earned: number;
  collected: number;
  trips: number;
  assigned: number;
  paid: number;
  balance: number;
  nextPayoutDate: string;
  passengers: number;
  km: number;
  hours: number;
  rating: number;
  completionPct: number;
  weekly: { label: string; value: number }[];
  byDirection: { label: string; value: number }[];
  byService: { label: string; value: number }[];
  payouts: DriverPayout[];
  lifetimeTrips: number;
  lifetimeKm: number;
};

/** One driver's assigned trip with the live manifest. */
export type DriverTripDetail = {
  trip: Trip;
  seats: Seat[];
  bookings: Booking[];
};

export type SavedPassengerRelation = "family" | "friend" | "colleague";

/** A companion the passenger books for regularly. */
export type SavedPassenger = {
  id: string;
  name: string;
  phone: string;
  relation: SavedPassengerRelation;
};

export type PassengerProfile = {
  /** The account's portal role, decided by the backend. */
  role: "passenger" | "driver" | "owner" | "admin";
  name: string;
  initials: string;
  /** Uploaded avatar URL, or null when the account has none. */
  avatarUrl?: string | null;
  phone: string;
  email: string;
  trips: number;
  savedPassengers: number;
  joinedLabel: string;
};

/** Who sent a support chat message. */
export type SupportSender = "user" | "assistant";

/** What a support message carries — the bubble picks its renderer from this,
 * exactly like Bazar56's chat. `image` may still have a caption in `text`. */
export type SupportMessageKind = "text" | "image" | "voice";

export type SupportMessage = {
  id: string;
  sender: SupportSender;
  kind?: SupportMessageKind;
  text: string;
  /** Up to four photos on an `image` message. */
  images?: string[];
  /** A voice note the passenger or the desk recorded. */
  audioUrl?: string | null;
  audioDurationSeconds?: number | null;
  /** ISO timestamp — formatted relative to the message time at render time. */
  at: string;
  /** Server-owned; never a local flag. */
  editedAt?: string | null;
  deletedAt?: string | null;
};

/** Denormalised last message on a conversation row, so both inboxes render a
 * preview, kind icon and receipt without loading the thread. */
export type SupportLastMessage = {
  kind: SupportMessageKind;
  preview: string;
  sender: SupportSender;
  deleted: boolean;
  at: string;
};

export type SupportConversation = {
  id: string;
  /** The opening question — doubles as the conversation's title. */
  topic: string;
  /** The newest page of history, oldest first. */
  messages: SupportMessage[];
  lastMessage?: SupportLastMessage | null;
  /** ISO timestamp of the latest message — drives list order and the time label. */
  updatedAt: string;
  /** Still waiting on the desk, or a human has already replied. */
  handledBy: "assistant" | "agent";
  /** Set on every row the owner's inbox loads. */
  passengerId?: string;
  passengerName?: string;
  passengerAvatarUrl?: string | null;
  /** Unread counts, one per viewer. */
  unreadForOwner?: number;
  unreadForUser?: number;
  /** The other side's watermarks, relative to the signed-in viewer — the
   * client derives sent/delivered/seen receipts from these. */
  otherLastReadAt?: string | null;
  otherLastDeliveredAt?: string | null;
  /** True when an older page exists before `messages[0]`. */
  hasMoreMessages?: boolean;
};

export type NotificationRole = "passenger" | "driver" | "owner";

export type NotificationTone = "primary" | "success" | "warning" | "error" | "slate";

export type AppNotification = {
  id: string;
  role: NotificationRole;
  icon: string;
  tone: NotificationTone;
  /** The trigger that wrote it (`booking_confirmed`, `trip_assigned`…) — used
   * to deep-link on tap. */
  type: string;
  /** tripId / bookingId / conversationId for the screen the tap opens. */
  data: Record<string, unknown>;
  title: string;
  body: string;
  /** ISO timestamp — formatted relative to the demo "now" at render time. */
  at: string;
  read: boolean;
};
