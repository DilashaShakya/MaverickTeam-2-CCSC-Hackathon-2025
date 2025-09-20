import { NextResponse } from "next/server";

export const dynamic = "force-dynamic"; // no caching during dev

// Different quote APIs focused on study, success, and motivation
const QUOTE_APIS = [
  {
    name: "QuoteGarden - Random",
    url: "https://quotegarden.herokuapp.com/api/v3/quotes/random",
    extract: (data: any) => data.data?.quoteText
  },
  {
    name: "ZenQuotes - Random",
    url: "https://zenquotes.io/api/random",
    extract: (data: any) => data[0]?.q
  },
  {
    name: "Quotes.rest - Success",
    url: "https://quotes.rest/qod?category=success",
    extract: (data: any) => data.contents?.quotes?.[0]?.quote
  },
  {
    name: "Quotes.rest - Motivational",
    url: "https://quotes.rest/qod?category=motivational",
    extract: (data: any) => data.contents?.quotes?.[0]?.quote
  },
  {
    name: "Quotes.rest - Inspirational",
    url: "https://quotes.rest/qod?category=inspirational",
    extract: (data: any) => data.contents?.quotes?.[0]?.quote
  },
  {
    name: "QuoteGarden - Motivational",
    url: "https://quotegarden.herokuapp.com/api/v3/quotes?page=1&limit=1",
    extract: (data: any) => data.data?.quotes?.[0]?.quoteText
  },
  {
    name: "ZenQuotes - Today",
    url: "https://zenquotes.io/api/today",
    extract: (data: any) => data[0]?.q
  },
  {
    name: "Quotes.rest - Wisdom",
    url: "https://quotes.rest/qod?category=wisdom",
    extract: (data: any) => data.contents?.quotes?.[0]?.quote
  },
  {
    name: "QuoteGarden - Success",
    url: "https://quotegarden.herokuapp.com/api/v3/quotes?page=2&limit=1",
    extract: (data: any) => data.data?.quotes?.[0]?.quoteText
  },
  {
    name: "QuoteGarden - Achievement",
    url: "https://quotegarden.herokuapp.com/api/v3/quotes?page=3&limit=1",
    extract: (data: any) => data.data?.quotes?.[0]?.quoteText
  },
  {
    name: "ZenQuotes - Random 2",
    url: "https://zenquotes.io/api/random",
    extract: (data: any) => data[0]?.q
  }
];

// Words to filter out (love-related and inappropriate content)
const FILTER_WORDS = [
  'love', 'heart', 'romance', 'relationship', 'marriage', 'dating', 'kiss', 'hug',
  'boyfriend', 'girlfriend', 'husband', 'wife', 'soulmate', 'crush', 'affair',
  'passion', 'desire', 'intimate', 'romantic', 'wedding', 'divorce', 'breakup'
];

// Function to check if quote is appropriate for study/success context
const isAppropriateQuote = (quote: string): boolean => {
  const lowerQuote = quote.toLowerCase();
  return !FILTER_WORDS.some(word => lowerQuote.includes(word));
};

export async function GET() {
  // Try each API source until one works, with retries for inappropriate quotes
  for (const api of QUOTE_APIS) {
    // Try up to 3 times per API to get an appropriate quote
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        console.log(`Trying ${api.name} (attempt ${attempt})...`);
        
        // Add timestamp to prevent caching
        const timestamp = Date.now();
        const urlWithTimestamp = api.url.includes('?') 
          ? `${api.url}&_t=${timestamp}` 
          : `${api.url}?_t=${timestamp}`;
          
        const res = await fetch(urlWithTimestamp, { 
          cache: "no-store",
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
          }
        });

        if (!res.ok) {
          console.log(`${api.name} failed with status: ${res.status}`);
          break; // Move to next API
        }

        const data = await res.json();
        const quote = api.extract(data);
        
        if (quote && typeof quote === 'string' && quote.trim().length > 0) {
          // Filter out love quotes and inappropriate content
          if (isAppropriateQuote(quote)) {
            console.log(`Success with ${api.name}: ${quote.substring(0, 50)}...`);
            return NextResponse.json({ 
              ok: true, 
              quote: quote.trim(),
              source: api.name 
            });
          } else {
            console.log(`${api.name} attempt ${attempt} returned inappropriate quote, retrying...`);
            if (attempt === 3) {
              console.log(`${api.name} exhausted retries, trying next API...`);
            }
            continue; // Try again with same API
          }
        } else {
          console.log(`${api.name} returned invalid data:`, data);
          break; // Move to next API
        }
      } catch (err: any) {
        console.log(`${api.name} error:`, err.message);
        break; // Move to next API
      }
    }
  }

  // If all APIs fail, return a curated study/success quote
  const fallbackQuotes = [
    "Success is the sum of small efforts repeated day in and day out.",
    "The future belongs to those who believe in the beauty of their dreams.",
    "Education is the passport to the future, for tomorrow belongs to those who prepare for it today.",
    "The only way to do great work is to love what you do.",
    "Don't watch the clock; do what it does. Keep going.",
    "The expert in anything was once a beginner.",
    "Learning never exhausts the mind.",
    "Success is not final, failure is not fatal: it is the courage to continue that counts.",
    "The capacity to learn is a gift; the ability to learn is a skill; the willingness to learn is a choice.",
    "Knowledge is power, but enthusiasm pulls the switch."
  ];
  
  const randomFallback = fallbackQuotes[Math.floor(Math.random() * fallbackQuotes.length)];
  
  return NextResponse.json({ 
    ok: true, 
    quote: randomFallback,
    source: "Fallback - Curated Study Quotes" 
  });
}

