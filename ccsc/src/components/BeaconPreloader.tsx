"use client";

import { useEffect, useState } from "react";

type Props = { onComplete?: () => void; duration?: number };

export default function BeaconPreloader({ onComplete, duration = 3000 }: Props) {
  const [visible, setVisible] = useState(true);
  const [switchOn, setSwitchOn] = useState(false);
  const [showText, setShowText] = useState(false);
  const [typedText, setTypedText] = useState("");
  
  const text = "BEACON";
  const typingSpeed = 150; // ms per character

  useEffect(() => {
    // Prevent body scrolling
    document.body.style.overflow = 'hidden';
    
    // Sequence: Black BG -> Switch turns on -> Text types
    const timeline = [
      { delay: 800, action: () => setSwitchOn(true) },
      { delay: 1200, action: () => setShowText(true) }
    ];

    timeline.forEach(({ delay, action }) => {
      setTimeout(action, delay);
    });

    // Start typing when text should show
    setTimeout(() => {
      let currentIndex = 0;
      const typingInterval = setInterval(() => {
        if (currentIndex < text.length) {
          setTypedText(text.slice(0, currentIndex + 1));
          currentIndex++;
        } else {
          clearInterval(typingInterval);
          // Complete after typing is done
          setTimeout(() => {
            setVisible(false);
            document.body.style.overflow = 'unset'; // Restore scrolling
            onComplete?.();
          }, 1000);
        }
      }, typingSpeed);

      return () => clearInterval(typingInterval);
    }, 1200);

    // Cleanup function
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [duration, onComplete]);

  if (!visible) return null;

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center overflow-hidden bg-black w-screen h-screen">
      {/* Black Background */}
      <div className="absolute inset-0 bg-black" />

      {/* Main Content */}
      <div className="relative z-10 flex flex-col items-center space-y-12">
        {/* Switch Logo */}
        <div className="flex flex-col items-center space-y-4">
          <div 
            className={`relative w-20 h-10 rounded-full transition-all duration-500 cursor-pointer font-inter ${
              switchOn ? 'bg-yellow-400' : 'bg-blue-500'
            }`}
            onClick={() => setSwitchOn(!switchOn)}
          >
            <div 
              className={`absolute top-1 w-8 h-8 bg-white rounded-full shadow-lg transition-all duration-500 ${
                switchOn ? 'translate-x-10' : 'translate-x-1'
              }`}
            />
          </div>
        </div>

        {/* Typing Text */}
        {showText && (
          <div className="text-center space-y-4">
            <h1 className="text-8xl font-bold text-white font-inter">
              {typedText}
              <span className="animate-pulse">|</span>
            </h1>
            <p className="text-2xl text-gray-300 font-inter font-medium">
              Your Academic Advising Tool
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
