import React, { useState, useEffect, Component } from 'react';
import './App.css';

const API_KEY = '9abb5aac-9d82-4d7c-802e-5f0eed8a17aa';

const Sidebar = ({ activeTab, setActiveTab, favoritesCount, onSettingsClick, isCollapsed, setIsCollapsed }) => {
  const menuItems = [
    { id: 'popular', label: 'Главная', icon: '⌂' },
    { id: 'movies', label: 'Фильмы', icon: '🎬' },
    { id: 'serials', label: 'Сериалы', icon: '📺' },
  ];

  return (
    <div className={`sidebar ${isCollapsed ? 'collapsed' : ''}`}>
      <div className="sidebar-header-block">
        <button 
          className="sidebar-toggle-burger" 
          onClick={() => setIsCollapsed(!isCollapsed)}
        >
          <div className="burger-line"></div>
          <div className="burger-line"></div>
          <div className="burger-line"></div>
        </button>
      </div>

      <div className="sidebar-divider"></div>

      <div className="menu-group">
        {!isCollapsed && <p className="menu-group-title">МЕДИА</p>}
        <ul className="sidebar-menu">
          {menuItems.map(item => (
            <li 
              key={item.id} 
              className={`sidebar-item ${activeTab === item.id ? 'active' : ''}`}
              onClick={() => setActiveTab(item.id)}
            >
              <span className="sidebar-icon-mono">{item.icon}</span>
              <span className="item-label">{item.label}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="menu-group" style={{ marginTop: '20px' }}>
        {!isCollapsed && <p className="menu-group-title">МОЯ КОЛЛЕКЦИЯ</p>}
        <ul className="sidebar-menu">
          <li 
            className={`sidebar-item ${activeTab === 'favorites' ? 'active' : ''}`}
            onClick={() => setActiveTab('favorites')}
          >
            <span className="sidebar-icon-mono">♥</span>
            <span className="item-label">Буду смотреть</span>
            {favoritesCount > 0 && <span className="sidebar-item-badge">{favoritesCount}</span>}
          </li>
        </ul>
      </div>

      <div className="sidebar-footer">
        <div className="sidebar-divider"></div>
        <div className="sidebar-footer-item" onClick={onSettingsClick}>
          <span className="sidebar-icon-mono">⚙</span>
          <span className="footer-label">Настройки</span>
        </div>
      </div>
    </div>
  );
};

const MovieCarousel = ({ featuredMovies, onMovieSelect }) => {
  const [currentIdx, setCurrentIdx] = useState(0);

  useEffect(() => {
    if (featuredMovies.length === 0) return;
    const interval = setInterval(() => {
      setCurrentIdx((prev) => (prev + 1) % featuredMovies.length);
    }, 7000);
    return () => clearInterval(interval);
  }, [featuredMovies]);

  if (featuredMovies.length === 0) return null;

  const movie = featuredMovies[currentIdx];
  const title = movie.nameRu || movie.nameEn || movie.nameOriginal || 'Премьера';
  const rating = movie.ratingKinopoisk || movie.rating || '7.8';
  const backgroundPoster = movie.posterUrl || movie.posterUrlPreview;

  return (
    <div className="carousel-container">
      <div className="carousel-slide active">
        <div className="carousel-image-wrapper" style={{ backgroundImage: `url(${backgroundPoster})` }} />
        <div className="carousel-info">
          <span className="carousel-tag">ТРЕНД НЕДЕЛИ</span>
          <h2 className="carousel-movie-title-fix">{title}</h2>
          <p className="carousel-description">
            Ознакомьтесь с деталями захватывающего сюжета, годом производства и основным описанием релиза эксклюзивно на Cineverse. Качество 4K Ultra HD.
          </p>
          <div className="carousel-meta-row">
            <span className="carousel-rating-pill">Рейтинг: {rating}</span>
            <span>{movie.year || '2026'} г.</span>
          </div>
          <button className="watch-btn" onClick={() => onMovieSelect(movie)}>
            Подробнее
          </button>
        </div>
      </div>
    </div>
  );
};

class MovieCard extends Component {
  render() {
    const { item, index, onMovieSelect, isFavorite, onToggleFavorite, onHover } = this.props;
    const title = item.nameRu || item.nameEn || item.nameOriginal || 'Без названия';
    const year = item.year || '2026';
    const rating = item.ratingKinopoisk || item.rating || '—';
    const posterUrl = item.posterUrlPreview || item.posterUrl;

    return (
      <div 
        className="movie-card" 
        style={{ animationDelay: `${(index % 20) * 0.02}s` }}
        onMouseEnter={() => onHover(posterUrl)}
        onMouseLeave={() => onHover(null)}
      >
        <div className="poster-wrapper" onClick={() => onMovieSelect(item)}>
          <img src={posterUrl} alt={title} className="movie-poster" loading="lazy" />
          <button 
            className={`favorite-heart-btn ${isFavorite ? 'is-active-heart' : ''}`} 
            onClick={(e) => { e.stopPropagation(); onToggleFavorite(item); }}
          >
            {isFavorite ? '❤️' : '🤍'}
          </button>
          <div className="poster-hover-overlay"><span className="hover-detail-btn">Подробнее</span></div>
        </div>
        <div className="movie-info">
          <h3 className="movie-title" onClick={() => onMovieSelect(item)}>{title}</h3>
          <div className="movie-meta">
            <span>{year} г.</span>
            <span className="rating-badge">⭐ {rating}</span>
          </div>
        </div>
      </div>
    );
  }
}

const SkeletonGrid = () => {
  return (
    <div className="results-grid">
      {[...Array(10)].map((_, idx) => (
        <div key={idx} className="skeleton-card">
          <div className="skeleton-poster shimmer"></div>
          <div className="skeleton-line title shimmer"></div>
          <div className="skeleton-line row shimmer"></div>
        </div>
      ))}
    </div>
  );
};

function App() {
  const [activeTab, setActiveTab] = useState('popular');
  const [searchQuery, setSearchQuery] = useState('');
  const [movies, setMovies] = useState([]);
  const [suggestedMovies, setSuggestedMovies] = useState([]);
  const [featuredMovies, setFeaturedMovies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [page, setPage] = useState(1);
  const [sortBy, setSortBy] = useState('default');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [trailerAlert, setTrailerAlert] = useState(false);
  const [hoveredPoster, setHoveredPoster] = useState(null);

  const [favorites, setFavorites] = useState(() => {
    const saved = localStorage.getItem('cineverse_premium_favs');
    return saved ? JSON.parse(saved) : [];
  });

  const [activeModal, setActiveModal] = useState(null);
  const [selectedMovie, setSelectedMovie] = useState(null);

  useEffect(() => {
    localStorage.setItem('cineverse_premium_favs', JSON.stringify(favorites));
    if (activeTab === 'favorites') setMovies(favorites);
  }, [favorites, activeTab]);

  const getCollectionUrl = (tab, pageNum) => {
    let type = 'TOP_POPULAR_MOVIES';
    if (tab === 'movies') type = 'TOP_250_MOVIES';
    if (tab === 'serials') type = 'POPULAR_SERIES';
    return `https://kinopoiskapiunofficial.tech/api/v2.2/films/collections?type=${type}&page=${pageNum}`;
  };

  useEffect(() => {
    if (!searchQuery.trim()) {
      setSuggestedMovies([]);
      setShowDropdown(false);
      return;
    }

    const delayDebounce = setTimeout(() => {
      fetch(`https://kinopoiskapiunofficial.tech/api/v2.1/films/search-by-keyword?keyword=${encodeURIComponent(searchQuery)}&page=1`, {
        method: 'GET',
        headers: { 'X-API-KEY': API_KEY, 'Content-Type': 'application/json' },
      })
        .then(res => res.json())
        .then(data => {
          setSuggestedMovies(data.films || []);
          setShowDropdown(true);
        })
        .catch(() => setSuggestedMovies([]));
    }, 500);

    return () => clearTimeout(delayDebounce);
  }, [searchQuery]);

  const executeMainSearch = () => {
    if (!searchQuery.trim()) return;
    setShowDropdown(false);
    setLoading(true);
    setIsSearching(true);
    setSortBy('default');
    setPage(1);

    fetch(`https://kinopoiskapiunofficial.tech/api/v2.1/films/search-by-keyword?keyword=${encodeURIComponent(searchQuery)}&page=1`, {
      method: 'GET',
      headers: { 'X-API-KEY': API_KEY, 'Content-Type': 'application/json' },
    })
      .then(res => res.json())
      .then(data => {
        setMovies(data.films || []);
        setLoading(false);
      })
      .catch(() => {
        setMovies([]);
        setLoading(false);
      });
  };

  const fetchCurrentTabContent = (tab, pageNum) => {
    if (tab === 'favorites') {
      setMovies(favorites);
      return;
    }
    setLoading(true);
    fetch(getCollectionUrl(tab, pageNum), {
      method: 'GET',
      headers: { 'X-API-KEY': API_KEY, 'Content-Type': 'application/json' },
    })
      .then(res => res.json())
      .then(data => {
        const items = data.items || [];
        setMovies(items);
        if (tab === 'popular' && items.length > 0 && pageNum === 1) {
          setFeaturedMovies(items.slice(0, 5));
        }
        setLoading(false);
      })
      .catch(() => {
        setMovies([]);
        setLoading(false);
      });
  };

  useEffect(() => {
    setIsSearching(false);
    setSearchQuery('');
    setSortBy('default');
    setPage(1);
    fetchCurrentTabContent(activeTab, 1);
  }, [activeTab]);

  const loadNextPage = () => {
    if (loadingMore || activeTab === 'favorites') return;
    setLoadingMore(true);
    const nextPage = page + 1;

    const apiUrl = isSearching 
      ? `https://kinopoiskapiunofficial.tech/api/v2.1/films/search-by-keyword?keyword=${encodeURIComponent(searchQuery)}&page=${nextPage}`
      : getCollectionUrl(activeTab, nextPage);

    fetch(apiUrl, {
      method: 'GET',
      headers: { 'X-API-KEY': API_KEY, 'Content-Type': 'application/json' },
    })
      .then(res => res.json())
      .then(data => {
        const newItems = data.items || data.films || [];
        if (newItems.length > 0) {
          setMovies(prev => [...prev, ...newItems]);
          setPage(nextPage);
        }
        setLoadingMore(false);
      })
      .catch(() => setLoadingMore(false));
  };

  const toggleFavorite = (movie) => {
    const mId = movie.kinopoiskId || movie.filmId;
    const isFav = favorites.some(f => (f.kinopoiskId || f.filmId) === mId);
    if (isFav) {
      setFavorites(prev => prev.filter(f => (f.kinopoiskId || f.filmId) !== mId));
    } else {
      setFavorites(prev => [movie, ...prev]);
    }
  };

  const handleSortClick = (type) => {
    if (type === 'rating') {
      setSortBy(prev => prev === 'rating-desc' ? 'rating-asc' : 'rating-desc');
    } else if (type === 'year') {
      setSortBy(prev => prev === 'year-desc' ? 'year-asc' : 'year-desc');
    } else {
      setSortBy('default');
    }
  };

  const pickRandomMovie = () => {
    if (movies.length === 0) return;
    const randomIdx = Math.floor(Math.random() * movies.length);
    setSelectedMovie(movies[randomIdx]);
    setActiveModal('movie-details');
  };

  const getProcessedMovies = () => {
    let processed = [...movies];

    if (sortBy === 'rating-desc') {
      processed.sort((a, b) => parseFloat(b.ratingKinopoisk || b.rating || 0) - parseFloat(a.ratingKinopoisk || a.rating || 0));
    } else if (sortBy === 'rating-asc') {
      processed.sort((a, b) => parseFloat(a.ratingKinopoisk || a.rating || 0) - parseFloat(b.ratingKinopoisk || b.rating || 0));
    } else if (sortBy === 'year-desc') {
      processed.sort((a, b) => parseInt(b.year || 0, 10) - parseInt(a.year || 0, 10));
    } else if (sortBy === 'year-asc') {
      processed.sort((a, b) => parseInt(a.year || 0, 10) - parseInt(b.year || 0, 10));
    }
    return processed;
  };

  const triggerTrailerUnavailable = () => {
    setTrailerAlert(true);
    setTimeout(() => setTrailerAlert(false), 3000);
  };

  return (
    <div className="app-wrapper" onClick={() => setShowDropdown(false)}>
      
      {hoveredPoster && (
        <div className="dynamic-blur-bg-layer" style={{ backgroundImage: `url(${hoveredPoster})` }}></div>
      )}

      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        favoritesCount={favorites.length}
        onSettingsClick={() => setActiveModal('settings')}
        isCollapsed={isSidebarCollapsed}
        setIsCollapsed={setIsSidebarCollapsed}
      />

      <div className={`main-content ${isSidebarCollapsed ? 'sidebar-collapsed-padding' : ''}`}>
        <header className="main-header">
          <div className="header-content-container">
            <div className="header-left-side-cluster">
              <div className="search-container-fixed" onClick={(e) => e.stopPropagation()}>
                <input
                  type="text"
                  className="search-input"
                  placeholder="Найти фильм, сериал..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onFocus={() => searchQuery.trim() && setShowDropdown(true)}
                  onKeyDown={(e) => e.key === 'Enter' && executeMainSearch()}
                />
                <button className="search-action-btn" onClick={executeMainSearch}>
                  Найти
                </button>

                {showDropdown && suggestedMovies.length > 0 && (
                  <div className="search-dropdown-results">
                    {suggestedMovies.slice(0, 6).map((movie) => (
                      <div 
                        key={movie.filmId || movie.kinopoiskId} 
                        className="dropdown-item"
                        onClick={() => {
                          setSelectedMovie(movie);
                          setActiveModal('movie-details');
                          setShowDropdown(false);
                        }}
                      >
                        <img src={movie.posterUrlPreview || movie.posterUrl} alt="" className="dropdown-mini-poster" />
                        <div className="dropdown-item-info">
                          <span className="dropdown-item-title">{movie.nameRu || movie.nameOriginal}</span>
                          <span className="dropdown-item-meta">{movie.year} • ⭐ {movie.rating || '7.5'}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <button className="random-picker-pill-btn" onClick={pickRandomMovie} title="Выбрать случайный фильм">
                🎲 Сюрприз
              </button>
            </div>

            <div className="header-right-side-flush">
              <div className="header-icons-row">
                <div className="notification-bell-btn" onClick={() => setActiveModal('notifications')}>
                  <span className="bell-icon">🔔</span>
                  <span className="bell-dot-badge" />
                </div>
              </div>

              <div className="header-profile-zone" onClick={() => setActiveModal('profile')}>
                <span className="header-profile-name">Mystery</span>
                <div className="avatar-header">M</div>
              </div>
            </div>
          </div>

          <div className="header-right-logo">Cineverse</div>
        </header>

        <main>
          {!isSearching && activeTab === 'popular' && featuredMovies.length > 0 && (
            <MovieCarousel featuredMovies={featuredMovies} onMovieSelect={(m) => { setSelectedMovie(m); setActiveModal('movie-details'); }} />
          )}

          <div className="genres-filter-scroll-row">
            <button className="genre-pill-item is-active-genre">Все релизы</button>
          </div>

          <div className="section-header-toolbar">
            <h2 className="section-title">
              {activeTab === 'favorites' ? 'Буду смотреть' : isSearching ? `Результаты поиска по "${searchQuery}"` : 'Сейчас на экране'}
            </h2>
            
            {movies.length > 0 && (
              <div className="filter-toolbar">
                <span className="sort-label-text">Сортировка:</span>
                <button className={`toolbar-btn ${sortBy === 'default' ? 'active' : ''}`} onClick={() => handleSortClick('default')}>По умолчанию</button>
                <button className={`toolbar-btn ${sortBy.startsWith('rating') ? 'active' : ''}`} onClick={() => handleSortClick('rating')}>
                  По рейтингу {sortBy === 'rating-desc' ? '▼' : sortBy === 'rating-asc' ? '▲' : ''}
                </button>
                <button className={`toolbar-btn ${sortBy.startsWith('year') ? 'active' : ''}`} onClick={() => handleSortClick('year')}>
                  По годам {sortBy === 'year-desc' ? '▼' : sortBy === 'year-asc' ? '▲' : ''}
                </button>
              </div>
            )}
          </div>

          {loading ? (
            <SkeletonGrid />
          ) : (
            <>
              <div className="results-grid">
                {getProcessedMovies().map((movie, index) => (
                  <MovieCard 
                    key={movie.kinopoiskId || movie.filmId || index} 
                    item={movie} 
                    index={index}
                    onMovieSelect={(m) => { setSelectedMovie(m); setActiveModal('movie-details'); }}
                    isFavorite={favorites.some(f => (f.kinopoiskId || f.filmId) === (movie.kinopoiskId || movie.filmId))}
                    onToggleFavorite={toggleFavorite}
                    onHover={setHoveredPoster}
                  />
                ))}
              </div>

              {getProcessedMovies().length === 0 && (
                <div className="empty-results-placeholder-box">
                  <p>По вашему запросу ничего не найдено 🎬</p>
                </div>
              )}

              {activeTab !== 'favorites' && movies.length > 0 && getProcessedMovies().length > 0 && (
                <div className="load-more-container-cool">
                  <button className="load-more-btn-aesthetic" onClick={loadNextPage} disabled={loadingMore}>
                    {loadingMore ? 'Загрузка...' : 'Показать больше фильмов'}
                  </button>
                </div>
              )}
            </>
          )}
        </main>
      </div>

      {trailerAlert && (
        <div className="toast-unavailable-alert">
          <span>⚠️ Воспроизведение трейлера временно недоступно для этого релиза</span>
        </div>
      )}

      {activeModal && (
        <div className="modal-overlay" onClick={() => setActiveModal(null)}>
          <div className={`modal-window ${activeModal === 'movie-details' ? 'wide-movie-modal' : ''} ${activeModal !== 'movie-details' ? 'cool-custom-modal' : ''}`} onClick={(e) => e.stopPropagation()}>
            <button className="modal-close-btn" onClick={() => setActiveModal(null)}>✕</button>
            
            {activeModal === 'movie-details' && selectedMovie && (
              <div className="movie-horizontal-premium-layout">
                <div className="modal-left-poster-side">
                  <img src={selectedMovie.posterUrl || selectedMovie.posterUrlPreview} alt="" className="modal-side-img" />
                  <div className="modal-side-gradient-overlay"></div>
                </div>
                
                <div className="modal-right-info-side">
                  <div className="modal-scrollable-text-area">
                    <h3 className="modal-premium-title">{selectedMovie.nameRu || selectedMovie.nameOriginal}</h3>
                    
                    <div className="modal-info-meta-line">
                      <span className="movie-year-pill">{selectedMovie.year || '2026'} г.</span>
                      <span className="rating-pill-modal">⭐ {selectedMovie.ratingKinopoisk || selectedMovie.rating || '8.0'}</span>
                    </div>
                    
                    <p className="modal-movie-desc-text">
                      {selectedMovie.description || "Ознакомьтесь с подробными деталями захватывающего сюжета, полным циклом производства и основным актерским составом эксклюзивно на Cineverse."}
                    </p>
                  </div>

                  <div className="modal-actions-footer-row">
                    <button 
                      className={`modal-action-btn-styled btn-fav-toggle ${favorites.some(f => (f.kinopoiskId || f.filmId) === (selectedMovie.kinopoiskId || selectedMovie.filmId)) ? 'already-in-favs' : ''}`}
                      onClick={() => toggleFavorite(selectedMovie)}
                    >
                      {favorites.some(f => (f.kinopoiskId || f.filmId) === (selectedMovie.kinopoiskId || selectedMovie.filmId)) ? '✓ Буду смотреть' : '＋ Буду смотреть'}
                    </button>
                    <button 
                      className="modal-action-btn-styled btn-watch-trailer"
                      onClick={triggerTrailerUnavailable}
                    >
                      ▶ Смотреть трейлер
                    </button>
                  </div>
                </div>
              </div>
            )}

            {activeModal === 'profile' && (
              <div className="cool-profile-layout">
                <div className="profile-hero-card">
                  <div className="profile-avatar-wrapper">
                    <div className="profile-avatar-gradient">M</div>
                    <span className="status-online-dot"></span>
                  </div>
                  <div className="profile-main-meta">
                    <h3>Mystery</h3>
                  </div>
                </div>
              </div>
            )}

            {activeModal === 'settings' && (
              <div className="cool-settings-layout">
                <h3>Настройки системы</h3>
                <div className="settings-options-list">
                  <div className="setting-control-item">
                    <div className="control-txt">
                      <h5>Качество стриминга</h5>
                      <p>Автоматический выбор максимального разрешения</p>
                    </div>
                    <span className="control-badge-active">4K Ultra HD</span>
                  </div>

                  <div className="setting-control-item">
                    <div className="control-txt">
                      <h5>Язык интерфейса</h5>
                      <p>Основной язык отображения контента</p>
                    </div>
                    <span className="control-badge-passive">Русский</span>
                  </div>

                  <div className="setting-control-item">
                    <div className="control-txt">
                      <h5>Безопасный поиск</h5>
                      <p>Скрывать из выдачи взрослый контент</p>
                    </div>
                    <label className="switch-toggle-btn">
                      <input type="checkbox" defaultChecked />
                      <span className="slider-toggle-round"></span>
                    </label>
                  </div>

                  <div className="setting-control-item">
                    <div className="control-txt">
                      <h5>Анимации интерфейса</h5>
                      <p>Плавные переходы карточек на главной</p>
                    </div>
                    <label className="switch-toggle-btn">
                      <input type="checkbox" defaultChecked />
                      <span className="slider-toggle-round"></span>
                    </label>
                  </div>
                </div>
              </div>
            )}

            {activeModal === 'notifications' && (
              <div className="cool-notifications-layout">
                <div className="notif-header-row">
                  <h3>Центр уведомлений</h3>
                  <span className="notif-clear-all">Прочитать все</span>
                </div>
                
                <div className="notifications-feed">
                  <div className="feed-box item-new-release">
                    <div className="feed-marker"></div>
                    <div className="feed-content">
                      <div className="feed-header">
                        <h5>🍿 Эксклюзивный релиз</h5>
                        <span className="feed-time">12 мин назад</span>
                      </div>
                      <p>Доступен фильм <strong>«Майкл»</strong> в качестве Ultra HD и профессиональном дубляже. Приятного просмотра!</p>
                    </div>
                  </div>

                  <div className="feed-box item-system">
                    <div className="feed-marker-blue"></div>
                    <div className="feed-content">
                      <div className="feed-header">
                        <h5>⚡ Обновление Cineverse</h5>
                        <span className="feed-time">2 ч назад</span>
                      </div>
                      <p>Мы улучшили скорость загрузки постеров и исправили положение элементов интерфейса.</p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
// Тест третьего коммита