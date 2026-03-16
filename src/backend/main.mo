import Map "mo:core/Map";
import List "mo:core/List";
import Text "mo:core/Text";
import Nat "mo:core/Nat";
import Int "mo:core/Int";
import Runtime "mo:core/Runtime";
import Iter "mo:core/Iter";
import Array "mo:core/Array";
import Principal "mo:core/Principal";
import Order "mo:core/Order";
import Time "mo:core/Time";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  public type Bike = {
    id : Nat;
    name : Text;
    bikeType : Text; // "city", "mountain", "electric"
    pricePerHour : Nat;
    description : Text;
    available : Bool;
  };

  module Bike {
    public func compare(bike1 : Bike, bike2 : Bike) : Order.Order {
      Nat.compare(bike1.id, bike2.id);
    };
  };

  public type BookingStatus = {
    #pending;
    #active;
    #completed;
    #cancelled;
  };

  public type Booking = {
    id : Nat;
    userId : Principal;
    bikeId : Nat;
    pickupLocation : Text;
    bookingDate : Text;
    durationHours : Nat;
    status : BookingStatus;
    totalCost : Nat;
    createdAt : Int;
  };

  module Booking {
    public func compare(booking1 : Booking, booking2 : Booking) : Order.Order {
      Nat.compare(booking1.id, booking2.id);
    };
  };

  public type UserProfile = {
    name : Text;
  };

  let bikesStorage = Map.empty<Nat, Bike>();
  let bookingsStorage = Map.empty<Nat, Booking>();
  let userProfiles = Map.empty<Principal, UserProfile>();

  var nextBikeId = 1;
  var nextBookingId = 1;
  let accessControlState = AccessControl.initState();

  include MixinAuthorization(accessControlState);

  // Helper function to get current timestamp
  func timestamp() : Int {
    Time.now();
  };

  // User Profile Management
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Bike Management
  public shared ({ caller }) func addBike(name : Text, bikeType : Text, pricePerHour : Nat, description : Text) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can add bikes");
    };
    let bike : Bike = {
      id = nextBikeId;
      name;
      bikeType;
      pricePerHour;
      description;
      available = true;
    };
    bikesStorage.add(nextBikeId, bike);
    nextBikeId += 1;
    bike.id;
  };

  public shared ({ caller }) func updateBikeAvailability(bikeId : Nat, available : Bool) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update bike availability");
    };
    let existingBike = switch (bikesStorage.get(bikeId)) {
      case (null) { Runtime.trap("Bike not found") };
      case (?bike) { bike };
    };
    let updatedBike : Bike = {
      id = existingBike.id;
      name = existingBike.name;
      bikeType = existingBike.bikeType;
      pricePerHour = existingBike.pricePerHour;
      description = existingBike.description;
      available;
    };
    bikesStorage.add(bikeId, updatedBike);
  };

  public query ({ caller }) func getAvailableBikes() : async [Bike] {
    // No authorization check - available to all users including guests
    let bikes = bikesStorage.values().toArray().sort();
    bikes.filter(func(bike) { bike.available });
  };

  // Booking Management
  public shared ({ caller }) func bookBike(bikeId : Nat, pickupLocation : Text, bookingDate : Text, durationHours : Nat) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can book bikes");
    };

    let bike = switch (bikesStorage.get(bikeId)) {
      case (null) { Runtime.trap("Bike not found") };
      case (?bike) { bike };
    };

    if (not bike.available) {
      Runtime.trap("Bike is not available");
    };

    let totalCost = bike.pricePerHour * durationHours;
    let booking : Booking = {
      id = nextBookingId;
      userId = caller;
      bikeId;
      pickupLocation;
      bookingDate;
      durationHours;
      status = #pending;
      totalCost;
      createdAt = timestamp();
    };

    // Update bike availability
    let updatedBike : Bike = {
      id = bike.id;
      name = bike.name;
      bikeType = bike.bikeType;
      pricePerHour = bike.pricePerHour;
      description = bike.description;
      available = false;
    };
    bikesStorage.add(bikeId, updatedBike);

    bookingsStorage.add(nextBookingId, booking);
    nextBookingId += 1;
    booking.id;
  };

  public query ({ caller }) func getUserBookings() : async [Booking] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view bookings");
    };

    let bookings = bookingsStorage.values().toArray().sort();
    bookings.filter(func(booking) { booking.userId == caller });
  };

  public shared ({ caller }) func cancelBooking(bookingId : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can cancel bookings");
    };

    let booking = switch (bookingsStorage.get(bookingId)) {
      case (null) { Runtime.trap("Booking not found") };
      case (?booking) { booking };
    };

    if (booking.userId != caller) {
      Runtime.trap("Unauthorized: You can only cancel your own bookings");
    };

    if (booking.status != #pending) {
      Runtime.trap("Only pending bookings can be cancelled");
    };

    // Update booking status
    let updatedBooking : Booking = {
      id = booking.id;
      userId = booking.userId;
      bikeId = booking.bikeId;
      pickupLocation = booking.pickupLocation;
      bookingDate = booking.bookingDate;
      durationHours = booking.durationHours;
      status = #cancelled;
      totalCost = booking.totalCost;
      createdAt = booking.createdAt;
    };
    bookingsStorage.add(bookingId, updatedBooking);

    // Update bike availability
    let bike = switch (bikesStorage.get(booking.bikeId)) {
      case (null) { Runtime.trap("Bike not found") };
      case (?bike) { bike };
    };

    let updatedBike : Bike = {
      id = bike.id;
      name = bike.name;
      bikeType = bike.bikeType;
      pricePerHour = bike.pricePerHour;
      description = bike.description;
      available = true;
    };
    bikesStorage.add(booking.bikeId, updatedBike);
  };

  public query ({ caller }) func getAllBookings() : async [Booking] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view all bookings");
    };

    bookingsStorage.values().toArray().sort();
  };
};
