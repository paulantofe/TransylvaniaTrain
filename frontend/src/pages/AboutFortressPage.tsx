import { Card, PageContainer } from '../components';

const photos = [
  {
    src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d7/R%C3%A2%C5%9Fnov_Citadel_%28Rosenauer_Burg%29_01.jpg/960px-R%C3%A2%C5%9Fnov_Citadel_%28Rosenauer_Burg%29_01.jpg',
    alt: 'Râșnov Citadel rising above the surrounding landscape',
    caption: 'Râșnov Citadel',
    author: 'Pudelek',
    license: 'CC BY-SA 4.0',
    fileUrl:
      'https://commons.wikimedia.org/wiki/File:R%C3%A2%C5%9Fnov_Citadel_(Rosenauer_Burg)_01.jpg',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
  },
  {
    src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/78/Cetatea_R%C3%A2%C8%99nov%2C_v%C4%83zut%C4%83_din_%C8%99oseaua_Cristian-R%C3%A2%C8%99nov..jpg/960px-Cetatea_R%C3%A2%C8%99nov%2C_v%C4%83zut%C4%83_din_%C8%99oseaua_Cristian-R%C3%A2%C8%99nov..jpg',
    alt: 'View of the medieval citadel from the Cristian–Râșnov road',
    caption: 'The citadel seen from the road',
    author: "Neighbor's goat",
    license: 'CC BY-SA 3.0 RO',
    fileUrl:
      'https://commons.wikimedia.org/wiki/File:Cetatea_R%C3%A2%C8%99nov,_v%C4%83zut%C4%83_din_%C8%99oseaua_Cristian-R%C3%A2%C8%99nov..jpg',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/ro/',
  },
];

export function AboutFortressPage() {
  return (
    <PageContainer className="about-fortress-page">
      <Card className="about-fortress-page__card">
        <p className="eyebrow">A landmark above Râșnov</p>
        <h1>About the Citadel</h1>
        <p className="about-fortress-page__intro">
          Perched on a rocky hill above the town, Râșnov Citadel is one of
          Transylvania’s best-known medieval landmarks. Its Romanian name is
          Cetatea Râșnov.
        </p>

        <section
          className="about-fortress-page__section"
          aria-labelledby="fortress-story"
        >
          <h2 id="fortress-story">Built as a place of refuge</h2>
          <p>
            The citadel formed part of a wider defensive system for
            Transylvanian communities exposed to invasions. Its hilltop position
            offered protection to people from Râșnov and nearby villages,
            particularly when armies travelled through the Bran Pass.
          </p>
          <p>
            The first medieval fortification is generally dated to the early
            13th century, although its precise beginnings remain uncertain. It
            is first documented in 1335, when the region was attacked and Râșnov
            was among the fortified places that held out.
          </p>
        </section>

        <section
          className="about-fortress-page__section"
          aria-labelledby="fortress-well"
        >
          <h2 id="fortress-well">The well and its story</h2>
          <p>
            A well was dug inside the citadel between 1623 and 1642 to give its
            residents a more dependable water supply during sieges. Its long
            construction inspired a local legend that tells of two prisoners
            digging it in exchange for their freedom.
          </p>
        </section>

        <section
          className="about-fortress-page__section"
          aria-labelledby="fortress-gallery"
        >
          <h2 id="fortress-gallery">The Citadel in pictures</h2>
          <div className="about-fortress-page__gallery">
            {photos.map((photo) => (
              <figure
                className="about-fortress-page__photo"
                key={photo.fileUrl}
              >
                <img src={photo.src} alt={photo.alt} loading="lazy" />
                <figcaption>
                  <span>{photo.caption}.</span> Photo by{' '}
                  <a href={photo.fileUrl} target="_blank" rel="noreferrer">
                    {photo.author}
                  </a>
                  , licensed under{' '}
                  <a href={photo.licenseUrl} target="_blank" rel="noreferrer">
                    {photo.license}
                  </a>
                  .
                </figcaption>
              </figure>
            ))}
          </div>
        </section>

        <p className="about-fortress-page__source">
          Historical overview:{' '}
          <a
            href="https://en.wikipedia.org/wiki/R%C3%A2%C8%99nov_Citadel"
            target="_blank"
            rel="noreferrer"
          >
            Râșnov Citadel
          </a>
          .
        </p>
      </Card>
    </PageContainer>
  );
}
