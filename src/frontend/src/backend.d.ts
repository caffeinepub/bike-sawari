import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Booking {
    id: bigint;
    status: BookingStatus;
    userId: Principal;
    createdAt: bigint;
    durationHours: bigint;
    totalCost: bigint;
    bookingDate: string;
    bikeId: bigint;
    pickupLocation: string;
}
export interface Bike {
    id: bigint;
    bikeType: string;
    name: string;
    pricePerHour: bigint;
    description: string;
    available: boolean;
}
export interface UserProfile {
    name: string;
}
export enum BookingStatus {
    active = "active",
    cancelled = "cancelled",
    pending = "pending",
    completed = "completed"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addBike(name: string, bikeType: string, pricePerHour: bigint, description: string): Promise<bigint>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    bookBike(bikeId: bigint, pickupLocation: string, bookingDate: string, durationHours: bigint): Promise<bigint>;
    cancelBooking(bookingId: bigint): Promise<void>;
    getAllBookings(): Promise<Array<Booking>>;
    getAvailableBikes(): Promise<Array<Bike>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getUserBookings(): Promise<Array<Booking>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    updateBikeAvailability(bikeId: bigint, available: boolean): Promise<void>;
}
