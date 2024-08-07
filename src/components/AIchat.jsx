import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { saveAs } from 'file-saver';

const AIchat = () => {
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [aiPersonality, setAiPersonality] = useState('friend');
    const chatEndRef = useRef(null);

    const AI_PERSONALITIES = {
        friend: "Jesteś przyjaznym i wspierającym przyjacielem, który zawsze jest gotów wysłuchać i doradzić.",
        therapist: "Jesteś empatycznym terapeutą, który pomaga użytkownikowi zrozumieć jego emocje i problemy.",
        coach: "Jesteś motywującym coachem, który inspiruje użytkownika do osiągania jego celów i pokonywania przeszkód."
    };

    useEffect(() => {
        chatEndRef.current?.scrollIntoView({behavior: "smooth"});
    }, [messages]);

    // sending messages
    const sendMessage = async () => {
        if (input.trim() === '') return;

        const newMessage = {text: input, sender: 'user'};
        setMessages(prev => [...prev, newMessage]);
        setInput('');
        setIsLoading(true);

        try {
            const aiPrompt = AI_PERSONALITIES[aiPersonality];
            const response = await axios.post('https://api.openai.com/v1/chat/completions', {
                model: "gpt-3.5-turbo",
                messages: [
                    {role: "system", content: aiPrompt},
                    ...messages.map(msg => ({
                        role: msg.sender === 'user' ? 'user' : 'assistant',
                        content: msg.text
                    })),
                    {role: "user", content: input}
                ]
            }, {
                headers: {
                    'Authorization': `Bearer YOUR_API_KEY_HERE`,
                    'Content-Type': 'application/json'
                }
            });

            const aiResponse = response.data.choices[0].message.content.trim();
            setMessages(prev => [...prev, {text: aiResponse, sender: 'ai'}]);
        } catch (error) {
            console.error('Error:', error);
            setMessages(prev => [...prev, {
                text: "Przepraszam, wystąpił błąd. Spróbuj ponownie później.",
                sender: 'ai'
            }]);
        }

        setIsLoading(false);
    };

    const handleKeyPress = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    };

    return (
        <div className="ai-chat-page">
            <h1>Witaj w czacie AI!<br/>Tutaj możesz swobodnie porozmawiać o tym co dla Ciebie ważne. ❤️</h1>
            <div className="ai-chat-intro">
                <h1>Witaj w czacie AI! Tutaj możesz porozmawiać ze swoim nowym przyjacielem...</h1>
                <p>Wybierz osobowość AI:</p>
                <select value={aiPersonality} onChange={(e) => setAiPersonality(e.target.value)}>
                    <option value="friend">Przyjaciel</option>
                    <option value="therapist">Terapeuta</option>
                    <option value="coach">Coach motywacyjny</option>
                </select>
            </div>
            <div className="chat-container">
                {messages.map((message, index) => (
                    <div key={index} className={`message ${message.sender}`}>
                        {message.text}
                        {message.emoji && <span className="message-emoji">{message.emoji}</span>}
                    </div>
                ))}
                <div ref={chatEndRef} />
            </div>
            <div className="input-container">
        <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyPress}
            placeholder="Wpisz swoją wiadomość..."
        />
                <button onClick={sendMessage} disabled={isLoading}>
                    {isLoading ? 'Wysyłanie...' : 'Wyślij'}
                </button>
            </div>
        </div>
    );

}

export default AIchat;
