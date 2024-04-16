import React from 'react';
import Header from './components/Header';
import Hero from './components/Hero';
import './App.css';

const App = () => {
  return (
      <div className="App">
        <Header />
        <Hero />
        {/* ... inne komponenty ... */}
      </div>
  );
};

export default App;
