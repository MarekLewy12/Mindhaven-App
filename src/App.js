import React from 'react';
import Header from './components/Header';
import Hero from './components/Hero';
import InspirationalQuotes from "./components/Quotes";
import './App.css';

const App = () => {
  return (
      <div className="App">
        <Header />
        <Hero />
          <InspirationalQuotes />

      </div>
  );
};

export default App;
