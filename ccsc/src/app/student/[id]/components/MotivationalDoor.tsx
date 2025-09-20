"use client";

import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";

export default function MotivationalBook() {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedQuote, setSelectedQuote] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const fetchQuote = async () => {
    const fetchId = Math.random().toString(36).substr(2, 9);
    
    try {
      console.log(`[${fetchId}] Fetching quote from API...`);
      const timestamp = Date.now();
      const res = await fetch(`/api/quote?_t=${timestamp}&id=${fetchId}`, { 
        cache: "no-store",
        headers: {
          'Cache-Control': 'no-cache, no-store, must-revalidate',
          'Pragma': 'no-cache',
          'Expires': '0'
        }
      });
      console.log(`[${fetchId}] Response status:`, res.status, 'ok:', res.ok);
      
      if (res.ok) {
        const data = await res.json();
        console.log(`[${fetchId}] Response data:`, data);
        
        if (data?.ok && data?.quote) {
          console.log(`[${fetchId}] Success! Quote from ${data.source}:`, data.quote);
          return data.quote;
        } else {
          console.log(`[${fetchId}] API returned data but no valid quote:`, data);
          throw new Error('No valid quote in response');
        }
      } else {
        console.log(`[${fetchId}] API response not ok, status:`, res.status);
        throw new Error(`API returned status ${res.status}`);
      }
    } catch (error) {
      console.log(`[${fetchId}] API fetch failed:`, error);
      // Return a default study/success focused message if all APIs fail
      return "📚 Success is the sum of small efforts repeated day in and day out. Keep studying, keep growing! 🎓";
    }
  };

  const openBook = async () => {
    // Clear previous quote and show loading
    setSelectedQuote("");
    setIsLoading(true);
    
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
          <Card className="w-full h-full bg-gradient-to-br from-yellow-300 via-yellow-400 to-yellow-500 border-0 shadow-2xl hover:shadow-3xl transition-all duration-300">
            <CardContent className="p-6 h-full flex flex-col justify-center items-center text-center relative overflow-hidden">
              {/* Cute decorative elements */}
              <div className="absolute top-2 right-2 text-yellow-600 text-lg animate-pulse">✨</div>
              <div className="absolute top-4 left-2 text-yellow-700 text-sm animate-bounce delay-100">🌟</div>
              <div className="absolute bottom-2 right-4 text-yellow-600 text-sm animate-pulse delay-200">💫</div>
              
              {/* Main book icon with cute animation */}
              <div className="text-6xl mb-4 animate-bounce hover:scale-110 transition-transform duration-300">📚</div>
              
              {/* Cute title with gradient text */}
              <h3 className="text-2xl font-bold bg-gradient-to-r from-yellow-800 to-yellow-900 bg-clip-text text-transparent mb-3">
                Book of Magic ✨
              </h3>
              
              {/* Cute subtitle */}
              <p className="text-yellow-700 text-sm mb-4 font-medium">
                {isLoading ? "🪄 Casting inspiration spell..." : "🌟 Tap to discover your motivation!"}
              </p>
              
              {/* Cute animated elements */}
              <div className="flex items-center gap-2 mb-2">
                <div className="text-2xl animate-bounce">📖</div>
                <div className="text-lg animate-pulse">✨</div>
                <div className="text-2xl animate-bounce delay-100">📚</div>
              </div>
              
              {/* Cute sparkle trail */}
              <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex gap-1">
                <div className="text-yellow-500 text-xs animate-ping">✨</div>
                <div className="text-yellow-600 text-xs animate-ping delay-100">⭐</div>
                <div className="text-yellow-500 text-xs animate-ping delay-200">✨</div>
              </div>
              
              {/* Enhanced book spine with cute details */}
              <div className="absolute left-0 top-0 w-3 h-full bg-gradient-to-b from-yellow-600 to-yellow-700 rounded-l-lg"></div>
              <div className="absolute left-1 top-4 w-1 h-8 bg-yellow-500 rounded-full"></div>
              <div className="absolute left-1 top-16 w-1 h-6 bg-yellow-500 rounded-full"></div>
              <div className="absolute left-1 top-28 w-1 h-4 bg-yellow-500 rounded-full"></div>
            </CardContent>
          </Card>
        </div>

        {/* Book Pages (Back) */}
        <div className={`absolute inset-0 w-full h-full transition-opacity duration-300 ${
          isOpen ? 'opacity-100' : 'opacity-0'
        }`} style={{ transform: 'rotateY(180deg)' }}>
          <Card className="w-full h-full bg-gradient-to-br from-yellow-50 via-yellow-100 to-yellow-200 border-0 shadow-2xl">
            <CardContent className="p-6 h-full flex flex-col justify-center items-center text-center relative overflow-hidden">
              {/* Cute decorative elements for the pages */}
              <div className="absolute top-2 right-2 text-yellow-400 text-lg animate-pulse">✨</div>
              <div className="absolute top-4 left-2 text-yellow-500 text-sm animate-bounce delay-100">🌟</div>
              <div className="absolute bottom-2 right-4 text-yellow-400 text-sm animate-pulse delay-200">💫</div>
              
              {/* Cute magic wand icon */}
              <div className="text-4xl mb-4 animate-bounce">🪄</div>
              
              {/* Cute quote container with magical styling */}
              <div className="bg-gradient-to-br from-white/95 to-yellow-50/95 backdrop-blur rounded-2xl p-6 shadow-xl mb-4 max-w-xs min-h-[140px] flex items-center justify-center relative border-2 border-yellow-200">
                {/* Cute corner decorations */}
                <div className="absolute top-2 left-2 text-yellow-400 text-sm">✨</div>
                <div className="absolute top-2 right-2 text-yellow-400 text-sm">✨</div>
                <div className="absolute bottom-2 left-2 text-yellow-400 text-sm">✨</div>
                <div className="absolute bottom-2 right-2 text-yellow-400 text-sm">✨</div>
                
                {isLoading ? (
                  <div className="flex flex-col items-center gap-3 text-yellow-600">
                    <div className="animate-spin w-6 h-6 border-3 border-yellow-500 border-t-transparent rounded-full"></div>
                    <span className="text-sm font-medium">🪄 Casting magic...</span>
                  </div>
                ) : (
                  <p className="text-slate-800 text-base font-medium leading-relaxed text-center">
                    {selectedQuote}
                  </p>
                )}
              </div>
              
              {/* Cute close hint */}
              <div className="text-yellow-600 text-xs font-medium animate-pulse">
                ✨ Tap to close ✨
              </div>
              
              {/* Enhanced book spine for the back */}
              <div className="absolute left-0 top-0 w-3 h-full bg-gradient-to-b from-yellow-400 to-yellow-500 rounded-l-lg"></div>
              <div className="absolute left-1 top-4 w-1 h-8 bg-yellow-300 rounded-full"></div>
              <div className="absolute left-1 top-16 w-1 h-6 bg-yellow-300 rounded-full"></div>
              <div className="absolute left-1 top-28 w-1 h-4 bg-yellow-300 rounded-full"></div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Cute floating sparkles when open */}
      {isOpen && (
        <>
          <div className="absolute top-4 left-8 text-yellow-400 animate-ping text-xl">✨</div>
          <div className="absolute top-8 right-8 text-yellow-500 animate-ping delay-100 text-lg">⭐</div>
          <div className="absolute bottom-8 left-12 text-yellow-400 animate-ping delay-200 text-xl">🌟</div>
          <div className="absolute bottom-4 right-12 text-yellow-500 animate-ping delay-300 text-lg">💫</div>
          <div className="absolute top-12 left-1/2 text-yellow-400 animate-ping delay-400 text-sm">✨</div>
          <div className="absolute bottom-12 right-1/3 text-yellow-500 animate-ping delay-500 text-sm">⭐</div>
          <div className="absolute top-1/2 left-4 text-yellow-400 animate-ping delay-600 text-sm">🌟</div>
          <div className="absolute top-1/2 right-4 text-yellow-500 animate-ping delay-700 text-sm">💫</div>
        </>
      )}

      {/* Book glow effect */}
      <div className={`absolute inset-0 rounded-2xl transition-opacity duration-500 ${
        isOpen ? 'opacity-100' : 'opacity-0'
      } bg-gradient-to-r from-yellow-200/20 via-yellow-300/20 to-yellow-400/20 blur-xl -z-10`}></div>
    </div>
  );
}
