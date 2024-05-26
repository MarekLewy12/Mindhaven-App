import React, { useState, useEffect } from 'react';
import axios from 'axios';

const PositiveGallery = () => {
    const [images, setImages] = useState([]);
    const apiKey = process.env.REACT_APP_PIXABAY_API_KEY;

    useEffect(() => {
        const fetchImages = async () => {
            try {
                const response = await axios.get('https://pixabay.com/api/', {
                   params: {
                       key: apiKey,
                       q: 'positive',
                       image_type: 'photo',
                       per_page: 10,
                   }
                });
                setImages(response.data.hits);
            } catch (error) {
                console.error('Error fetching images', error);
            }
        };

        fetchImages();
    }, []);

    return (
        <div className="container mt-5">
            <h3 className="mb-4">Galeria pozytywnych obrazów</h3>
            <div className="row">
                {images.map((image) => (
                    <div className="col-md-4 mb-4" key={image.id}>
                        <div className="card">
                            <img src={image.webformatURL} className="card-img-top" alt={image.tags}/>
                            <div className="card-body">
                                <p className="card-text">{image.tags}</p>
                                <a href={image.pageURL} target="_blank" rel="noopener noreferrer"
                                   className="btn btn-primary">Zobacz na Pixabay</a>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default PositiveGallery;