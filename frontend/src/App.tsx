import './styles.css';
import { Button } from './components';

// Provide the initial application shell until feature routes are implemented.
export function App() {
  return (
    <main className="app-shell">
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
    </main>
  );
}
