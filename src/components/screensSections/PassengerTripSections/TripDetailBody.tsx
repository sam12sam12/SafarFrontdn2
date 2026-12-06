import { useRouter } from "expo-router";
import { View } from "react-native";

import { BookingSeatsCard } from "@/components/screensSections/BookingConfirmedSections/BookingSeatsCard";
import { TripMilestonesCard } from "@/components/screensSections/PassengerTripSections/TripMilestonesCard";
import { TripStatusCard } from "@/components/screensSections/PassengerTripSections/TripStatusCard";
import { TripTicketActions } from "@/components/screensSections/PassengerTripSections/TripTicketActions";
import { TripCard } from "@/components/trip/TripCard";
import { TripMap } from "@/components/trip/TripMap";
import { LazyMountView } from "@/components/ui/LazyMountView";
import type { useTripDetail } from "@/hooks/useTripDetail";
import { hasDeparted } from "@/lib/dates";

/** Hero → own seats → own-ticket actions → map → live status → milestones. */
export function TripDetailBody({
  detail,
}: {
  detail: ReturnType<typeof useTripDetail>;
}) {
  const router = useRouter();
  const { trip, driver, myBooking } = detail;
  if (!trip) return null;

  return (
    <View className="px-4 gap-3">
      {/* The same highlighted card the owner/driver boards lead with, minus
       * fare and actions — this screen is already the trip. */}
      <TripCard
        trip={trip}
        driver={driver}
        variant="passenger"
        featured
        showFooter={false}
        onDriverPress={
          trip.driverId
            ? () =>
                router.push({
                  pathname: "/passenger/driver/[id]",
                  params: { id: trip.driverId! },
                })
            : undefined
        }
      />

      {/* A booking on this departure — confirmed or still a request — shows
       * which seats it holds, so the ticket never has to be opened to know. */}
      {myBooking ? <BookingSeatsCard booking={myBooking} trip={trip} /> : null}

      {myBooking ? (
        <TripTicketActions
          trip={trip}
          driverPhone={driver?.phone}
          seats={myBooking.seats}
          canCancel={detail.status === "scheduled"}
          onCancel={() => detail.setCancelOpen(true)}
          onEdit={
            myBooking.status === "new" &&
            !hasDeparted(trip.date, trip.departTime, trip.departPeriod)
              ? () =>
                  router.push({
                    pathname: "/passenger/edit-request/[id]",
                    params: { id: myBooking.id },
                  })
              : undefined
          }
        />
      ) : null}

      {/* the map is a native view — mount it after the push transition so it
       * does not compete with the animation */}
      <LazyMountView>
        <TripMap height={190} driver={driver} from={trip.from} to={trip.to} />
      </LazyMountView>

      <TripStatusCard
        live={detail.live}
        boarding={detail.boarding}
        done={detail.done}
        available={detail.available}
        price={trip.price}
        boardingPoint={trip.boardingPoint}
        myBooking={myBooking}
        departLabel={detail.departLabel}
        arriveLabel={detail.arriveLabel}
      />

      <TripMilestonesCard
        stops={detail.stops}
        live={detail.live}
        done={detail.done}
      />
    </View>
  );
}
