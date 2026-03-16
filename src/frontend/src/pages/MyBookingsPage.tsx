import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  BikeIcon,
  Calendar,
  Clock,
  IndianRupee,
  Loader2,
  MapPin,
} from "lucide-react";
import { motion } from "motion/react";
import { BookingStatus } from "../backend.d";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useCancelBooking, useUserBookings } from "../hooks/useQueries";

const statusConfig: Record<string, { label: string; className: string }> = {
  [BookingStatus.pending]: {
    label: "प्रतीक्षा / Pending",
    className: "status-pending",
  },
  [BookingStatus.active]: {
    label: "सक्रिय / Active",
    className: "status-active",
  },
  [BookingStatus.completed]: {
    label: "पूर्ण / Completed",
    className: "status-completed",
  },
  [BookingStatus.cancelled]: {
    label: "रद्द / Cancelled",
    className: "status-cancelled",
  },
};

export function MyBookingsPage() {
  const { identity, login } = useInternetIdentity();
  const { data: bookings, isLoading } = useUserBookings();
  const cancelBooking = useCancelBooking();

  if (!identity) {
    return (
      <main className="container mx-auto px-4 py-16 text-center">
        <div className="text-5xl mb-4">🔐</div>
        <h2 className="font-display text-2xl font-bold mb-2">
          लॉगिन आवश्यक / Login Required
        </h2>
        <p className="text-muted-foreground mb-6">
          अपनी बुकिंग देखने के लिए लॉगिन करें
        </p>
        <Button
          onClick={login}
          data-ocid="bookings.primary_button"
          className="bg-primary hover:bg-primary/90"
        >
          लॉगिन करें / Login
        </Button>
      </main>
    );
  }

  return (
    <main className="container mx-auto px-4 py-8">
      <motion.div
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <h1 className="font-display text-3xl font-bold mb-1">मेरी बुकिंग</h1>
        <p className="text-muted-foreground mb-8">My Bookings</p>
      </motion.div>

      {isLoading ? (
        <div className="space-y-4" data-ocid="bookings.loading_state">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-32 rounded-xl" />
          ))}
        </div>
      ) : !bookings || bookings.length === 0 ? (
        <div
          data-ocid="bookings.empty_state"
          className="text-center py-20 rounded-2xl bg-muted/50 border border-dashed border-border"
        >
          <div className="text-5xl mb-4">🚴</div>
          <h3 className="font-display text-xl font-semibold">कोई बुकिंग नहीं</h3>
          <p className="text-muted-foreground mt-1">
            No bookings yet — go explore bikes!
          </p>
        </div>
      ) : (
        <div className="space-y-4" data-ocid="bookings.list">
          {bookings.map((booking, i) => {
            const status = statusConfig[booking.status] ?? {
              label: booking.status,
              className: "status-completed",
            };
            return (
              <motion.div
                key={String(booking.id)}
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.07, duration: 0.35 }}
                data-ocid={`bookings.item.${i + 1}`}
              >
                <Card className="shadow-card hover:shadow-warm transition-shadow">
                  <CardContent className="p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="space-y-2 flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-display font-bold text-foreground">
                            बुकिंग #{String(booking.id)}
                          </span>
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${status.className}`}
                          >
                            {status.label}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1.5">
                            <MapPin className="w-3.5 h-3.5 text-primary flex-shrink-0" />
                            <span className="truncate">
                              {booking.pickupLocation}
                            </span>
                          </span>
                          <span className="flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5 text-primary flex-shrink-0" />
                            {booking.bookingDate}
                          </span>
                          <span className="flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5 text-primary flex-shrink-0" />
                            {String(booking.durationHours)} घंटे / hrs
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="text-right">
                          <div className="flex items-center gap-0.5 font-display font-bold text-xl text-primary">
                            <IndianRupee className="w-4 h-4" />
                            {Number(booking.totalCost).toLocaleString("en-IN")}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            कुल / Total
                          </div>
                        </div>

                        {booking.status === BookingStatus.pending && (
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => cancelBooking.mutate(booking.id)}
                            disabled={cancelBooking.isPending}
                            data-ocid={`bookings.delete_button.${i + 1}`}
                          >
                            {cancelBooking.isPending ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              "रद्द करें / Cancel"
                            )}
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      )}
    </main>
  );
}
