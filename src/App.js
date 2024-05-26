import React from 'react';
import Header from './components/Header';
import Hero from './components/Hero';
import InspirationalQuotes from "./components/Quotes";
import PositiveArticles from "./components/PositiveArticles";
import PositiveGallery from "./components/PositiveGallery";
import './App.css';

const App = () => {
    return (
        <div className="App">
            <Header />
            <Hero />
            <div className="section section-light">
                <div className="container mt-4 text-center">
                    <InspirationalQuotes/>
                </div>
                <div className="container mt-4 text-center">
                    <PositiveArticles/>
                </div>
                <div className="container mt-4 text-center">
                    <PositiveGallery/>
                </div>
            </div>
        </div>
    );
};

export default App;
