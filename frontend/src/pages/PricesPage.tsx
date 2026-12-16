import { Card, PageContainer } from '../components';

const fares = [
  { ticket: 'Adult, one way', price: '25 RON' },
  { ticket: 'Child (ages 6–14), one way', price: '15 RON' },
  { ticket: 'Adult, return', price: '40 RON' },
  { ticket: 'Child (ages 6–14), return', price: '25 RON' },
];

export function PricesPage() {
  return (
    <PageContainer className="prices-page">
      <Card className="prices-page__card">
        <p className="eyebrow">Plan your journey</p>
        <h1>Prices</h1>
        <p className="prices-page__intro">
          Sample fares for a comfortable trip. Children under 6 travel free when
          accompanied by an adult.
        </p>
        <table className="prices-page__table">
          <caption>Fictional sample ticket prices</caption>
          <thead>
            <tr>
              <th scope="col">Ticket</th>
              <th scope="col">Price</th>
            </tr>
          </thead>
          <tbody>
            {fares.map(({ ticket, price }) => (
              <tr key={ticket}>
                <th scope="row">{ticket}</th>
                <td>{price}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="prices-page__note">
          These fictional prices are for demonstration only and are not valid
          for real travel.
        </p>
      </Card>
    </PageContainer>
  );
}
