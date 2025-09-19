"use client";

import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";

interface MotivationalBookProps {
  currentSemester: string;
  currentYear: number;
}

const motivationalQuotes = {
  "Year 1": {
    "Spring": [
      "🌟 Welcome to your academic journey! Every expert was once a beginner.",
      "📚 Your first year is about exploration and growth. Embrace the learning process!",
      "🎯 You're building the foundation for success. Take it one step at a time.",
      "💪 Fresh start, fresh possibilities! Your potential is limitless."
    ],
    "Fall": [
      "🍂 New beginnings bring new opportunities. You've got this!",
      "📖 Every page you turn is a step closer to your dreams.",
      "🚀 Launch into your academic adventure with confidence!",
      "⭐ The best time to plant a tree was 20 years ago. The second best time is now!"
    ]
  },
  "Year 2": {
    "Spring": [
      "🌸 You're finding your rhythm! Keep building on your foundation.",
      "🎓 Halfway through your journey - you're stronger than you know!",
      "💡 Experience is the best teacher. You're learning and growing every day.",
      "🌟 Your dedication is paying off. Keep pushing forward!"
    ],
    "Fall": [
      "🍁 You're gaining momentum! Your hard work is showing results.",
      "📈 Progress, not perfection. You're exactly where you need to be.",
      "🎯 Focus on your goals. You're closer than you think!",
      "💪 Challenges make you stronger. You've got the resilience to succeed!"
    ]
  },
  "Year 3": {
    "Spring": [
      "🌺 You're in the home stretch! Your expertise is growing.",
      "🎓 Junior year wisdom: You know what works for you now.",
      "🚀 You're building real skills and knowledge. Keep the momentum!",
      "⭐ Three years of growth - you're becoming who you're meant to be!"
    ],
    "Fall": [
      "🍂 Senior year energy! You're almost at the finish line.",
      "🏆 Your hard work is about to pay off. Stay focused!",
      "🎯 The final push! You've come too far to give up now.",
      "💎 You're polishing your skills to perfection. Almost there!"
    ]
  },
  "Year 4": {
    "Spring": [
      "🌸 Graduation season! You've transformed into a scholar.",
      "🎓 The finish line is in sight! You're about to achieve your goal.",
      "🏆 Four years of dedication - you're ready for the world!",
      "⭐ You've grown from a student to a graduate. Congratulations!"
    ],
    "Fall": [
      "🍁 Your final semester! You're writing the last chapter of this journey.",
      "🎯 The culmination of years of hard work. You're almost there!",
      "💪 You've overcome every challenge. One more push to victory!",
      "🌟 You're not just finishing a degree - you're launching your future!"
    ]
  }
};

export default function MotivationalBook({ currentSemester, currentYear }: MotivationalBookProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedQuote, setSelectedQuote] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const getAcademicYear = (year: number): string => {
    if (year <= 1) return "Year 1";
    if (year <= 2) return "Year 2";
    if (year <= 3) return "Year 3";
    return "Year 4";
  };

  const getSemesterType = (semester: string): "Spring" | "Fall" => {
    return semester.toLowerCase().includes("spring") ? "Spring" : "Fall";
  };

  const fetchQuote = async () => {
    try {
      setIsLoading(true);
      // Try to fetch from quotes API
      const response = await fetch('https://api.quotable.io/random?tags=motivational,success,education');
      if (response.ok) {
        const data = await response.json();
        return data.content;
      }
    } catch (error) {
      console.log('API fetch failed, using fallback quotes');
    }
    
    // Fallback to local quotes
    const academicYear = getAcademicYear(currentYear);
    const semesterType = getSemesterType(currentSemester);
    
    const quotes = motivationalQuotes[academicYear as keyof typeof motivationalQuotes]?.[semesterType] || [
      "🌟 You're on an amazing journey! Keep believing in yourself!",
      "💪 Every challenge is an opportunity to grow stronger!",
      "🎯 Your dedication will lead you to success!"
    ];
    
    return quotes[Math.floor(Math.random() * quotes.length)];
  };

  const openBook = async () => {
    const quote = await fetchQuote();
    setSelectedQuote(quote);
    setIsOpen(true);
    setIsLoading(false);
  };

  const closeBook = () => {
    setIsOpen(false);
    setTimeout(() => setSelectedQuote(""), 300);
  };

  return (
    <div className="relative perspective-1000">
      {/* Book Container */}
      <div 
        className={`relative w-80 h-48 mx-auto transition-transform duration-700 cursor-pointer ${
          isOpen ? 'rotate-y-180' : 'hover:scale-105'
        }`}
        onClick={isOpen ? closeBook : openBook}
        style={{ transformStyle: 'preserve-3d' }}
      >
        {/* Book Cover (Front) */}
        <div className={`absolute inset-0 w-full h-full transition-opacity duration-300 ${
          isOpen ? 'opacity-0' : 'opacity-100'
        }`}>
          <Card className="w-full h-full bg-gradient-to-br from-yellow-400 via-yellow-500 to-yellow-600 border-0 shadow-2xl">
            <CardContent className="p-6 h-full flex flex-col justify-center items-center text-center">
              <div className="text-5xl mb-4">📖</div>
              <h3 className="text-xl font-bold text-yellow-900 mb-2">Book of Motivation</h3>
              <p className="text-yellow-800 text-sm mb-4">
                {isLoading ? "Fetching inspiration..." : "Click to open and read"}
              </p>
              <div className="text-2xl animate-bounce">📚</div>
              
              {/* Book spine effect */}
              <div className="absolute left-0 top-0 w-2 h-full bg-gradient-to-b from-yellow-700 to-yellow-600"></div>
            </CardContent>
          </Card>
        </div>

        {/* Book Pages (Back) */}
        <div className={`absolute inset-0 w-full h-full transition-opacity duration-300 ${
          isOpen ? 'opacity-100' : 'opacity-0'
        }`} style={{ transform: 'rotateY(180deg)' }}>
          <Card className="w-full h-full bg-gradient-to-br from-yellow-50 to-yellow-100 border-0 shadow-2xl">
            <CardContent className="p-6 h-full flex flex-col justify-center items-center text-center relative">
              <div className="text-3xl mb-4">✨</div>
              <div className="bg-white/90 backdrop-blur rounded-xl p-6 shadow-lg mb-4 max-w-xs min-h-[120px] flex items-center justify-center">
                {isLoading ? (
                  <div className="flex items-center gap-2 text-yellow-600">
                    <div className="animate-spin w-4 h-4 border-2 border-yellow-500 border-t-transparent rounded-full"></div>
                    <span className="text-sm">Loading inspiration...</span>
                  </div>
                ) : (
                  <p className="text-slate-800 text-base font-medium leading-relaxed">
                    {selectedQuote}
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Floating sparkles when open */}
      {isOpen && (
        <>
          <div className="absolute top-4 left-8 text-yellow-400 animate-ping text-lg">✨</div>
          <div className="absolute top-8 right-8 text-pink-400 animate-ping delay-100 text-lg">⭐</div>
          <div className="absolute bottom-8 left-12 text-blue-400 animate-ping delay-200 text-lg">🌟</div>
          <div className="absolute bottom-4 right-12 text-green-400 animate-ping delay-300 text-lg">💫</div>
        </>
      )}

      {/* Book glow effect */}
      <div className={`absolute inset-0 rounded-2xl transition-opacity duration-500 ${
        isOpen ? 'opacity-100' : 'opacity-0'
      } bg-gradient-to-r from-yellow-200/20 via-yellow-300/20 to-yellow-400/20 blur-xl -z-10`}></div>
    </div>
  );
}
