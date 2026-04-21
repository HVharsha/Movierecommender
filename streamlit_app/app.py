"""
Smart Movie Recommender - Streamlit Version
A beautiful, production-ready Streamlit app for movie recommendations.
"""
import streamlit as st
import pandas as pd
import numpy as np
import httpx
import os
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
import nltk
from nltk.corpus import stopwords
from nltk.tokenize import word_tokenize
from nltk.stem import WordNetLemmatizer
from pathlib import Path


# Download NLTK data
@st.cache_resource
def download_nltk_data():
    """Download required NLTK data files."""
    nltk.download('punkt', quiet=True)
    nltk.download('stopwords', quiet=True)
    nltk.download('wordnet', quiet=True)
    nltk.download('punkt_tab', quiet=True)
    return True


download_nltk_data()

# Page configuration
st.set_page_config(
    page_title="Smart Movie Recommender",
    page_icon="🎬",
    layout="wide",
    initial_sidebar_state="collapsed"
)

# Custom CSS for a modern light theme
st.markdown("""
<style>
    /* Main background */
    .main {
        background: #fafafa;
    }
    .stApp {
        background: #fafafa;
    }
    
    /* Headers */
    h1 {
        background: linear-gradient(135deg, #c2410c 0%, #ea580c 50%, #f97316 100%);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        background-clip: text;
        font-weight: 800 !important;
    }
    h2, h3 {
        color: #1a1a2e !important;
    }
    
    /* Cards */
    .movie-card {
        background: #ffffff;
        border-radius: 16px;
        padding: 1.5rem;
        margin: 0.5rem 0;
        border: 1px solid #e5e7eb;
        transition: all 0.3s ease;
    }
    .movie-card:hover {
        border-color: #f97316;
        transform: translateY(-2px);
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
    }
    
    /* Similarity badge */
    .similarity-badge {
        background: linear-gradient(135deg, #ea580c 0%, #f97316 100%);
        color: #fff;
        padding: 6px 14px;
        border-radius: 20px;
        font-weight: 700;
        font-size: 0.9rem;
        display: inline-block;
        margin: 0.5rem 0;
    }
    
    /* Genre tags */
    .genre-tag {
        background: rgba(249, 115, 22, 0.1);
        color: #c2410c;
        padding: 4px 10px;
        border-radius: 12px;
        font-size: 0.8rem;
        margin-right: 6px;
        display: inline-block;
    }
    
    /* Override Streamlit defaults */
    .stSelectbox label {
        color: #525252 !important;
    }
    .stButton button {
        background: linear-gradient(135deg, #ea580c 0%, #f97316 100%) !important;
        color: #fff !important;
        font-weight: 700 !important;
        border: none !important;
        padding: 0.75rem 2rem !important;
        border-radius: 12px !important;
        transition: all 0.3s ease !important;
    }
    .stButton button:hover {
        transform: scale(1.02);
        box-shadow: 0 10px 30px rgba(249, 115, 22, 0.3);
    }
    
    /* Image styling */
    .stImage img {
        border-radius: 12px;
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.15);
    }
    
    /* Divider */
    hr {
        border-color: #e5e7eb !important;
    }
    
    /* Footer */
    .footer {
        text-align: center;
        color: #737373;
        padding: 2rem 0;
        font-size: 0.9rem;
    }
    
    /* Poster placeholder */
    .poster-placeholder {
        background: #f5f5f5;
        border-radius: 12px;
        height: 280px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 4rem;
        border: 1px solid #e5e7eb;
    }
    
    /* Overview text */
    p {
        color: #525252 !important;
    }
</style>
""", unsafe_allow_html=True)


@st.cache_data
def load_movies():
    """Load movie dataset from CSV."""
    # Try multiple paths for flexibility
    paths = [
        Path(__file__).parent / 'data' / 'movies.csv',
        Path('data/movies.csv'),
        Path('../backend/data/movies.csv'),
    ]
    
    for path in paths:
        if path.exists():
            return pd.read_csv(path)
    
    st.error("Could not find movies.csv. Please ensure the data file exists.")
    st.stop()


@st.cache_resource
def build_recommendation_model():
    """Build the TF-IDF based recommendation model."""
    df = load_movies()
    
    stop_words = set(stopwords.words('english'))
    lemmatizer = WordNetLemmatizer()
    
    def preprocess(text):
        if pd.isna(text):
            return ""
        tokens = word_tokenize(str(text).lower())
        tokens = [lemmatizer.lemmatize(t) for t in tokens if t.isalpha() and t not in stop_words]
        return ' '.join(tokens)
    
    # Combine features
    df['combined'] = (
        df['genres'].fillna('') + ' ' + 
        df['keywords'].fillna('') + ' ' + 
        df['overview'].fillna('')
    )
    df['processed'] = df['combined'].apply(preprocess)
    
    # Build TF-IDF matrix (optimized for local systems)
    tfidf = TfidfVectorizer(max_features=2000, ngram_range=(1, 1), min_df=2, max_df=0.95)
    tfidf_matrix = tfidf.fit_transform(df['processed'])
    
    # Compute similarity matrix
    similarity = cosine_similarity(tfidf_matrix)
    
    return df, similarity


@st.cache_data(ttl=3600, show_spinner=False)
def fetch_poster(title: str) -> str | None:
    """Fetch movie poster URL from TMDB API."""
    api_key = os.environ.get('TMDB_API_KEY', st.secrets.get('TMDB_API_KEY', ''))
    if not api_key:
        return None
    
    try:
        response = httpx.get(
            "https://api.themoviedb.org/3/search/movie",
            params={"api_key": api_key, "query": title},
            timeout=5.0
        )
        if response.status_code == 200:
            data = response.json()
            if data.get("results"):
                poster_path = data["results"][0].get("poster_path")
                if poster_path:
                    return f"https://image.tmdb.org/t/p/w500{poster_path}"
    except Exception:
        pass
    return None


def get_recommendations(title: str, df: pd.DataFrame, similarity: np.ndarray, n: int = 5) -> list | None:
    """Get movie recommendations based on content similarity."""
    matches = df[df['title'].str.lower().str.contains(title.lower(), na=False)]
    if matches.empty:
        return None
    
    idx = matches.index[0]
    scores = list(enumerate(similarity[idx]))
    scores = sorted(scores, key=lambda x: x[1], reverse=True)[1:n+1]
    
    results = []
    for i, score in scores:
        movie = df.iloc[i]
        results.append({
            'title': movie['title'],
            'genres': movie['genres'],
            'overview': movie['overview'],
            'similarity': round(score * 100, 1),
            'poster': fetch_poster(movie['title'])
        })
    return results


def render_movie_card(movie: dict, show_similarity: bool = True):
    """Render a movie card with poster and details."""
    col1, col2 = st.columns([1, 2])
    
    with col1:
        if movie.get('poster'):
            st.image(movie['poster'], use_container_width=True)
        else:
            st.markdown('<div class="poster-placeholder">🎬</div>', unsafe_allow_html=True)
    
    with col2:
        st.markdown(f"### {movie['title']}")
        if show_similarity:
            st.markdown(f"<span class='similarity-badge'>{movie['similarity']}% Match</span>", unsafe_allow_html=True)
        
        # Genre tags
        if movie.get('genres'):
            genres_html = ''.join([f"<span class='genre-tag'>{g.strip()}</span>" for g in movie['genres'].split(',')])
            st.markdown(genres_html, unsafe_allow_html=True)
        
        # Overview
        overview = movie.get('overview', '')
        if len(overview) > 250:
            overview = overview[:250] + '...'
        st.markdown(f"<p style='color: #a3a3a3; margin-top: 0.5rem;'>{overview}</p>", unsafe_allow_html=True)


# Main App
def main():
    # Header
    st.markdown("<h1 style='font-size: 3rem; text-align: center; margin-bottom: 0;'>🎬 Smart Movie Recommender</h1>", unsafe_allow_html=True)
    st.markdown("<p style='text-align: center; color: #a3a3a3; font-size: 1.1rem; margin-bottom: 2rem;'>AI-powered recommendations using content-based filtering</p>", unsafe_allow_html=True)
    
    # Load model
    with st.spinner("Loading recommendation engine..."):
        df, similarity = build_recommendation_model()
    
    # Movie selection
    st.markdown("### Choose a Movie You Like")
    
    col1, col2 = st.columns([3, 1])
    with col1:
        selected_movie = st.selectbox(
            "Search and select a movie:",
            options=[''] + sorted(df['title'].tolist()),
            format_func=lambda x: x if x else "Type to search...",
            label_visibility="collapsed"
        )
    
    with col2:
        recommend_btn = st.button("🎯 Get Recommendations", type="primary", use_container_width=True)
    
    if selected_movie:
        st.markdown("---")
        
        # Show selected movie
        movie_info = df[df['title'] == selected_movie].iloc[0]
        selected_data = {
            'title': selected_movie,
            'genres': movie_info['genres'],
            'overview': movie_info['overview'],
            'poster': fetch_poster(selected_movie)
        }
        
        st.markdown("### Selected Movie")
        render_movie_card(selected_data, show_similarity=False)
        
        # Get recommendations
        if recommend_btn or 'recommendations' in st.session_state:
            st.markdown("---")
            st.markdown("### 🎬 Movies You Might Like")
            
            with st.spinner("Finding similar movies..."):
                recommendations = get_recommendations(selected_movie, df, similarity)
            
            if recommendations:
                # Display in a grid
                for i in range(0, len(recommendations), 2):
                    cols = st.columns(2)
                    for j, col in enumerate(cols):
                        if i + j < len(recommendations):
                            with col:
                                with st.container():
                                    render_movie_card(recommendations[i + j])
                                    st.markdown("<br>", unsafe_allow_html=True)
            else:
                st.error("Could not find recommendations for this movie.")
    
    # Footer
    st.markdown("---")
    st.markdown("""
    <div class='footer'>
        <p>Powered by TF-IDF Vectorization and Cosine Similarity</p>
        <p>Movie data and posters from <a href='https://www.themoviedb.org' style='color: #fbbf24;'>TMDB</a></p>
    </div>
    """, unsafe_allow_html=True)


if __name__ == "__main__":
    main()
