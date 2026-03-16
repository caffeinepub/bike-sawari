import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Calendar, Clock, IndianRupee, Loader2, MapPin } from "lucide-react";
import { useState } from "react";
import type { Bike } from "../backend.d";
import { useBookBike } from "../hooks/useQueries";

interface BookingModalProps {
  bike: Bike | null;
  open: boolean;
  onClose: () => void;
}

export function BookingModal({ bike, open, onClose }: BookingModalProps) {
  const [pickupLocation, setPickupLocation] = useState("");
  const [bookingDate, setBookingDate] = useState("");
  const [duration, setDuration] = useState("1");
  const bookBike = useBookBike();

  if (!bike) return null;

  const durationNum = Number.parseInt(duration, 10);
  const totalCost = Number(bike.pricePerHour) * durationNum;

  const handleConfirm = async () => {
    if (!pickupLocation || !bookingDate || !duration) return;
    await bookBike.mutateAsync({
      bikeId: bike.id,
      pickupLocation,
      bookingDate,
      durationHours: BigInt(durationNum),
    });
    setPickupLocation("");
    setBookingDate("");
    setDuration("1");
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-md" data-ocid="booking.dialog">
        <DialogHeader>
          <DialogTitle className="font-display text-xl">
            बुकिंग करें / Book Ride
          </DialogTitle>
          <p className="text-sm text-muted-foreground">
            {bike.name} · {bike.bikeType}
          </p>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="space-y-1.5">
            <Label htmlFor="pickup" className="flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-primary" />
              पिकअप स्थान / Pickup Location
            </Label>
            <Input
              id="pickup"
              data-ocid="booking.input"
              placeholder="e.g. Connaught Place, Delhi"
              value={pickupLocation}
              onChange={(e) => setPickupLocation(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="date" className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-primary" />
              तारीख / Date
            </Label>
            <Input
              id="date"
              data-ocid="booking.input"
              type="date"
              value={bookingDate}
              min={new Date().toISOString().split("T")[0]}
              onChange={(e) => setBookingDate(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <Label className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-primary" />
              अवधि / Duration
            </Label>
            <Select value={duration} onValueChange={setDuration}>
              <SelectTrigger data-ocid="booking.select">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {[1, 2, 3, 4, 5, 6, 7, 8].map((h) => (
                  <SelectItem key={h} value={String(h)}>
                    {h} घंटे / {h} Hour{h > 1 ? "s" : ""}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="rounded-xl bg-accent/30 p-4 flex items-center justify-between border border-accent/50">
            <span className="text-sm font-medium text-foreground/70">
              कुल लागत / Total Cost
            </span>
            <span className="font-display text-2xl font-bold text-primary flex items-center gap-1">
              <IndianRupee className="w-5 h-5" />
              {totalCost.toLocaleString("en-IN")}
            </span>
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button
            variant="outline"
            onClick={onClose}
            data-ocid="booking.cancel_button"
          >
            रद्द करें / Cancel
          </Button>
          <Button
            onClick={handleConfirm}
            disabled={bookBike.isPending || !pickupLocation || !bookingDate}
            data-ocid="booking.confirm_button"
            className="bg-primary hover:bg-primary/90"
          >
            {bookBike.isPending && (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            )}
            अभी बुक करें / Confirm Booking
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
