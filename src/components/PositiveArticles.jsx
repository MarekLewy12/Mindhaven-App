import React from "react";
import { Carousel, Card, Button } from "react-bootstrap";

const PositiveArticles = () => {
  const articles = [
    {
      title:
        "Milioner buduje 99 małych domów, aby zmniejszyć bezdomność w swojej społeczności",
      description:
        "Kanadyjski przedsiębiorca Marcel LeBrun zainwestował w budowę małych domów dla bezdomnych w Fredericton.",
      link: "https://www.goodnewsnetwork.org/millionaire-builds-tiny-homes-to-solve-homelessness/",
    },
    {
      title:
        "Prehistoryczny ptak, uważany za wymarły, powraca do dzikiej natury Nowej Zelandii",
      description:
        "Takahe, ptak uznany za wymarły, został ponownie wprowadzony do dzikiej natury dzięki wysiłkom konserwacyjnym.",
      link: "https://www.goodnewsnetwork.org/prehistoric-bird-thought-extinct-returns-to-wild/",
    },
    {
      title:
        "Baza wojskowa w Kalifornii przekształcana w jeden z największych parków miejskich w USA",
      description:
        "Stara baza El Toro w Irvine zostanie przekształcona w ogromny park o powierzchni 1,300 akrów.",
      link: "https://www.goodnewsnetwork.org/military-base-in-california-turned-into-park/",
    },
    {
      title:
        "Biologiczny zegar człowieka cofnięty o 10 lat po 93 dniach spędzonych pod wodą",
      description:
        "Joe Dituri, były nurek Marynarki Wojennej USA, po eksperymencie w podwodnej stacji badawczej odkrył, że jego ciało biologicznie odmłodziło się o 10 lat.",
      link: "https://www.goodnewsnetwork.org/mans-biological-clock-reversed-by-10-years-after-spending-93-days-underwater/",
    },
    {
      title: "Wzrost odnawialnych źródeł energii stał się „niepowstrzymany”",
      description:
        "Międzynarodowa Agencja Energetyczna przewiduje, że do 2030 roku odnawialne źródła energii będą dostarczać połowę światowej energii elektrycznej.",
      link: "https://www.positive.news/environment/renewable-energy-growth-became-unstoppable-in-2023/",
    },
    {
      title: "Ogromna poprawa w ochronie Amazonii",
      description:
        "W 2023 roku wskaźniki wylesiania Amazonii spadły o 55,8%, dzięki zintensyfikowanym działaniom rządu Brazylii i organizacji pozarządowych.",
      link: "https://www.positive.news/environment/deforestation-rates-in-the-amazon-dropped-in-2023/",
    },
    {
      title: "Sukcesy w reintrodukcji zagrożonych gatunków",
      description:
        "Rzadkie gatunki, takie jak oryks szablorogi i złocisty lew tamaryn, powróciły do naturalnego środowiska dzięki intensywnym programom ochrony.",
      link: "https://www.positive.news/environment/endangered-species-make-comebacks-in-2023/",
    },
    {
      title:
        "Indie osiągają historyczne lądowanie na południowym biegunie Księżyca",
      description:
        "W sierpniu 2023 roku, lądownik Vikram z misji Chandrayaan-3 wylądował w pobliżu południowego bieguna Księżyca.",
      link: "https://www.happiful.com/india-lands-near-moons-south-pole/",
    },
    {
      title: "Globalny spadek ubóstwa w Meksyku",
      description:
        "Liczba Meksykanów żyjących w ubóstwie zmniejszyła się o 8,9 miliona w latach 2020-2022, dzięki skutecznym politykom socjalnym.",
      link: "https://www.happiful.com/mexico-sees-drop-in-poverty/",
    },
    {
      title: "Sukcesy w walce z kryzysem klimatycznym",
      description:
        "Emisje w Chinach mają zacząć spadać w 2024 roku dzięki rekordowej instalacji zielonej infrastruktury energetycznej.",
      link: "https://www.positive.news/environment/china-to-start-cutting-emissions-in-2024/",
    },
  ];

  return (
    <div className="container articles">
      <div className="row g-5">
        <div className="col-md-6 mb-5 d-flex flex-column justify-content-center align-items-center">
          <h3 className="mb-4 display-6">
            Następnie przejdźmy do 10 pozytywnych artykułów.
          </h3>
          <p className="lead">Miłego czytania!</p>
        </div>
        <div className="col-md-6">
          <Carousel
            className="article-carousel"
            indicators={true}
            interval={null}
          >
            {articles.map((article, index) => (
              <Carousel.Item key={index}>
                <Card className="h-100 shadow-sm">
                  <Card.Body className="d-flex flex-column">
                    <Card.Title className="h5 mb-3">{article.title}</Card.Title>
                    <Card.Text className="flex-grow-1">
                      {article.description}
                    </Card.Text>
                    <Button
                      href={article.link}
                      variant="primary"
                      className="mt-3"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Przejdź do artykułu
                    </Button>
                  </Card.Body>
                </Card>
              </Carousel.Item>
            ))}
          </Carousel>
        </div>
      </div>
    </div>
  );
};

export default PositiveArticles;
