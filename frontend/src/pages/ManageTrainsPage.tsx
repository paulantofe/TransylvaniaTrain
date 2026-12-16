import { type FormEvent, useEffect, useState } from 'react';
import {
  Button,
  Card,
  ErrorMessage,
  LoadingSpinner,
  TextInput,
} from '../components';
import {
  createTrain,
  deleteTrain,
  getTrains,
  setTrainStatus,
  updateTrain,
} from '../services';
import type { Train, TrainStatus } from '../types';

interface ManageTrainsPageProps {
  token: string;
}

interface EditingTrain {
  id: string;
  name: string;
  status: TrainStatus;
  seatCount: string;
}

function getErrorMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback;
}

export function ManageTrainsPage({ token }: ManageTrainsPageProps) {
  const [trains, setTrains] = useState<Train[]>([]);
  const [name, setName] = useState('');
  const [seatCount, setSeatCount] = useState('');
  const [editing, setEditing] = useState<EditingTrain | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [busyTrainId, setBusyTrainId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  async function loadTrains() {
    setLoading(true);
    setError('');
    try {
      setTrains(await getTrains(token));
    } catch (caughtError) {
      setError(getErrorMessage(caughtError, 'Could not load trains.'));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadTrains();
  }, [token]);

  function clearFeedback() {
    setError('');
    setSuccess('');
  }

  async function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    clearFeedback();
    const parsedSeatCount = Number.parseInt(seatCount, 10);
    if (!Number.isInteger(parsedSeatCount) || parsedSeatCount < 1) {
      setError('Seat count must be a positive whole number.');
      return;
    }
    const seats = Array.from({ length: parsedSeatCount }, (_, index) =>
      String(index + 1),
    );

    setSaving(true);
    try {
      const train = await createTrain(token, {
        name: name.trim(),
        seatNumbers: seats,
      });
      setTrains((current) =>
        [...current, train].sort((a, b) => a.name.localeCompare(b.name)),
      );
      setName('');
      setSeatCount('');
      setSuccess(`Train "${train.name}" was added.`);
    } catch (caughtError) {
      setError(getErrorMessage(caughtError, 'Could not add the train.'));
    } finally {
      setSaving(false);
    }
  }

  async function handleUpdate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editing) return;
    clearFeedback();
    const parsedSeatCount = Number(editing.seatCount);
    if (!Number.isInteger(parsedSeatCount) || parsedSeatCount < 1) {
      setError('Seat count must be a positive whole number.');
      return;
    }
    setBusyTrainId(editing.id);
    try {
      const train = await updateTrain(token, editing.id, {
        name: editing.name.trim(),
        status: editing.status,
        seatCount: parsedSeatCount,
      });
      setTrains((current) =>
        current
          .map((item) => (item.id === train.id ? train : item))
          .sort((a, b) => a.name.localeCompare(b.name)),
      );
      setEditing(null);
      setSuccess(`Train "${train.name}" was updated.`);
    } catch (caughtError) {
      setError(getErrorMessage(caughtError, 'Could not update the train.'));
    } finally {
      setBusyTrainId(null);
    }
  }

  async function handleToggleStatus(train: Train) {
    clearFeedback();
    setBusyTrainId(train.id);
    try {
      const updatedTrain = await setTrainStatus(
        token,
        train.id,
        train.status !== 'ACTIVE',
      );
      setTrains((current) =>
        current.map((item) =>
          item.id === updatedTrain.id ? updatedTrain : item,
        ),
      );
      setSuccess(
        `Train "${updatedTrain.name}" is now ${updatedTrain.status.toLowerCase()}.`,
      );
    } catch (caughtError) {
      setError(
        getErrorMessage(caughtError, 'Could not change the train status.'),
      );
    } finally {
      setBusyTrainId(null);
    }
  }

  async function handleDelete(train: Train) {
    if (!window.confirm(`Delete "${train.name}"? This cannot be undone.`))
      return;
    clearFeedback();
    setBusyTrainId(train.id);
    try {
      await deleteTrain(token, train.id);
      setTrains((current) => current.filter((item) => item.id !== train.id));
      setSuccess(`Train "${train.name}" was deleted.`);
    } catch (caughtError) {
      setError(getErrorMessage(caughtError, 'Could not delete the train.'));
    } finally {
      setBusyTrainId(null);
    }
  }

  return (
    <main className="admin-page">
      <div className="admin-page__header">
        <div>
          <p className="eyebrow">Administration</p>
          <h1>Manage trains</h1>
          <p>
            Create, update, deactivate, and remove trains from the timetable.
          </p>
        </div>
      </div>

      {error && <ErrorMessage label="Action unsuccessful" message={error} />}
      {success && (
        <div className="success-message" role="status">
          {success}
        </div>
      )}

      <Card title="Add a train">
        <form className="admin-form" onSubmit={handleCreate}>
          <TextInput
            id="train-name"
            name="name"
            label="Train name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Castle Shuttle 2"
            required
          />
          <TextInput
            id="train-seat-count"
            name="seatCount"
            label="Seat count"
            type="number"
            min={1}
            step={1}
            value={seatCount}
            onChange={(event) => setSeatCount(event.target.value)}
            placeholder="40"
            required
          />
          <Button type="submit" loading={saving}>
            Add train
          </Button>
        </form>
      </Card>

      <section className="admin-page__list" aria-labelledby="trains-list-title">
        <h2 id="trains-list-title">All trains</h2>
        {loading ? (
          <LoadingSpinner label="Loading trains" />
        ) : trains.length === 0 ? (
          <Card>
            <p>No trains have been added yet.</p>
          </Card>
        ) : (
          <div className="train-list">
            {trains.map((train) => (
              <Card key={train.id} className="train-list__item">
                {editing?.id === train.id ? (
                  <form className="admin-form" onSubmit={handleUpdate}>
                    <TextInput
                      id={`edit-train-${train.id}`}
                      label="Train name"
                      value={editing.name}
                      onChange={(event) =>
                        setEditing({ ...editing, name: event.target.value })
                      }
                      required
                    />
                    <label
                      className="text-input__label"
                      htmlFor={`status-${train.id}`}
                    >
                      Status
                    </label>
                    <select
                      id={`status-${train.id}`}
                      className="text-input__control"
                      value={editing.status}
                      onChange={(event) =>
                        setEditing({
                          ...editing,
                          status: event.target.value as TrainStatus,
                        })
                      }
                    >
                      <option value="ACTIVE">Active</option>
                      <option value="MAINTENANCE">Maintenance</option>
                      <option value="INACTIVE">Inactive</option>
                    </select>
                    <TextInput
                      id={`seat-count-${train.id}`}
                      name="seatCount"
                      label="Seat count"
                      type="number"
                      min={1}
                      step={1}
                      value={editing.seatCount}
                      onChange={(event) =>
                        setEditing({
                          ...editing,
                          seatCount: event.target.value,
                        })
                      }
                      required
                    />
                    <div className="button-demo">
                      <Button type="submit" loading={busyTrainId === train.id}>
                        Save changes
                      </Button>
                      <Button
                        type="button"
                        variant="secondary"
                        onClick={() => setEditing(null)}
                        disabled={busyTrainId === train.id}
                      >
                        Cancel
                      </Button>
                    </div>
                  </form>
                ) : (
                  <>
                    <div className="train-list__details">
                      <div>
                        <h3 className="card__title">{train.name}</h3>
                        <span
                          className={`status-badge status-badge--${train.status.toLowerCase()}`}
                        >
                          {train.status.toLowerCase()}
                        </span>
                      </div>
                      <p>
                        {train.seats?.length ?? train.seatCount ?? '—'} seats
                      </p>
                    </div>
                    <div className="button-demo">
                      <Button
                        size="small"
                        variant="secondary"
                        onClick={() =>
                          setEditing({
                            id: train.id,
                            name: train.name,
                            status: train.status,
                            seatCount: String(
                              train.seats?.length ?? train.seatCount ?? '',
                            ),
                          })
                        }
                        disabled={busyTrainId === train.id}
                      >
                        Edit
                      </Button>
                      <Button
                        size="small"
                        variant="secondary"
                        onClick={() => void handleToggleStatus(train)}
                        loading={busyTrainId === train.id}
                      >
                        {train.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}
                      </Button>
                      <Button
                        size="small"
                        variant="danger"
                        onClick={() => void handleDelete(train)}
                        disabled={busyTrainId === train.id}
                      >
                        Delete
                      </Button>
                    </div>
                  </>
                )}
              </Card>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
