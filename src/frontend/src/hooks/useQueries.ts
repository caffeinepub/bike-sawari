import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import type { Bike, Booking, UserRole } from "../backend.d";
import { useActor } from "./useActor";

export function useAvailableBikes() {
  const { actor, isFetching } = useActor();
  return useQuery<Bike[]>({
    queryKey: ["availableBikes"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAvailableBikes();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useUserBookings() {
  const { actor, isFetching } = useActor();
  return useQuery<Booking[]>({
    queryKey: ["userBookings"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getUserBookings();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAllBookings() {
  const { actor, isFetching } = useActor();
  return useQuery<Booking[]>({
    queryKey: ["allBookings"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllBookings();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useIsAdmin() {
  const { actor, isFetching } = useActor();
  return useQuery<boolean>({
    queryKey: ["isAdmin"],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isCallerAdmin();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useUserRole() {
  const { actor, isFetching } = useActor();
  return useQuery<UserRole>({
    queryKey: ["userRole"],
    queryFn: async () => {
      if (!actor) return "guest" as UserRole;
      return actor.getCallerUserRole();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useBookBike() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      bikeId,
      pickupLocation,
      bookingDate,
      durationHours,
    }: {
      bikeId: bigint;
      pickupLocation: string;
      bookingDate: string;
      durationHours: bigint;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.bookBike(bikeId, pickupLocation, bookingDate, durationHours);
    },
    onSuccess: () => {
      toast.success("बुकिंग सफल! / Booking Confirmed!");
      qc.invalidateQueries({ queryKey: ["userBookings"] });
      qc.invalidateQueries({ queryKey: ["availableBikes"] });
    },
    onError: () => {
      toast.error("बुकिंग विफल / Booking Failed");
    },
  });
}

export function useCancelBooking() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (bookingId: bigint) => {
      if (!actor) throw new Error("Not connected");
      return actor.cancelBooking(bookingId);
    },
    onSuccess: () => {
      toast.success("बुकिंग रद्द / Booking Cancelled");
      qc.invalidateQueries({ queryKey: ["userBookings"] });
      qc.invalidateQueries({ queryKey: ["allBookings"] });
    },
    onError: () => {
      toast.error("कुछ गलत हुआ / Something went wrong");
    },
  });
}

export function useAddBike() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      name,
      bikeType,
      pricePerHour,
      description,
    }: {
      name: string;
      bikeType: string;
      pricePerHour: bigint;
      description: string;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.addBike(name, bikeType, pricePerHour, description);
    },
    onSuccess: () => {
      toast.success("बाइक जोड़ी गई / Bike Added!");
      qc.invalidateQueries({ queryKey: ["availableBikes"] });
    },
    onError: () => {
      toast.error("बाइक जोड़ने में त्रुटि / Error Adding Bike");
    },
  });
}

export function useUpdateBikeAvailability() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      bikeId,
      available,
    }: { bikeId: bigint; available: boolean }) => {
      if (!actor) throw new Error("Not connected");
      return actor.updateBikeAvailability(bikeId, available);
    },
    onSuccess: () => {
      toast.success("उपलब्धता अपडेट / Availability Updated");
      qc.invalidateQueries({ queryKey: ["availableBikes"] });
    },
    onError: () => {
      toast.error("अपडेट विफल / Update Failed");
    },
  });
}
