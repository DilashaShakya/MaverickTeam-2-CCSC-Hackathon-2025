"use client";

import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";

export default function MotivationalBook({ studentName }: { studentName?: string }) {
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
          <Card className="w-full h-full bg-gradient-to-br from-black via-gray-900 to-black border border-gray-700 shadow-2xl hover:shadow-3xl transition-all duration-300">
            <CardContent className="p-6 h-full flex flex-col justify-center items-center text-center relative overflow-hidden">
              {/* Minimal decorative elements */}
              <div className="absolute top-3 right-3 text-yellow-400 text-sm">✦</div>
              <div className="absolute bottom-3 left-3 text-yellow-300 text-sm">✦</div>
              
              {/* Main book icon - yellow SVG */}
              <div className="mb-4 hover:scale-105 transition-transform duration-200">
                <svg className="w-16 h-16 text-yellow-400" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zM9 17H7v-7h2v7zm4 0h-2V7h2v10zm4 0h-2v-4h2v4z"/>
                  <path d="M4 6h16v2H4zm0 4h16v2H4zm0 4h16v2H4z" fill="currentColor" opacity="0.3"/>
                </svg>
              </div>
              
              {/* Title with elegant typography */}
              <h3 className="text-xl font-semibold text-yellow-400 mb-1 tracking-wide">
                Words of Motivation
              </h3>
              
              
              {/* Subtitle */}
              <p className="text-yellow-300/80 text-xs mb-4 font-light">
                {isLoading ? "Loading inspiration..." : "Click to discover motivation"}
              </p>
              
              {/* Simple accent line */}
              <div className="w-16 h-0.5 bg-yellow-400 mb-2"></div>
              
              {/* Book spine - more refined */}
              <div className="absolute left-0 top-0 w-2 h-full bg-gradient-to-b from-yellow-400 to-yellow-500 rounded-l-md"></div>
              <div className="absolute left-0.5 top-6 w-1 h-12 bg-yellow-300/60 rounded-full"></div>
              <div className="absolute left-0.5 top-20 w-1 h-8 bg-yellow-300/60 rounded-full"></div>
            </CardContent>
          </Card>
        </div>

        {/* Book Pages (Back) */}
        <div className={`absolute inset-0 w-full h-full transition-opacity duration-300 ${
          isOpen ? 'opacity-100' : 'opacity-0'
        }`} style={{ transform: 'rotateY(180deg)' }}>
          <Card className="w-full h-full bg-gradient-to-br from-gray-50 via-white to-gray-100 border border-gray-200 shadow-2xl">
            <CardContent className="p-6 h-full flex flex-col justify-center items-center text-center relative overflow-hidden">
              {/* Minimal decorative elements */}
              <div className="absolute top-3 right-3 text-yellow-400 text-sm">✦</div>
              <div className="absolute bottom-3 left-3 text-yellow-300 text-sm">✦</div>
              
              {/* Wisdom icon - no animation */}
              <div className="text-3xl mb-4">📖</div>
              
              {/* Quote container with elegant styling */}
              <div className="bg-white/90 backdrop-blur-sm rounded-xl p-6 shadow-lg mb-4 max-w-xs min-h-[120px] flex items-center justify-center relative border border-yellow-200">
                {/* Minimal corner accents */}
                <div className="absolute top-2 left-2 w-1 h-1 bg-yellow-400 rounded-full"></div>
                <div className="absolute top-2 right-2 w-1 h-1 bg-yellow-400 rounded-full"></div>
                <div className="absolute bottom-2 left-2 w-1 h-1 bg-yellow-400 rounded-full"></div>
                <div className="absolute bottom-2 right-2 w-1 h-1 bg-yellow-400 rounded-full"></div>
                
                {isLoading ? (
                  <div className="flex flex-col items-center gap-3 text-yellow-600">
                    <div className="animate-spin w-5 h-5 border-2 border-yellow-500 border-t-transparent rounded-full"></div>
                    <span className="text-xs font-medium">Loading wisdom...</span>
                  </div>
                ) : (
                  <p className="text-gray-700 text-sm font-normal leading-relaxed text-center">
                    {selectedQuote}
                  </p>
                )}
              </div>
              
              {/* Close hint - more subtle */}
              <div className="text-yellow-600/70 text-xs font-light">
                Click to close
              </div>
              
              {/* Book spine - refined */}
              <div className="absolute left-0 top-0 w-2 h-full bg-gradient-to-b from-yellow-400 to-yellow-500 rounded-l-md"></div>
              <div className="absolute left-0.5 top-6 w-1 h-12 bg-yellow-300/60 rounded-full"></div>
              <div className="absolute left-0.5 top-20 w-1 h-8 bg-yellow-300/60 rounded-full"></div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Minimal floating elements when open */}
      {isOpen && (
        <>
          <div className="absolute top-6 left-6 text-yellow-400/60 text-sm">✦</div>
          <div className="absolute bottom-6 right-6 text-yellow-300/60 text-sm">✦</div>
        </>
      )}

      {/* Subtle book glow effect */}
      <div className={`absolute inset-0 rounded-2xl transition-opacity duration-500 ${
        isOpen ? 'opacity-100' : 'opacity-0'
      } bg-gradient-to-r from-yellow-200/5 via-yellow-300/5 to-yellow-400/5 blur-2xl -z-10`}></div>
    </div>
  );
}
