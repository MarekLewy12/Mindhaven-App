import React, { useState, useEffect, useRef } from "react";

const TypedText = () => {
  const possibleWords = [
    "na to zasługujesz.",
    "jesteś mistrzem.",
    "było Ci to dane.",
    "po prostu wymiatasz.",
    "jesteś ważną osobą.",
    "to po prostu ważne.",
  ];
  const [typedText, setTypedText] = useState("");
  const [wordsIndex, setWordsIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const typedTextRef = useRef(null);

  // turning the component off when it's not visible
    useEffect(() => {
        const observer = new IntersectionObserver(
        ([entry]) => {
            setIsVisible(entry.isIntersecting);
        },
        { threshold: 0.1 }
        );

        if (typedTextRef.current) {
        observer.observe(typedTextRef.current);
        }

        return () => {
        if (typedTextRef.current) {
            observer.unobserve(typedTextRef.current);
        }
        };
    }, []);


  useEffect(() => {
    if (!isVisible) return;

    const typingDelay = 70;
    const erasingDelay = 70;
    const newTextDelay = 4000; // Delay between current and next text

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

  return <span id="typed-text" ref={typedTextRef}>{typedText}</span>;
};

export default TypedText;
