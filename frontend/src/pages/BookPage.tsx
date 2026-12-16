import { type FormEvent, useEffect, useMemo, useState } from 'react';
import {
  Button,
  Card,
  ErrorMessage,
  LoadingSpinner,
  TextInput,
} from '../components';
import {
  createBooking,
  createPassenger,
  getDepartureById,
  getDepartures,
  getReservationQrSvg,
  getSeats,
  getTrains,
} from '../services';
import type {
  AuthUser,
  Booking,
  Departure,
  SeatItem,
  Train,
} from '../types';

interface BookPageProps {
  user: AuthUser | null;
  token: string | null;
}

function getErrorMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback;
}

function formatDateTime(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString('en-GB', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function BookPage({ user, token }: BookPageProps) {
  const [trains, setTrains] = useState<Train[]>([]);
  const [departures, setDepartures] = useState<Departure[]>([]);
  const [seats, setSeats] = useState<SeatItem[]>([]);
  const [occupiedSeatIds, setOccupiedSeatIds] = useState<Set<string>>(
    new Set(),
  );

  const [selectedDepartureId, setSelectedDepartureId] = useState('');
  const [selectedSeatId, setSelectedSeatId] = useState('');
  const [firstName, setFirstName] = useState(user?.firstName ?? '');
  const [lastName, setLastName] = useState(user?.lastName ?? '');
  const [email, setEmail] = useState(user?.email ?? '');

  const [loadingInitial, setLoadingInitial] = useState(true);
  const [loadingSeats, setLoadingSeats] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(
    null,
  );
  const [qrSvg, setQrSvg] = useState<string>('');

  useEffect(() => {
    if (user) {
      setFirstName((prev) => prev || user.firstName);
      setLastName((prev) => prev || user.lastName);
      setEmail((prev) => prev || user.email);
    }
  }, [user]);

  useEffect(() => {
    let active = true;
    async function loadInitialData() {
      setLoadingInitial(true);
      setError('');
      try {
        const [loadedDepartures, loadedTrains] = await Promise.all([
          getDepartures({ status: 'SCHEDULED' }),
          getTrains(token ?? '').catch(() => [] as Train[]),
        ]);
        if (!active) return;
        setDepartures(loadedDepartures);
        setTrains(loadedTrains);
        if (loadedDepartures.length > 0) {
          setSelectedDepartureId(loadedDepartures[0].id);
        }
      } catch (err) {
        if (!active) return;
        setError(getErrorMessage(err, 'Could not load train schedules.'));
      } finally {
        if (active) setLoadingInitial(false);
      }
    }
    void loadInitialData();
    return () => {
      active = false;
    };
  }, [token]);

  const selectedDeparture = useMemo(
    () => departures.find((d) => d.id === selectedDepartureId) ?? null,
    [departures, selectedDepartureId],
  );

  useEffect(() => {
    if (!selectedDeparture) {
      setSeats([]);
      setOccupiedSeatIds(new Set());
      setSelectedSeatId('');
      return;
    }

    let active = true;
    async function loadDepartureSeats(dep: Departure) {
      setLoadingSeats(true);
      setSelectedSeatId('');
      try {
        const [allSeats, fullDeparture] = await Promise.all([
          getSeats(dep.trainId),
          getDepartureById(dep.id).catch(() => dep),
        ]);
        if (!active) return;

        const filteredSeats = allSeats
          .filter((s) => !s.trainId || s.trainId === dep.trainId)
          .sort((a, b) => {
            const numA = a.seatNumber ?? a.number ?? '';
            const numB = b.seatNumber ?? b.number ?? '';
            return numA.localeCompare(numB, undefined, { numeric: true });
          });

        const taken = new Set<string>(
          (fullDeparture.reservations ?? [])
            .filter((r) => r.status === 'CONFIRMED' || r.status === 'USED')
            .map((r) => r.seatId),
        );

        setSeats(filteredSeats);
        setOccupiedSeatIds(taken);
      } catch (err) {
        if (!active) return;
        setError(getErrorMessage(err, 'Could not load seats for this train.'));
      } finally {
        if (active) setLoadingSeats(false);
      }
    }

    void loadDepartureSeats(selectedDeparture);
    return () => {
      active = false;
    };
  }, [selectedDeparture]);

  function getTrainName(dep: Departure) {
    if (dep.train?.name) return dep.train.name;
    const found = trains.find((t) => t.id === dep.trainId);
    return found?.name ?? 'TransylvaniaTrain Shuttle';
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');

    if (!selectedDepartureId) {
      setError('Please select a departure.');
      return;
    }
    if (!selectedSeatId) {
      setError('Please choose an available seat.');
      return;
    }

    setSubmitting(true);
    try {
      const passenger = await createPassenger({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim(),
      });

      const booking = await createBooking(
        {
          userId: user?.id,
          reservations: [
            {
              passengerId: passenger.id,
              departureId: selectedDepartureId,
              seatId: selectedSeatId,
            },
          ],
        },
        token ?? undefined,
      );

      setConfirmedBooking(booking);
      const firstReservation = booking.reservations?.[0];
      if (firstReservation?.qrToken) {
        const svg = await getReservationQrSvg(firstReservation.qrToken).catch(
          () => '',
        );
        setQrSvg(svg);
      }
    } catch (err) {
      setError(getErrorMessage(err, 'Could not complete your reservation.'));
    } finally {
      setSubmitting(false);
    }
  }

  function handleReset() {
    setConfirmedBooking(null);
    setQrSvg('');
    setSelectedSeatId('');
    setError('');
  }

  const chosenSeatObj = seats.find((s) => s.id === selectedSeatId);
  const chosenSeatLabel =
    chosenSeatObj?.seatNumber ?? chosenSeatObj?.number ?? selectedSeatId;

  return (
    <main className="admin-page">
      <div className="admin-page__header">
        <div>
          <p className="eyebrow">Train reservations</p>
          <h1>Book your seat</h1>
          <p>
            Select a scheduled departure, pick an available seat, and receive
            your boarding QR code immediately.
          </p>
        </div>
      </div>

      {error && <ErrorMessage label="Reservation error" message={error} />}

      {loadingInitial ? (
        <LoadingSpinner label="Loading scheduled departures" />
      ) : confirmedBooking ? (
        <Card title="Reservation confirmed">
          <div className="success-message" role="status">
            Your seat has been reserved! Present the QR code below when
            boarding.
          </div>

          <div
            style={{
              display: 'grid',
              gap: '1.25rem',
              marginTop: '1rem',
            }}
          >
            <div>
              <p>
                <strong>Booking reference:</strong> {confirmedBooking.id}
              </p>
              <p>
                <strong>Passenger:</strong> {firstName} {lastName} ({email})
              </p>
              {selectedDeparture && (
                <p>
                  <strong>Departure:</strong> {getTrainName(selectedDeparture)}{' '}
                  — {formatDateTime(selectedDeparture.departureTime)}
                </p>
              )}
              <p>
                <strong>Seat:</strong> {chosenSeatLabel}
              </p>
            </div>

            {qrSvg ? (
              <div
                style={{
                  maxWidth: '220px',
                  padding: '0.75rem',
                  background: '#fff',
                  borderRadius: '12px',
                  border: '1px solid rgba(0,0,0,0.1)',
                }}
                dangerouslySetInnerHTML={{ __html: qrSvg }}
              />
            ) : (
              confirmedBooking.reservations?.[0]?.qrToken && (
                <p>
                  <strong>QR Token:</strong>{' '}
                  <code>{confirmedBooking.reservations[0].qrToken}</code>
                </p>
              )
            )}

            <div className="button-demo">
              <Button type="button" onClick={handleReset}>
                Book another seat
              </Button>
            </div>
          </div>
        </Card>
      ) : departures.length === 0 ? (
        <Card title="No scheduled departures">
          <p>
            There are currently no scheduled train departures available for
            booking. Please check back later or contact an administrator.
          </p>
        </Card>
      ) : (
        <form className="admin-form" onSubmit={handleSubmit}>
          <Card title="1. Choose departure">
            <label
              className="text-input__label"
              htmlFor="departure-select"
            >
              Scheduled train & time
            </label>
            <select
              id="departure-select"
              className="text-input__control"
              value={selectedDepartureId}
              onChange={(event) => setSelectedDepartureId(event.target.value)}
              required
            >
              {departures.map((dep) => (
                <option key={dep.id} value={dep.id}>
                  {getTrainName(dep)} — Departure:{' '}
                  {formatDateTime(dep.departureTime)} (Arrival:{' '}
                  {formatDateTime(dep.arrivalTime)})
                </option>
              ))}
            </select>
          </Card>

          <Card title="2. Select a seat">
            {loadingSeats ? (
              <LoadingSpinner label="Loading seats" />
            ) : seats.length === 0 ? (
              <p>No seats are configured for this train yet.</p>
            ) : (
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(72px, 1fr))',
                  gap: '0.5rem',
                  marginTop: '0.5rem',
                }}
              >
                {seats.map((seat) => {
                  const isOccupied = occupiedSeatIds.has(seat.id);
                  const isSelected = selectedSeatId === seat.id;
                  const label = seat.seatNumber ?? seat.number ?? seat.id;

                  return (
                    <button
                      key={seat.id}
                      type="button"
                      disabled={isOccupied}
                      onClick={() => setSelectedSeatId(seat.id)}
                      style={{
                        padding: '0.6rem 0.4rem',
                        borderRadius: '8px',
                        border: isSelected
                          ? '2px solid #b84a27'
                          : '1px solid #d1c7b8',
                        backgroundColor: isOccupied
                          ? '#e5e0d8'
                          : isSelected
                            ? '#b84a27'
                            : '#fffdf9',
                        color: isOccupied
                          ? '#8c8377'
                          : isSelected
                            ? '#ffffff'
                            : '#2b2118',
                        fontWeight: 600,
                        cursor: isOccupied ? 'not-allowed' : 'pointer',
                      }}
                      title={
                        isOccupied
                          ? `Seat ${label} is already reserved`
                          : `Select seat ${label}`
                      }
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            )}
          </Card>

          <Card title="3. Passenger details">
            <div className="admin-form">
              <TextInput
                id="passenger-first-name"
                name="firstName"
                label="First name"
                value={firstName}
                onChange={(event) => setFirstName(event.target.value)}
                placeholder="Andrei"
                required
              />
              <TextInput
                id="passenger-last-name"
                name="lastName"
                label="Last name"
                value={lastName}
                onChange={(event) => setLastName(event.target.value)}
                placeholder="Popescu"
                required
              />
              <TextInput
                id="passenger-email"
                name="email"
                label="Email address"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="andrei@example.com"
                required
              />
            </div>
          </Card>

          <div className="button-demo">
            <Button
              type="submit"
              loading={submitting}
              disabled={!selectedSeatId || loadingSeats}
            >
              Confirm reservation
            </Button>
          </div>
        </form>
      )}
    </main>
  );
}