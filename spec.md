# Bike Sawari

## Current State
New project, nothing exists yet.

## Requested Changes (Diff)

### Add
- Bike rental/ride booking app in Hindi/English
- Browse available bikes (city bikes, mountain bikes, electric bikes)
- Book a bike ride with pickup location, date, time, duration
- View active and past bookings
- Cancel a booking
- Admin can add/remove bikes and manage bookings

### Modify
N/A

### Remove
N/A

## Implementation Plan
1. Backend: Bike data model (id, name, type, price per hour, available), Booking model (id, userId, bikeId, pickup, date, duration, status)
2. Backend APIs: getAvailableBikes, bookBike, getUserBookings, cancelBooking, addBike (admin)
3. Frontend: Home page with bike listing, booking form, my bookings page
4. Authorization for user roles (rider vs admin)
