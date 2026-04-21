"""
Smart Movie Recommender Backend
Content-based filtering using TF-IDF and cosine similarity
With TMDB API integration for movie posters
"""

import os
import httpx
import fastapi
import fastapi.middleware.cors
import json

CACHE_FILE = "poster_cache.json"
import pandas as pd
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
import nltk
from nltk.corpus import stopwords
from nltk.tokenize import word_tokenize
from nltk.stem import WordNetLemmatizer

from typing import Optional
import asyncio
from difflib import SequenceMatcher

# Download required NLTK data
try:
    nltk.data.find('tokenizers/punkt')
except LookupError:
    nltk.download('punkt', quiet=True)
    
try:
    nltk.data.find('tokenizers/punkt_tab')
except LookupError:
    nltk.download('punkt_tab', quiet=True)

try:
    nltk.data.find('corpora/stopwords')
except LookupError:
    nltk.download('stopwords', quiet=True)

try:
    nltk.data.find('corpora/wordnet')
except LookupError:
    nltk.download('wordnet', quiet=True)

app = fastapi.FastAPI(title="Smart Movie Recommender API")

app.add_middleware(
    fastapi.middleware.cors.CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# TMDB API configuration
TMDB_API_KEY = "aa22d71791067b8c532fe585688fd866"
TMDB_BASE_URL = "https://api.themoviedb.org/3"
TMDB_IMAGE_BASE_URL = "https://image.tmdb.org/t/p"

# Global variables for caching
movies_df: Optional[pd.DataFrame] = None
similarity_matrix: Optional[np.ndarray] = None
tfidf_matrix = None
poster_cache: dict[str, str] = {}

# 🔥 Load cache from file
if os.path.exists(CACHE_FILE):
    try:
        with open(CACHE_FILE, "r") as f:
            poster_cache = json.load(f)
    except:
        poster_cache = {}
csv_last_modified: float = 0


async def fetch_movie_poster(title: str, year: Optional[int] = None) -> Optional[str]:
    """
    Fetch movie poster URL from TMDB API.
    Uses caching to avoid repeated API calls.
    """
    if not TMDB_API_KEY:
        return None
    
    cache_key = f"{title}_{year}" if year else title

    # ✅ Return from cache (only if valid)
    if cache_key in poster_cache and poster_cache[cache_key]:
        return poster_cache[cache_key]
    
    try:
        async with httpx.AsyncClient(
            timeout=3.0,
            limits=httpx.Limits(max_connections=20, max_keepalive_connections=10)
        ) as client:

            params = {"api_key": TMDB_API_KEY, "query": title}
            if year:
                params["year"] = year
            
            response = await client.get(f"{TMDB_BASE_URL}/search/movie", params=params)
            
            if response.status_code == 200:
                data = response.json()
                if data.get("results"):
                    poster_path = data["results"][0].get("poster_path")

                    if poster_path:
                        poster_url = f"{TMDB_IMAGE_BASE_URL}/w500{poster_path}"

                        # ✅ Save to memory cache
                        poster_cache[cache_key] = poster_url

                        # ✅ Save to file cache (NEW 🔥)
                        try:
                            with open(CACHE_FILE, "w") as f:
                                json.dump(poster_cache, f)
                        except:
                            pass

                        return poster_url

    except Exception:
        pass
    
    return None


async def fetch_posters_batch(titles: list[str]) -> dict[str, Optional[str]]:
    """
    Fetch posters for multiple movies in parallel.
    """
    tasks = [fetch_movie_poster(title) for title in titles]
    results = await asyncio.gather(*tasks)
    return dict(zip(titles, results))


def calculate_similarity_score(s1: str, s2: str) -> float:
    """Calculate string similarity for autocomplete ranking."""
    s1_lower = s1.lower()
    s2_lower = s2.lower()
    
    # Exact match
    if s1_lower == s2_lower:
        return 1.0
    
    # Starts with query (high priority)
    if s1_lower.startswith(s2_lower):
        return 0.9 + (len(s2) / len(s1)) * 0.1
    
    # Contains query
    if s2_lower in s1_lower:
        return 0.7 + (len(s2) / len(s1)) * 0.1
    
    # Sequence matcher for fuzzy matching
    return SequenceMatcher(None, s1_lower, s2_lower).ratio() * 0.6


def preprocess_text(text: str) -> str:
    """
    Preprocess text by:
    - Lowercasing
    - Tokenization
    - Removing stopwords
    - Lemmatization
    """
    if pd.isna(text) or text == '':
        return ''
    
    # Lowercase
    text = text.lower()
    
    # Tokenization
    tokens = word_tokenize(text)
    
    # Remove stopwords and non-alphabetic tokens
    stop_words = set(stopwords.words('english'))
    tokens = [token for token in tokens if token.isalpha() and token not in stop_words]
    
    # Lemmatization
    lemmatizer = WordNetLemmatizer()
    tokens = [lemmatizer.lemmatize(token) for token in tokens]
    
    return ' '.join(tokens)


def load_and_process_data():
    """
    Load dataset, preprocess text, and compute similarity matrix.
    Reloads if the CSV file has been modified.
    """
    global movies_df, similarity_matrix, tfidf_matrix, csv_last_modified
    
    # Get the directory where this script is located
    script_dir = os.path.dirname(os.path.abspath(__file__))
    csv_path = os.path.join(script_dir, 'data', 'movies.csv')
    
    # Check if file has been modified
    current_mtime = os.path.getmtime(csv_path)
    if movies_df is not None and current_mtime == csv_last_modified:
        return movies_df, similarity_matrix
    
    # Update last modified time and reload
    csv_last_modified = current_mtime
    poster_cache.clear()  # Clear poster cache on data reload
    print(f"[v0] Reloading movies dataset from {csv_path}")
    
    # Load dataset
    df = pd.read_csv(csv_path)
    
    # Handle missing values
    df['genres'] = df['genres'].fillna('')
    df['keywords'] = df['keywords'].fillna('')
    df['overview'] = df['overview'].fillna('')
    
    # Combine text columns into 'content'
    df['content'] = df['genres'] + ' ' + df['keywords'] + ' ' + df['overview']
    
    # Apply text preprocessing
    df['processed_content'] = df['content'].apply(preprocess_text)
    
    # Create TF-IDF vectors (optimized for local systems)
    tfidf = TfidfVectorizer(
        max_features=2000,  # Reduced for memory efficiency
        ngram_range=(1, 1),  # Unigrams only for speed
        min_df=2,  # Ignore very rare terms
        max_df=0.95  # Ignore very common terms
    )
    tfidf_matrix = tfidf.fit_transform(df['processed_content'])
    
    # Compute cosine similarity matrix (uses sparse matrix operations)
    similarity_matrix = cosine_similarity(tfidf_matrix, tfidf_matrix)
    
    movies_df = df
    
    return df, similarity_matrix


def get_recommendations_sync(movie_title: str, top_n: int = 5) -> tuple[list, Optional[str]]:
    """
    Get movie recommendations based on content similarity (sync version).
    
    Args:
        movie_title: Title of the movie to get recommendations for
        top_n: Number of recommendations to return
        
    Returns:
        Tuple of (recommendations list, matched movie title)
    """
    df, sim_matrix = load_and_process_data()
    
    # Find movie index (case-insensitive partial match)
    movie_title_lower = movie_title.lower()
    matches = df[df['title'].str.lower().str.contains(movie_title_lower, na=False)]
    
    if matches.empty:
        return None, None
    
    # Get the first match
    movie_idx = matches.index[0]
    matched_title = df.iloc[movie_idx]['title']
    
    # Get similarity scores for this movie
    sim_scores = list(enumerate(sim_matrix[movie_idx]))
    
    # Sort by similarity score (descending)
    sim_scores = sorted(sim_scores, key=lambda x: x[1], reverse=True)
    
    # Get top N recommendations (excluding the movie itself)
    sim_scores = sim_scores[1:top_n + 1]
    
    # Get movie details
    recommendations = []
    for idx, score in sim_scores:
        movie = df.iloc[idx]
        recommendations.append({
            'title': movie['title'],
            'genres': movie['genres'],
            'overview': movie['overview'],
            'similarity_score': round(float(score) * 100, 2),
            'poster_url': None  # Will be filled by async function
        })
    
    return recommendations, matched_title


async def get_recommendations_with_posters(movie_title: str, top_n: int = 5) -> tuple[list, Optional[str]]:
    """
    Get movie recommendations with poster URLs from TMDB.
    """
    recommendations, matched_title = get_recommendations_sync(movie_title, top_n)
    
    if recommendations is None:
        return None, None
    
    # Fetch posters in parallel
    titles = [rec['title'] for rec in recommendations]
    posters = await fetch_posters_batch(titles)
    
    # Add poster URLs to recommendations
    for rec in recommendations:
        rec['poster_url'] = posters.get(rec['title'])
    
    return recommendations, matched_title


@app.get("/health")
async def health():
    """Health check endpoint"""
    return {"status": "ok"}


@app.get("/movies")
async def get_all_movies():
    """Get all movie titles with metadata for the dropdown"""
    df, _ = load_and_process_data()
    movies = []
    for _, row in df.iterrows():
        movies.append({
            "title": row['title'],
            "genres": row['genres']
        })
    return {"movies": sorted(movies, key=lambda x: x['title'])}


@app.get("/movie/{title}")
async def get_movie_details(title: str):
    """Get details for a specific movie"""
    df, _ = load_and_process_data()
    
    movie = df[df['title'].str.lower() == title.lower()]
    
    if movie.empty:
        raise fastapi.HTTPException(status_code=404, detail="Movie not found")
    
    movie = movie.iloc[0]
    return {
        "title": movie['title'],
        "genres": movie['genres'],
        "overview": movie['overview'],
        "keywords": movie['keywords']
    }


@app.get("/recommend/{title}")
async def recommend_movies(title: str, limit: int = 5):
    """
    Get movie recommendations based on content similarity with poster URLs.
    
    Args:
        title: Movie title to get recommendations for
        limit: Number of recommendations (default 5)
    """
    if not title or title.strip() == '':
        raise fastapi.HTTPException(status_code=400, detail="Movie title is required")
    
    recommendations, matched_title = await get_recommendations_with_posters(title, top_n=limit)
    
    if recommendations is None:
        raise fastapi.HTTPException(status_code=404, detail="Movie not found, try another")
    
    # Get poster for the query movie too
    query_poster = await fetch_movie_poster(matched_title) if matched_title else None
    
    return {
        "query": matched_title or title,
        "query_poster": query_poster,
        "recommendations": recommendations
    }


@app.get("/search")
async def search_movies(q: str):
    """
    Search movies by title with smart ranking for autocomplete.
    Returns results sorted by relevance:
    1. Exact matches
    2. Starts with query
    3. Contains query
    4. Fuzzy matches
    """
    df, _ = load_and_process_data()
    
    if not q or q.strip() == '':
        return {"results": [], "query": q}
    
    query = q.strip().lower()
    results = []
    
    for _, movie in df.iterrows():
        title = movie['title']
        score = calculate_similarity_score(title, query)
        
        # Only include results with meaningful similarity
        if score > 0.3:
            results.append({
                'title': title,
                'genres': movie['genres'],
                'overview': movie['overview'][:150] + '...' if len(movie['overview']) > 150 else movie['overview'],
                'score': score
            })
    
    # Sort by score descending and limit to 10
    results.sort(key=lambda x: x['score'], reverse=True)
    results = results[:10]
    
    # Remove score from response
    for r in results:
        del r['score']
    
    return {"results": results, "query": q}
