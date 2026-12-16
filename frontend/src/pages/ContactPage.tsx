import { Card, PageContainer } from '../components';

export function ContactPage() {
  return (
    <PageContainer className="contact-page">
      <Card className="contact-page__card">
        <p className="eyebrow">We’re here to help</p>
        <h1>Contact us</h1>
        <p className="contact-page__intro">
          Questions about your journey? Get in touch with the TransylvaniaTrain
          team.
        </p>
        <div className="contact-page__details">
          <section className="card contact-page__detail">
            <h2 className="card__title">Email</h2>
            <div className="card__content">
              <a href="mailto:transilvaniatrainrasnov@gmail.com">
                transilvaniatrainrasnov@gmail.com
              </a>
            </div>
          </section>
          <section className="card contact-page__detail">
            <h2 className="card__title">Phone</h2>
            <div className="card__content">
              <a href="tel:+40723373224">0723373224</a>
            </div>
          </section>
        </div>
        <section
          className="contact-page__location"
          aria-labelledby="contact-location"
        >
          <div className="contact-page__location-heading">
            <h2 id="contact-location">Our location</h2>
            <a
              href="https://maps.app.goo.gl/TPXqRQzNHN1vfN468"
              target="_blank"
              rel="noreferrer"
            >
              Open in Google Maps
            </a>
          </div>
          <iframe
            className="contact-page__map"
            src="https://www.google.com/maps?q=45.589267,25.475900&z=15&output=embed"
            title="Interactive map showing our location"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
        </section>
      </Card>
    </PageContainer>
  );
}
