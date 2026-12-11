# Seat and reservation model

This document records the current administrative decisions for seats, bookings, passengers, departures, and reservation QR validation.

## Domain structure

The application has a fixed route. There may be multiple physical trains operating on that route.

```text
Train
├── Seats
└── Departures
    └── Reservations
        ├── Passenger
        ├── Seat
        └── Booking
```

## Train

A `Train` represents one physical shuttle vehicle.

- Multiple trains may use the same fixed route.
- A train has a configurable number of seats.
- Administrators can add, modify, and remove trains.
- Train statuses are `ACTIVE`, `MAINTENANCE`, and `INACTIVE`.
- Removing a train is a hard delete. Its seats, departures, and related reservations are deleted as part of the same operation.

## Seats

Seats belong to a physical train, not to a departure.

- Administrators can add or remove seats when a train changes.
- A seat number is unique within one train.
- The same physical seat can be reserved again for a later departure.
- Seat availability is calculated for a specific departure from its reservations.
- A seat cannot have more than one active reservation for the same departure.

The database enforces the combination of `departureId` and `seatId` as unique.

## Departures

A `Departure` represents one scheduled journey made by one train.

- Every departure belongs to exactly one train.
- The route is fixed and is not stored separately at this stage.
- Different trains may have overlapping departure times.
- The same train must not have overlapping departures; this rule must be checked by backend service logic.
- Departure statuses are `SCHEDULED`, `CANCELLED`, and `COMPLETED`.

## Passengers and users

A `Passenger` is the person traveling. A `User` is an account that may create bookings.

- A passenger does not need to have a user account.
- A user may create a booking for themselves or for other passengers.
- A passenger may have multiple reservations for different departures.
- Guest bookings have no associated user account.

Passenger identity and account ownership are intentionally separate.

## Bookings

A `Booking` groups multiple reservations created during one booking session.

This supports a family booking several seats from one account or guest session.

- One booking may contain multiple reservations.
- Each reservation still has its own passenger and seat.
- `userId` is optional because guests may create bookings.
- A booking may later be used to display or manage all reservations from one purchase/session.

## Reservations

A `Reservation` connects one passenger to one seat on one departure.

Each reservation contains:

- One booking.
- One passenger.
- One departure.
- One seat.
- A status.
- A unique QR token.
- An expiration time.
- An optional used timestamp.

Reservation statuses are:

- `CONFIRMED`: reservation is valid and may be used.
- `CANCELLED`: reservation was cancelled and its seat may be reused.
- `USED`: an administrator successfully validated it.
- `EXPIRED`: the departure passed or the reservation became invalid.

Guests cannot cancel reservations through the current requirements. Cancellation rules for administrators remain an API decision.

## QR validation

The QR code represents a reservation, not a passenger.

The validation flow is:

```text
Administrator scans QR code
        ↓
Frontend sends the QR token to the backend
        ↓
Backend finds the reservation
        ↓
Backend checks status and expiration
        ↓
Backend marks a valid reservation as USED
```

A reservation is invalid when:

- The token does not exist.
- The reservation is cancelled.
- The reservation is already used.
- The reservation has expired.
- The departure has passed.

The QR image itself does not need to be stored in PostgreSQL. The backend stores a unique token, and the frontend can render a QR image from the token.

## Data integrity rules

The backend must enforce rules that the frontend cannot be trusted to enforce:

- A requested seat must belong to the selected train.
- A requested seat must be available for the selected departure.
- A train cannot have overlapping departures.
- A cancelled reservation frees its seat.
- Two reservations cannot use the same seat for one departure.
- QR validation must be atomic so two administrators cannot successfully validate the same reservation at the same time.

These rules belong in backend services and database constraints, not only in UI code.
