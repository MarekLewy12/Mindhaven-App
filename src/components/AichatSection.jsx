import React from 'react';
import { Link } from 'react-router-dom';

const AIChatSection = () => {
    return (
        <div className="ai-chat-section section">
            <div className="container mt-4 text-center">
                <h3>Potrzebujesz zrozumienia, wysłuchania?<br/>Porozmawiaj ze specjalnie przeszkolonym przeze mnie czatem AI.</h3>
                <div className="ai-chat-card">
                    <div className="ai-chat-content">
                        <p>Zapraszam Cię do skorzystania z rozmowy z AI, który będzie dla Ciebie wsparciem i przyjacielem.</p>
                        <Link to="/ai-chat" className="btn btn-primary">
                            Rozpocznij rozmowę z AI
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AIChatSection;