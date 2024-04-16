import React from 'react';

const Header = () => {
    return (
        <header id="header" className="fixed-top">
            <div className="container d-flex align-items-center justify-content-between">
                <h1 className="logo"><a href="index.html">Positive! by Marek Lewandowski</a></h1>
                <nav id="navbar" className="navbar">
                    <ul>
                        <li><a className="nav-link scrollto active" href="#main">Część główna</a></li>
                        <li><a className="nav-link scrollto" href="#articles">Pozytywne artykuły</a></li>
                        <li><a className="nav-link scrollto" href="#generator">Generator artykułów</a></li>
                        <li><a className="nav-link scrollto" href="#goodbutton">Przycisk pozytywności</a></li>
                        <li><a className="nav-link scrollto" href="#about">O stronie</a></li>
                        <li><a className="getstarted scrollto" href="#articles">Rozpocznij</a></li>
                    </ul>
                    <i className="bi bi-list mobile-nav-toggle"></i>
                </nav>
            </div>
        </header>
    );
};

export default Header;
