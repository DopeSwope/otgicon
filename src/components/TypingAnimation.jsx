
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const TypingAnimation = ({ 
  texts = [
    "wedding photography",
    "music video",
    "brand photoshoot",
    "event coverage",
    "portrait session",
    "commercial content",
    "engagement photos",
    "product photography"
  ],
  typingSpeed = 120,
  deleteSpeed = 60,
  pauseDuration = 1500,
  showCursor = true,
  inputValue = "",
  className = ""
}) => {
  const [displayedText, setDisplayedText] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);
  const [textIndex, setTextIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(0);
  const [loopCount, setLoopCount] = useState(0);

  // If user is typing, hide the animation completely
  const isHidden = inputValue.length > 0;

  useEffect(() => {
    if (isHidden) {
      // Reset state when hidden so it starts fresh if they clear the input
      setDisplayedText('');
      setIsDeleting(false);
      setCharIndex(0);
      return;
    }

    const currentText = texts[textIndex];

    const handleTyping = () => {
      console.log(`[TypingAnimation] Loop: ${loopCount}, ServiceIndex: ${textIndex}, Text: "${displayedText}", isDeleting: ${isDeleting}`);
      
      if (!isDeleting) {
        if (charIndex < currentText.length) {
          setDisplayedText(currentText.slice(0, charIndex + 1));
          setCharIndex((prev) => prev + 1);
        } else {
          // Pause at the end of typing before deleting
          setTimeout(() => setIsDeleting(true), pauseDuration);
        }
      } else {
        if (charIndex > 0) {
          setDisplayedText(currentText.slice(0, charIndex - 1));
          setCharIndex((prev) => prev - 1);
        } else {
          // Move to the next text after deleting
          setIsDeleting(false);
          setTextIndex((prev) => (prev + 1) % texts.length);
          setLoopCount((prev) => prev + 1);
        }
      }
    };

    const speed = isDeleting ? deleteSpeed : typingSpeed;
    const timer = setTimeout(handleTyping, speed);
    
    return () => clearTimeout(timer);
  }, [charIndex, isDeleting, textIndex, texts, typingSpeed, deleteSpeed, pauseDuration, isHidden, loopCount, displayedText]);

  return (
    <AnimatePresence>
      {!isHidden && (
        <motion.span 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className={`inline-flex items-center ${className}`}
        >
          {displayedText}
          {showCursor && (
            <motion.span
              animate={{ opacity: [1, 0, 1] }}
              transition={{ repeat: Infinity, duration: 0.8, ease: "linear" }}
              className="inline-block w-[2px] h-[1em] bg-current ml-[4px] align-middle"
              style={{ transform: 'translateY(-10%)' }}
            />
          )}
        </motion.span>
      )}
    </AnimatePresence>
  );
};

export { TypingAnimation };
