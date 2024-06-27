import React, { useState, useEffect } from 'react';
import axios from 'axios';

const PositiveGallery = () => {
    const [images, setImages] = useState([]);
    const [favorites, setFavorites] = useState(() => {
       const saved = localStorage.getItem('favorites');
       return saved ? JSON.parse(saved) : [];
    });
    const apiKey = process.env.REACT_APP_PIXABAY_API_KEY;

    useEffect(() => {
        const fetchImages = async () => {
            try {
                const response = await axios.get('https://pixabay.com/api/', {
                   params: {
                       key: apiKey,
                       q: 'positive',
                       image_type: 'photo',
                       per_page: 12,
                   }
                });
                setImages(response.data.hits);
            } catch (error) {
                console.error('Error fetching images', error);
            }
        };

        fetchImages();
    }, [apiKey]);

    // logic for adding an image to favorites
    const toggleFavorites = (imageId) => {
        setFavorites(prevFavorites => {
            const updatedFavorites = prevFavorites.includes(imageId)
                ? prevFavorites.filter(id => id !== imageId) : [...prevFavorites, imageId];

            localStorage.setItem('favorites', JSON.stringify(updatedFavorites));
            return updatedFavorites;
        })
    }

    return (
        <div className="container mt-2">
            <h3 className="mb-4">Galeria pozytywnych obrazów</h3>
            <p>Oto 12 pozytywnych obrazów wziętych z Pixabay! Możesz oznaczać je jako ulubione, żeby ich nie zgubić.
            <br/>Dodając obrazek do ulubionych, masz do niego dostęp zawsze kiedy tu wrócisz.
            <br/><br/>Dodatkowo możesz wygenerować nowe obrazki raz na jakiś czas. Bez obaw, Twoje ulubione tu zostaną. 😉</p>
            <div className="row">
                {images.map((image) => (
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
                ))}
            </div>
        </div>
    );
};

export default PositiveGallery;