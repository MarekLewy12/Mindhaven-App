import React, { useState, useEffect } from "react";
import axios from "axios";
import { CSSTransition, TransitionGroup } from "react-transition-group";
import { Modal, Button } from "react-bootstrap";

const PositiveGallery = () => {
  const [images, setImages] = useState([]);
  const [favorites, setFavorites] = useState(() => {
    const saved = localStorage.getItem("favorites");
    return saved ? JSON.parse(saved) : [];
  });
  const [attemptsLeft, setAttemptsLeft] = useState(3);
  const [showModal, setShowModal] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);

  const apiKey = process.env.REACT_APP_PIXABAY_API_KEY;

  useEffect(() => {
    fetchImages();
  }, [apiKey]);

  const fetchImages = async () => {
    try {
      const response = await axios.get("https://pixabay.com/api/", {
        params: {
          key: apiKey,
          q: "happiness",
          image_type: "photo",
          per_page: 50,
          safesearch: true,
        },
      });
      const shuffledImages = response.data.hits.sort(() => 0.5 - Math.random());
      setImages(shuffledImages.slice(0, 12));
    } catch (error) {
      console.error("Error fetching images", error);
    }
  };

  const fetchNewImages = async () => {
    if (attemptsLeft > 0) {
      try {
        const new_response = await axios.get("https://pixabay.com/api/", {
          params: {
            key: apiKey,
            q: "happiness",
            image_type: "photo",
            per_page: 200,
            safesearch: true,
          },
        });
        const newImagesShuffled = new_response.data.hits.sort(
          () => 0.5 - Math.random(),
        );

        const filteredNewImages = newImagesShuffled.filter(
          (image) => !favorites.includes(image.id),
        );

        const updatedImages = images.map((image) =>
          favorites.includes(image.id) ? image : filteredNewImages.pop(),
        );

        while (updatedImages.length < 12 && filteredNewImages.length > 0) {
          updatedImages.push(filteredNewImages.pop());
        }

        setImages(updatedImages);
        setAttemptsLeft(attemptsLeft - 1);
      } catch (error) {
        console.error("Error fetching images", error);
      }
    } else {
      alert("Wykorzystano wszystkie próby generowania nowych obrazków!");
    }
  };

  const toggleFavorites = (imageId) => {
    setFavorites((prevFavorites) => {
      const updatedFavorites = prevFavorites.includes(imageId)
        ? prevFavorites.filter((id) => id !== imageId)
        : [...prevFavorites, imageId];

      localStorage.setItem("favorites", JSON.stringify(updatedFavorites));
      return updatedFavorites;
    });
  };

  const openModal = (image) => {
    setSelectedImage(image);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedImage(null);
  };

  return (
    <div className="container mt-5 mb-5">
      <div className="text-center">
        <img
          src="logo_bg_no_margins.png"
          alt="Logo aplikacji"
          width="300"
          height="auto"
          className="mt-4"
        />
        <h2 className="mb-4 mt-4 display-6">Galeria pozytywnych obrazów</h2>
      </div>
      <div className="lead">
        <p>
          Oto 12 pozytywnych obrazów wziętych z Pixabay! Możesz oznaczać je jako
          ulubione, żeby ich nie zgubić.
        </p>
        <p>
          Dodając obrazek do ulubionych, masz do niego dostęp{" "}
          <span style={{ color: "darkmagenta" }}>zawsze</span> kiedy tu wrócisz.
        </p>
        <p>
          Dodatkowo możesz wygenerować nowe obrazki raz na jakiś czas. Bez obaw,
          Twoje ulubione tu zostaną. 😉
        </p>
        <div className="m-4 d-flex align-items-center justify-content-lg-center">
          <Button
            variant="primary"
            onClick={fetchNewImages}
            disabled={attemptsLeft === 0}
          >
            Generuj nowe obrazki <br />
            (Pozostało prób: {attemptsLeft})
          </Button>
        </div>
      </div>

      <TransitionGroup className="row g-4">
        {images.map((image) => (
          <CSSTransition key={image.id} timeout={500} classNames="fade">
            <div className="col-md-4 col-lg-3">
              <div className="card h-100 shadow-sm">
                <img
                  src={image.webformatURL}
                  className="card-img-top"
                  alt={image.tags}
                  onClick={() => openModal(image)}
                  style={{
                    cursor: "pointer",
                    objectFit: "cover",
                    height: "300px",
                    width: "100%",
                  }}
                />
                <div className="card-body d-flex flex-column bg-purple-gradient rounded-bottom">
                  <p className="card-text small">{image.tags}</p>
                  <div className="mt-auto d-flex justify-content-between align-items-center">
                    <Button
                      variant="outline-primary"
                      size="sm"
                      onClick={() => openModal(image)}
                    >
                      Szczegóły
                    </Button>
                    <Button
                      variant={
                        favorites.includes(image.id)
                          ? "warning"
                          : "outline-warning"
                      }
                      size="sm"
                      onClick={() => toggleFavorites(image.id)}
                    >
                      ★
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </CSSTransition>
        ))}
      </TransitionGroup>

      <Modal show={showModal} onHide={closeModal} size="lg">
        {selectedImage && (
          <>
            <Modal.Header closeButton>
              <Modal.Title>{selectedImage.tags}</Modal.Title>
            </Modal.Header>
            <Modal.Body>
              <img
                src={selectedImage.largeImageURL}
                alt={selectedImage.tags}
                className="img-fluid"
              />
              <p className="mt-3">
                <strong>Autor:</strong> {selectedImage.user}
              </p>
              <p>
                <strong>Wyświetlenia:</strong> {selectedImage.views}
              </p>
              <p>
                <strong>Pobrania:</strong> {selectedImage.downloads}
              </p>
            </Modal.Body>
            <Modal.Footer>
              <Button variant="secondary" onClick={closeModal}>
                Zamknij
              </Button>
              <Button
                variant="primary"
                href={selectedImage.pageURL}
                target="_blank"
                rel="noopener noreferrer"
              >
                Zobacz na Pixabay
              </Button>
            </Modal.Footer>
          </>
        )}
      </Modal>
    </div>
  );
};

export default PositiveGallery;
