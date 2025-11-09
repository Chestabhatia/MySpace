import React, { useState, useEffect } from "react";
import "./MotivationQuote.css";

function MotivationQuote() {
  const [quote, setQuote] = useState({ text: "", author: "" });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchQuote();
    // Fetch new quote every day
    const interval = setInterval(() => {
      const lastFetch = localStorage.getItem("lastQuoteFetch");
      const today = new Date().toDateString();
      if (lastFetch !== today) {
        fetchQuote();
      }
    }, 60000); // Check every minute

    return () => clearInterval(interval);
  }, []);

  const fetchQuote = async () => {
    try {
      setLoading(true);
      // Using zenquotes.io API
      const response = await fetch("https://zenquotes.io/api/today");
      const data = await response.json();
      
      if (data && data[0]) {
        setQuote({
          text: data[0].q,
          author: data[0].a
        });
        localStorage.setItem("lastQuoteFetch", new Date().toDateString());
        localStorage.setItem("cachedQuote", JSON.stringify({
          text: data[0].q,
          author: data[0].a,
          date: new Date().toDateString()
        }));
      }
    } catch (error) {
      console.error("Failed to fetch quote:", error);
      // Use cached quote if available
      const cached = localStorage.getItem("cachedQuote");
      if (cached) {
        const cachedData = JSON.parse(cached);
        if (cachedData.date === new Date().toDateString()) {
          setQuote({ text: cachedData.text, author: cachedData.author });
        } else {
          setQuote({
            text: "The only way to do great work is to love what you do.",
            author: "Steve Jobs"
          });
        }
      } else {
        setQuote({
          text: "The only way to do great work is to love what you do.",
          author: "Steve Jobs"
        });
      }
    } finally {
      setLoading(false);
    }
  };

  if (loading && !quote.text) {
    return (
      <div className="motivation-quote-container">
        <div className="quote-loading">Loading inspiration...</div>
      </div>
    );
  }

  return (
    <div className="motivation-quote-container">
      <div className="quote-icon">💫</div>
      <div className="quote-content">
        <p className="quote-text">"{quote.text}"</p>
        <p className="quote-author">— {quote.author}</p>
      </div>
      <button onClick={fetchQuote} className="btn-refresh-quote" title="New Quote">
        🔄
      </button>
    </div>
  );
}

export default MotivationQuote;

