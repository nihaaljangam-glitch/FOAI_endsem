import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import axios from 'axios';

const DashboardContext = createContext();

// Haversine formula to calculate distance between two coordinates in km
const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

export const DashboardProvider = ({ children }) => {
  const [issData, setIssData] = useState({
    position: { lat: 0, lng: 0 },
    speed: 0,
    path: [], // array of { lat, lng, time }
    speedHistory: [], // array of { speed, time }
  });
  
  const [astronauts, setAstronauts] = useState({ total: 0, list: [] });
  const [news, setNews] = useState([]);
  const [newsLoading, setNewsLoading] = useState(false);
  const [newsError, setNewsError] = useState(null);

  // Fetch ISS Location
  const fetchISSLocation = useCallback(async () => {
    try {
      const response = await axios.get('/api/iss-now');
      const { latitude, longitude } = response.data.iss_position;
      const timestamp = response.data.timestamp;
      
      const lat = parseFloat(latitude);
      const lng = parseFloat(longitude);
      
      setIssData((prev) => {
        let newSpeed = 0;
        const now = Date.now();
        
        if (prev.path.length > 0) {
          const lastPoint = prev.path[prev.path.length - 1];
          const distance = calculateDistance(lastPoint.lat, lastPoint.lng, lat, lng);
          const timeDiffHours = (now - lastPoint.time) / (1000 * 60 * 60);
          
          if (timeDiffHours > 0) {
            newSpeed = distance / timeDiffHours;
          }
        }
        
        const newPath = [...prev.path, { lat, lng, time: now }].slice(-15);
        const newSpeedHistory = newSpeed > 0 
            ? [...prev.speedHistory, { speed: newSpeed, time: new Date().toLocaleTimeString() }].slice(-30)
            : prev.speedHistory;
            
        return {
          position: { lat, lng },
          speed: newSpeed,
          path: newPath,
          speedHistory: newSpeedHistory,
        };
      });
    } catch (error) {
      console.error("Error fetching ISS location", error);
    }
  }, []);

  // Fetch Astronauts
  const fetchAstronauts = async () => {
    try {
      const response = await axios.get('/api/astros');
      setAstronauts({
        total: response.data.number,
        list: response.data.people.filter(p => p.craft === 'ISS')
      });
    } catch (error) {
      console.error("Error fetching astronauts", error);
    }
  };

  // Fetch News
  const fetchNews = useCallback(async (force = false) => {
    try {
      setNewsLoading(true);
      setNewsError(null);
      
      const cached = localStorage.getItem('newsData');
      const cacheTime = localStorage.getItem('newsTime');
      
      if (!force && cached && cacheTime) {
        const diffMinutes = (Date.now() - parseInt(cacheTime)) / (1000 * 60);
        if (diffMinutes < 15) {
          setNews(JSON.parse(cached));
          setNewsLoading(false);
          return;
        }
      }
      
      // Fallback API if keys not set
      let apiKey = import.meta.env.VITE_NEWS_API_KEY;
      if (!apiKey) {
        // Mock data or public free API if no key
        // We will try fetching from spaceflightnewsapi (no key required)
        const response = await axios.get('https://api.spaceflightnewsapi.net/v4/articles/?limit=10');
        const articles = response.data.results.map(article => ({
            title: article.title,
            source: article.news_site,
            author: "Unknown",
            date: article.published_at,
            image: article.image_url,
            description: article.summary,
            url: article.url,
            category: "Space"
        }));
        
        setNews(articles);
        localStorage.setItem('newsData', JSON.stringify(articles));
        localStorage.setItem('newsTime', Date.now().toString());
        setNewsLoading(false);
        return;
      }
      
      // If key exists, use NewsAPI
      const response = await axios.get(`https://newsapi.org/v2/top-headlines?category=technology&apiKey=${apiKey}`);
      const articles = response.data.articles.slice(0, 10).map(article => ({
        title: article.title,
        source: article.source.name,
        author: article.author || "Unknown",
        date: article.publishedAt,
        image: article.urlToImage || "https://via.placeholder.com/400x200?text=No+Image",
        description: article.description,
        url: article.url,
        category: "Technology"
      }));
      
      setNews(articles);
      localStorage.setItem('newsData', JSON.stringify(articles));
      localStorage.setItem('newsTime', Date.now().toString());
    } catch (error) {
      console.error("Error fetching news", error);
      setNewsError("Failed to fetch news.");
    } finally {
      setNewsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchISSLocation();
    fetchAstronauts();
    fetchNews();
    
    const interval = setInterval(() => {
      fetchISSLocation();
    }, 15000);
    
    return () => clearInterval(interval);
  }, [fetchISSLocation, fetchNews]);

  return (
    <DashboardContext.Provider value={{
      issData,
      astronauts,
      news,
      newsLoading,
      newsError,
      fetchNews,
      fetchISSLocation
    }}>
      {children}
    </DashboardContext.Provider>
  );
};

export const useDashboard = () => useContext(DashboardContext);
