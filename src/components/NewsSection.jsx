import React, { useState, useMemo } from 'react';
import { useDashboard } from '../context/DashboardContext';
import { RefreshCw, Search, ExternalLink, Calendar, User, BookOpen } from 'lucide-react';
import { format } from 'date-fns';

const NewsSection = () => {
  const { news, newsLoading, newsError, fetchNews } = useDashboard();
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('date'); // 'date' or 'source'

  const filteredAndSortedNews = useMemo(() => {
    let result = [...news];
    
    if (searchTerm) {
      const lowerSearch = searchTerm.toLowerCase();
      result = result.filter(item => 
        item.title.toLowerCase().includes(lowerSearch) || 
        (item.description && item.description.toLowerCase().includes(lowerSearch)) ||
        item.source.toLowerCase().includes(lowerSearch)
      );
    }
    
    result.sort((a, b) => {
      if (sortBy === 'date') {
        return new Date(b.date) - new Date(a.date);
      } else if (sortBy === 'source') {
        return a.source.localeCompare(b.source);
      }
      return 0;
    });
    
    return result;
  }, [news, searchTerm, sortBy]);

  return (
    <div className="bg-card text-card-foreground rounded-xl shadow-lg border border-border overflow-hidden flex flex-col h-full">
      <div className="p-4 border-b border-border flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-muted/30">
        <div className="flex items-center gap-2">
          <BookOpen className="text-primary" />
          <h2 className="text-xl font-bold">Latest Space & Tech News</h2>
        </div>
        
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <div className="relative w-full sm:w-48">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
            <input 
              type="text" 
              placeholder="Search news..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 bg-background border border-border rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>
          
          <select 
            value={sortBy} 
            onChange={(e) => setSortBy(e.target.value)}
            className="py-1.5 px-3 bg-background border border-border rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-primary"
          >
            <option value="date">Latest First</option>
            <option value="source">By Source</option>
          </select>
          
          <button 
            onClick={() => fetchNews(true)}
            disabled={newsLoading}
            className="p-1.5 bg-primary/10 hover:bg-primary/20 text-primary rounded-md transition-colors disabled:opacity-50"
            title="Force Refresh News"
          >
            <RefreshCw size={18} className={newsLoading ? "animate-spin" : ""} />
          </button>
        </div>
      </div>
      
      <div className="p-4 overflow-y-auto flex-1 max-h-[600px]">
        {newsLoading && news.length === 0 && (
          <div className="flex justify-center items-center h-40">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        )}
        
        {newsError && (
          <div className="bg-destructive/10 text-destructive p-4 rounded-lg flex justify-between items-center">
            <p>{newsError}</p>
            <button onClick={() => fetchNews(true)} className="px-3 py-1 bg-destructive text-destructive-foreground rounded-md text-sm">Retry</button>
          </div>
        )}
        
        {!newsLoading && !newsError && filteredAndSortedNews.length === 0 && (
          <div className="text-center py-10 text-muted-foreground">
            No articles found matching your criteria.
          </div>
        )}
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 gap-4">
          {filteredAndSortedNews.slice(0, 5).map((article, index) => (
            <div key={index} className="flex flex-col sm:flex-row gap-4 p-3 rounded-lg border border-border hover:bg-muted/10 transition-colors group">
              <div className="sm:w-48 h-32 flex-shrink-0 rounded-md overflow-hidden bg-muted">
                <img 
                  src={article.image} 
                  alt={article.title} 
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  onError={(e) => { e.target.src = 'https://via.placeholder.com/400x200?text=No+Image' }}
                />
              </div>
              <div className="flex-1 flex flex-col">
                <div className="flex justify-between items-start gap-2 mb-1">
                  <span className="text-xs font-semibold px-2 py-0.5 bg-primary/10 text-primary rounded-full">
                    {article.category || article.source}
                  </span>
                  <span className="text-xs text-muted-foreground flex items-center gap-1">
                    <Calendar size={12} />
                    {article.date ? format(new Date(article.date), 'MMM d, yyyy') : 'Unknown'}
                  </span>
                </div>
                
                <h3 className="font-bold text-base leading-tight mb-2 group-hover:text-primary transition-colors line-clamp-2">
                  {article.title}
                </h3>
                
                <p className="text-sm text-muted-foreground line-clamp-2 mb-3 flex-1">
                  {article.description || "No description available for this article. Click read more to view the full story."}
                </p>
                
                <div className="flex items-center justify-between mt-auto pt-2 border-t border-border/50">
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <User size={12} />
                    <span className="truncate max-w-[120px]">{article.author || article.source}</span>
                  </div>
                  <a 
                    href={article.url} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 text-xs font-semibold text-primary hover:text-primary/80 transition-colors"
                  >
                    Read More <ExternalLink size={12} />
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>
        
        {filteredAndSortedNews.length > 5 && (
           <div className="mt-4 text-center">
             <p className="text-sm text-muted-foreground">Showing 5 of {filteredAndSortedNews.length} articles</p>
           </div>
        )}
      </div>
    </div>
  );
};

export default NewsSection;
