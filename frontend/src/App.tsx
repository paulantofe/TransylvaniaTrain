import './styles.css';
import {
  Button,
  Card,
  ErrorMessage,
  LoadingSpinner,
  Navbar,
  PageContainer,
  TextInput,
} from './components';

// Provide the initial application shell until feature routes are implemented.
export function App() {
  return (
    <>
      <Navbar />
      <PageContainer className="app-shell">
        <p className="eyebrow">Train reservations</p>
        <h1>Welcome to TransylvaniaTrain</h1>
        <p>
          The application foundation is ready. Reservation and administration
          features will be added through the planned frontend modules.
        </p>
        <section aria-labelledby="button-demo-title">
          <h2 id="button-demo-title">Button components</h2>
          <div className="button-demo">
            <Button>Reserve a seat</Button>
            <Button variant="secondary">View details</Button>
            <Button variant="danger" size="small">
              Cancel reservation
            </Button>
            <Button variant="ghost" size="large">
              Learn more
            </Button>
            <Button loading>Processing</Button>
          </div>
        </section>
        <section aria-labelledby="spinner-demo-title">
          <h2 id="spinner-demo-title">Loading spinner</h2>
          <LoadingSpinner label="Loading reservations" />
        </section>
        <section aria-labelledby="form-demo-title">
          <h2 id="form-demo-title">Form components</h2>
          <TextInput
            id="email-preview"
            name="email"
            label="Email address"
            type="email"
            placeholder="you@example.com"
          />
          <ErrorMessage
            label="Reservation unavailable"
            message="Please choose another departure."
          />
        </section>
        <section aria-labelledby="card-demo-title">
          <h2 id="card-demo-title">Card components</h2>
          <div className="card-demo">
            <Card title="Castle Shuttle 1">
              <p>Next departure: 08:00</p>
              <Button>View train</Button>
            </Card>
            <Card title="My reservation">
              <p>Seat 12 · Confirmed</p>
              <Button variant="secondary">View reservation</Button>
            </Card>
          </div>
        </section>
      </PageContainer>
    </>
  );
}
