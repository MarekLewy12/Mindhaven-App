import React from 'react';
import { BrowserRouter as Router, Route, Routes, Link } from "react-router-dom";
import Header from './components/Header';
import Hero from './components/Hero';
import InspirationalQuotes from "./components/Quotes";
import PositiveArticles from "./components/PositiveArticles";
import PositiveGallery from "./components/PositiveGallery";
import AIChat from "./components/AIchat";
import AichatSection from "./components/AichatSection";
import './App.css';

const App = () => {
    return (
        <Router>
            <div className="App">
                <Header />
                <Routes>
                    <Route path="/" element={
                        <>
                            <Hero />
                            <div className="section">
                                <div className="container mt-4 text-center">
                                    <InspirationalQuotes/>
                                    <PositiveArticles/>
                                    <PositiveGallery/>
                                    <AichatSection/>
                                </div>
                            </div>
                        </>
                    } />
                    <Route path="/ai-chat" element={<AIChat />} />
                </Routes>
            </div>
        </Router>
    );
};

export default App;