import { useState, useEffect } from 'react';
import './index.css';

const categories = [
  { id: '', name: 'All Games' },
  { id: 'mmorpg', name: 'MMORPG' },
  { id: 'shooter', name: 'Shooter' },
  { id: 'strategy', name: 'Strategy' },
  { id: 'moba', name: 'MOBA' },
  { id: 'racing', name: 'Racing' },
  { id: 'sports', name: 'Sports' },
  { id: 'survival', name: 'Survival' },
  { id: 'action-rpg', name: 'Action RPG' },
  { id: 'battle-royale', name: 'Battle Royale' }
];

const platforms = [
  { id: 'all', name: 'All Platforms' },
  { id: 'pc', name: 'PC (Windows)' },
  { id: 'browser', name: 'Web Browser' }
];

const sorts = [
  { id: 'relevance', name: 'Relevance' },
  { id: 'popularity', name: 'Popularity' },
  { id: 'release-date', name: 'Release Date' },
  { id: 'alphabetical', name: 'Alphabetical' }
];

function App() {
  const [theme, setTheme] = useState('dark');
  const [games, setGames] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const [activeCategory, setActiveCategory] = useState('');
  const [activePlatform, setActivePlatform] = useState('all');
  const [activeSort, setActiveSort] = useState('relevance');
  
  const [wishlist, setWishlist] = useState([]);
  const [selectedGame, setSelectedGame] = useState(null);
  const [showWishlistOnly, setShowWishlistOnly] = useState(false);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    if (showWishlistOnly) return;
    
    const fetchGames = async () => {
      setLoading(true);
      setError(null);
      try {
        let url = 'https://www.freetogame.com/api/games';
        const params = new URLSearchParams();
        if (activeCategory) params.append('category', activeCategory);
        if (activePlatform !== 'all') params.append('platform', activePlatform);
        if (activeSort) params.append('sort-by', activeSort);
        
        if (params.toString()) {
            url += `?${params.toString()}`;
        }

        const response = await fetch(url);
        if (!response.ok) throw new Error('Failed to fetch games');
        const data = await response.json();
        
        if (data.status === 0) {
            setGames([]);
        } else {
            setGames(data);
        }
      } catch (err) {
        setError('Error fetching games. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchGames();
  }, [activeCategory, activePlatform, activeSort, showWishlistOnly]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  const toggleWishlist = (e, game) => {
    if(e) e.stopPropagation();
    setWishlist(prev => 
      prev.some(g => g.id === game.id) 
        ? prev.filter(g => g.id !== game.id) 
        : [...prev, game]
    );
  };

  const handleGameClick = async (game) => {
    setSelectedGame({ ...game, loadingDetails: true });
    try {
      const url = `https://www.freetogame.com/api/game?id=${game.id}`;
      const response = await fetch(url);
      if (response.ok) {
        const details = await response.json();
        setSelectedGame(details);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const displayedGames = showWishlistOnly ? wishlist : games;

  return (
    <div className="container">
      <header className="glass">
        <div className="logo" onClick={() => setShowWishlistOnly(false)} style={{cursor: 'pointer'}}>
          <i className="fa-solid fa-gamepad"></i>
          NexusPlay
        </div>
        <div className="header-actions">
          <button 
            className={`icon-btn ${showWishlistOnly ? 'active-icon' : ''}`} 
            onClick={() => setShowWishlistOnly(!showWishlistOnly)}
            title="Toggle Wishlist View"
          >
            <i className={`fa-heart ${showWishlistOnly ? 'fa-solid' : 'fa-regular'}`}></i>
            {wishlist.length > 0 && <span className="badge">{wishlist.length}</span>}
          </button>
          <button className="icon-btn" onClick={toggleTheme} title="Toggle Theme">
            {theme === 'light' ? <i className="fa-solid fa-moon"></i> : <i className="fa-solid fa-sun"></i>}
          </button>
        </div>
      </header>

      <main>
        {!showWishlistOnly && (
          <section className="hero">
            <h1>Free-To-Play <span className="text-gradient">Gaming</span></h1>
            <p>Discover the best free games available right now. Filter by category, platform, and find your next adventure without spending a dime.</p>
          </section>
        )}

        {showWishlistOnly && (
          <section className="hero compact-hero">
            <h1>Your <span className="text-gradient">Wishlist</span></h1>
            <p>Epic adventures waiting for you to play.</p>
          </section>
        )}

        {!showWishlistOnly && (
          <div className="filters-container glass">
            <div className="search-row">
                <div className="filter-select">
                    <i className="fa-solid fa-desktop"></i>
                    <select value={activePlatform} onChange={(e) => setActivePlatform(e.target.value)}>
                        {platforms.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                    </select>
                </div>
                <div className="filter-select">
                    <i className="fa-solid fa-sort"></i>
                    <select value={activeSort} onChange={(e) => setActiveSort(e.target.value)}>
                        {sorts.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                    </select>
                </div>
            </div>
            <div className="category-chips">
                {categories.map(c => (
                    <button
                        key={c.id}
                        className={`chip ${activeCategory === c.id ? 'active' : ''}`}
                        onClick={() => setActiveCategory(c.id)}
                    >
                        {c.name}
                    </button>
                ))}
            </div>
          </div>
        )}

        {loading && !showWishlistOnly ? (
          <div className="loading-state">
            <div className="spinner"></div>
            <p>Loading epic games...</p>
          </div>
        ) : error && !showWishlistOnly ? (
          <div className="error-state">
            <i className="fa-solid fa-triangle-exclamation"></i>
            <h2>Oops!</h2>
            <p>{error}</p>
            <button className="btn-primary" onClick={() => { setActiveCategory(''); setActivePlatform('all'); setActiveSort('relevance'); }}>Reset Filters</button>
          </div>
        ) : displayedGames.length > 0 ? (
          <div className="game-grid">
            {displayedGames.map(game => (
              <div key={game.id} className="game-card glass" onClick={() => handleGameClick(game)}>
                <div className="card-image-wrapper">
                  <img src={game.thumbnail} alt={game.title} className="card-image" loading="lazy" />
                  <button 
                    className={`wishlist-btn ${wishlist.some(g => g.id === game.id) ? 'active' : ''}`}
                    onClick={(e) => toggleWishlist(e, game)}
                  >
                    <i className={`fa-heart ${wishlist.some(g => g.id === game.id) ? 'fa-solid' : 'fa-regular'}`}></i>
                  </button>
                  <div className="platform-tag">
                    {game.platform.includes('PC') || game.platform.includes('Windows') ? <i className="fa-brands fa-windows"></i> : <i className="fa-solid fa-globe"></i>}
                  </div>
                </div>
                <div className="card-content">
                  <span className="genre-tag">{game.genre}</span>
                  <h3 className="card-title">{game.title}</h3>
                  <div className="card-footer">
                    <div className="publisher">
                      {game.publisher}
                    </div>
                    <div className="price badge-free">FREE</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <i className="fa-regular fa-folder-open"></i>
            <h2>No games found</h2>
            <p>Try adjusting your filters or adding games to your wishlist.</p>
          </div>
        )}
      </main>

      {/* Game Details Modal */}
      <div className={`modal-overlay ${selectedGame ? 'open' : ''}`} onClick={() => setSelectedGame(null)}>
        <div className="modal-content glass" onClick={e => e.stopPropagation()}>
          {selectedGame && (
            <>
              <button className="close-btn" onClick={() => setSelectedGame(null)}>
                <i className="fa-solid fa-xmark"></i>
              </button>
              
              <div className="modal-header-img">
                 <img src={selectedGame.screenshots?.[0]?.image || selectedGame.thumbnail} alt={selectedGame.title} className="modal-image" />
              </div>
              
              <div className="modal-details">
                {selectedGame.loadingDetails ? (
                   <div className="loading-state mini">
                       <div className="spinner"></div>
                   </div>
                ) : (
                  <>
                    <div className="modal-top">
                        <span className="modal-genre">{selectedGame.genre}</span>
                        <div className="platform-badges">
                            <span className="badge-platform">{selectedGame.platform}</span>
                        </div>
                    </div>
                    <h2 className="modal-title">{selectedGame.title}</h2>
                    
                    <div className="game-metadata">
                        <div className="meta-item">
                            <i className="fa-solid fa-building"></i>
                            <span>{selectedGame.developer}</span>
                        </div>
                        <div className="meta-item">
                            <i className="fa-solid fa-calendar-days"></i>
                            <span>{selectedGame.release_date}</span>
                        </div>
                    </div>

                    <div className="modal-desc-scroll">
                        <p className="modal-desc">{selectedGame.description || selectedGame.short_description}</p>
                        
                        {selectedGame.minimum_system_requirements && (
                            <div className="sys-reqs">
                                <h3>System Requirements</h3>
                                <ul>
                                    <li><strong>OS:</strong> {selectedGame.minimum_system_requirements.os}</li>
                                    <li><strong>CPU:</strong> {selectedGame.minimum_system_requirements.processor}</li>
                                    <li><strong>RAM:</strong> {selectedGame.minimum_system_requirements.memory}</li>
                                    <li><strong>GPU:</strong> {selectedGame.minimum_system_requirements.graphics}</li>
                                    <li><strong>Storage:</strong> {selectedGame.minimum_system_requirements.storage}</li>
                                </ul>
                            </div>
                        )}
                    </div>

                    <div className="modal-actions">
                      <a href={selectedGame.game_url} target="_blank" rel="noopener noreferrer" className="btn-primary">
                        <i className="fa-solid fa-gamepad"></i>
                        Play Now (Free)
                      </a>
                      <button 
                        className={`btn-icon ${wishlist.some(g => g.id === selectedGame.id) ? 'active' : ''}`}
                        onClick={() => toggleWishlist(null, selectedGame)}
                      >
                        <i className={`fa-heart ${wishlist.some(g => g.id === selectedGame.id) ? 'fa-solid' : 'fa-regular'}`}></i>
                      </button>
                    </div>
                  </>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
