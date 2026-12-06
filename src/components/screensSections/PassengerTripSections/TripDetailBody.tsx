import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { BookingSeatsCard } from "@/components/screensSections/BookingConfirmedSections/BookingSeatsCard";
import { TripMilestonesCard } from "@/components/screensSections/PassengerTripSections/TripMilestonesCard";
import { TripStatusCard } from "@/components/screensSections/PassengerTripSections/TripStatusCard";
import { TripTicketActions } from "@/components/screensSections/PassengerTripSections/TripTicketActions";
import { TripMap } from "@/components/trip/TripMap";
import { TripRouteHero } from "@/components/trip/TripRouteHero";
import { LazyMountView } from "@/components/ui/LazyMountView";
import { Skeleton } from "@/components/ui/Skeleton";
import type { useTripDetail } from "@/hooks/useTripDetail";
import { formatTripDate, hasDeparted } from "@/lib/dates";

/** Hero → own seats → own-ticket actions → map → live status → milestones. */
export function TripDetailBody({
  detail,
}: {
  detail: ReturnType<typeof useTripDetail>;
}) {
  const router = useRouter();
  const { i18n } = useTranslation();
  const { trip, driver, myBooking } = detail;
  if (!trip) return null;

  return (
    <View className="px-4 gap-3">
      <TripRouteHero
        trip={trip}
        driver={driver}
        onDriverPress={
          trip.driverId
            ? () =>
                router.push({
                  pathname: "/passenger/driver/[id]",
                  params: { id: trip.driverId! },
                })
            : undefined
        }
        dateText={formatTripDate(trip.date, i18n.language)}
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
