import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { CSSTransition, TransitionGroup } from 'react-transition-group';


const PositiveGallery = () => {
    const [images, setImages] = useState([]);
    const [favorites, setFavorites] = useState(() => {
        const saved = localStorage.getItem('favorites');
        return saved ? JSON.parse(saved) : [];
    });
    const [attemptsLeft, setAttemptsLeft] = useState((3));

    const apiKey = process.env.REACT_APP_PIXABAY_API_KEY;

    useEffect(() => {
        fetchImages();
    }, [apiKey]);

    const fetchImages = async () => {
        try {
            const response = await axios.get('https://pixabay.com/api/', {
                params: {
                    key: apiKey,
                    q: 'happiness',
                    image_type: 'photo',
                    per_page: 50,
                    safesearch: true,
                }
            });
            const shuffledImages = response.data.hits.sort(() => 0.5 - Math.random());
            setImages(shuffledImages.slice(0, 12));
        } catch (error) {
            console.error('Error fetching images', error);
        }
    };

    // fetching new images
    const fetchNewImages = async () => {
        if (attemptsLeft > 0) {
            try {
                const new_response = await axios.get('https://pixabay.com/api/', {
                    params: {
                        key: apiKey,
                        q: 'happiness',
                        image_type: 'photo',
                        per_page: 200,
                        safesearch: true,
                    }
                });
                const newImagesShuffled = new_response.data.hits.sort(() => 0.5 - Math.random());

                // filtering favorite images
                const filteredNewImages = newImagesShuffled.filter(image => !favorites.includes(image.id));

                // Keeping favorites
                const updatedImages = images.map(image => favorites.includes(image.id) ? image : filteredNewImages.pop());

                // Adding new images
                while (updatedImages.length < 12 && filteredNewImages.length > 0) {
                    updatedImages.push(filteredNewImages.pop());
                }

                setImages(updatedImages);
                setAttemptsLeft(attemptsLeft - 1);
            } catch (error) {
                console.error('Error fetching images', error);
            }
        } else {
            alert("Wykorzystano wszystkie próby generowania nowych obrazków!");
        }
    };



    const toggleFavorites = (imageId) => {
        setFavorites(prevFavorites => {
            const updatedFavorites = prevFavorites.includes(imageId)
                ? prevFavorites.filter(id => id !== imageId) : [...prevFavorites, imageId];

            localStorage.setItem('favorites', JSON.stringify(updatedFavorites));
            return updatedFavorites;
        });
    };

    return (
        <div className="container mt-2">
            <h3 className="mb-4">Galeria pozytywnych obrazów</h3>
            <p>Oto 12 pozytywnych obrazów wziętych z Pixabay! Możesz oznaczać je jako ulubione, żeby ich nie zgubić.
                <br/>Dodając obrazek do ulubionych, masz do niego dostęp zawsze kiedy tu wrócisz.
                <br/><br/>Dodatkowo możesz wygenerować nowe obrazki raz na jakiś czas. Bez obaw, Twoje ulubione tu zostaną. 😉</p>
            <button className="btn btn-generate mb-4" onClick={fetchNewImages}>
                Generuj nowe obrazki (Pozostało prób: {attemptsLeft})
            </button>
            <TransitionGroup className="row">
                    {images.map((image) => (
                        <CSSTransition key={image.id} timeout={500} classNames="fade">
                        <div className="col-md-4 mb-4" key={image.id}>
                            <div className="card">
                                <img src={image.webformatURL} className="card-img-top" alt={image.tags}/>
                                <div className="card-body pos-img">
                                    <p className="card-text">{image.tags}</p>
                                    <a href={image.pageURL} target="_blank" rel="noopener noreferrer"
                                       className="btn btn-primary">Zobacz na Pixabay</a>
                                    <button
                                        className={`favorite-button ${favorites.includes(image.id) ? 'favorited' : ''}`}
                                        onClick={() => toggleFavorites(image.id)}
                                    >
                                        ★
                                    </button>
                                </div>
                            </div>
                        </div>
                    </CSSTransition>
                ))}
            </TransitionGroup>
        </div>
    );
};

export default PositiveGallery;
