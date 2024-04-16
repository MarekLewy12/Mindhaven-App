import React, { useState, useEffect } from 'react';

const TypedText = () => {
    const possibleWords = [
        "na to zasługujesz.",
        "jesteś mistrzem.",
        "było Ci to dane.",
        "po prostu wymiatasz.",
        "nie ma dla Ciebie przeszkód.",
        "to po prostu ważne."
    ];
    const [typedText, setTypedText] = useState('');
    const [wordsIndex, setWordsIndex] = useState(0);
    const [charIndex, setCharIndex] = useState(0);
    const [isDeleting, setIsDeleting] = useState(false);

    useEffect(() => {
        const typingDelay = 200;
        const erasingDelay = 100;
        const newTextDelay = 2000; // Delay between current and next text

        let typingTimeout;

        if (isDeleting) {
            if (charIndex > 0) {
                typingTimeout = setTimeout(() => {
                    setTypedText((prev) => prev.slice(0, -1));
                    setCharIndex((prev) => prev - 1);
                }, erasingDelay);
            } else {
                setIsDeleting(false);
                setWordsIndex((prev) => (prev + 1) % possibleWords.length);
            }
        } else {
            if (charIndex < possibleWords[wordsIndex].length) {
                typingTimeout = setTimeout(() => {
                    setTypedText((prev) => prev + possibleWords[wordsIndex][charIndex]);
                    setCharIndex((prev) => prev + 1);
                }, typingDelay);
            } else {
                typingTimeout = setTimeout(() => {
                    setIsDeleting(true);
                }, newTextDelay);
            }
        }

        return () => {
            clearTimeout(typingTimeout);
        };
    }, [wordsIndex, charIndex, isDeleting, possibleWords]);

    return <span id="typed-text">{typedText}</span>;
};

export default TypedText;
