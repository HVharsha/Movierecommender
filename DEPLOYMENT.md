# Smart Movie Recommender - Deployment Guide

This guide covers local development and multiple deployment options for the Smart Movie Recommender application.

## Table of Contents

1. [Local Development (VSCode)](#local-development-vscode)
2. [Vercel Deployment (Recommended)](#vercel-deployment)
3. [Render Deployment](#render-deployment)
4. [Streamlit Cloud Deployment](#streamlit-cloud-deployment)
5. [Docker Deployment](#docker-deployment)
6. [Environment Variables](#environment-variables)

---

## Local Development (VSCode)

Run the application locally in VSCode without any crashes. The app is optimized for local systems with reduced memory usage.

### Prerequisites

- Python 3.10+ (https://www.python.org/downloads/)
- Node.js 18+ (https://nodejs.org/)
- VSCode with Python and JavaScript extensions
- TMDB API key (optional, for movie posters)

### Option A: Run Streamlit Version (Easiest)

The Streamlit version is a self-contained Python app that runs locally with minimal setup.

```bash
# Navigate to the streamlit app directory
cd streamlit_app

# Create a virtual environment
python -m venv venv

# Activate virtual environment
# On Windows:
venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Set TMDB API key (optional)
# On Windows:
set TMDB_API_KEY=your_api_key_here
# On macOS/Linux:
export TMDB_API_KEY=your_api_key_here

# Run the app
streamlit run app.py
```

The app will open at http://localhost:8501

### Option B: Run Full Stack (Backend + Frontend)

#### Step 1: Start the Backend

```bash
# Navigate to backend
cd backend

# Create virtual environment
python -m venv venv

# Activate (Windows)
venv\Scripts\activate
# Activate (macOS/Linux)
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Set environment variable (optional)
# Windows:
set TMDB_API_KEY=your_api_key_here
# macOS/Linux:
export TMDB_API_KEY=your_api_key_here

# Run the FastAPI server
uvicorn main:app --reload --port 8000
```

The API will be available at http://localhost:8000

#### Step 2: Start the Frontend (in a new terminal)

```bash
# Navigate to frontend
cd frontend

# Install dependencies
npm install

# Create .env.local file for API URL
echo "NEXT_PUBLIC_API_URL=http://localhost:8000" > .env.local

# Run the development server
npm run dev
```

The frontend will be available at http://localhost:3000

#### Step 3: Update Frontend API Calls (for local development)

Create `frontend/.env.local`:
```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

Then update the fetch calls in `frontend/app/page.tsx` and `frontend/components/movie-autocomplete.tsx` to use:
```javascript
const API_URL = process.env.NEXT_PUBLIC_API_URL || '';
// Then use: fetch(`${API_URL}/recommend/...`)
```

### Memory Optimization

The app is already optimized for local systems:
- TF-IDF max_features reduced to 2000 (from 5000)
- Uses unigrams only (no bigrams)
- Filters rare and common terms
- Shows only 5 recommendations (instead of 10)

If you still experience memory issues:
1. Reduce `max_features` in `backend/main.py` to 1000
2. Reduce the dataset size by editing `backend/data/movies.csv`

### VSCode Configuration

Create `.vscode/launch.json` for debugging:

```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "name": "Backend (FastAPI)",
      "type": "debugpy",
      "request": "launch",
      "module": "uvicorn",
      "args": ["main:app", "--reload", "--port", "8000"],
      "cwd": "${workspaceFolder}/backend",
      "env": {
        "TMDB_API_KEY": "your_api_key_here"
      }
    },
    {
      "name": "Streamlit App",
      "type": "debugpy",
      "request": "launch",
      "module": "streamlit",
      "args": ["run", "app.py"],
      "cwd": "${workspaceFolder}/streamlit_app",
      "env": {
        "TMDB_API_KEY": "your_api_key_here"
      }
    }
  ]
}
```

### Troubleshooting Local Development

**Python Version Issues:**
```bash
# Check Python version (need 3.10+)
python --version

# If you have multiple versions, use:
python3.11 -m venv venv
```

**NLTK Download Errors:**
```bash
# Manually download NLTK data
python -c "import nltk; nltk.download('all')"
```

**Port Already in Use:**
```bash
# Kill process on port 8000 (backend)
# Windows:
netstat -ano | findstr :8000
taskkill /PID <PID> /F

# macOS/Linux:
lsof -i :8000
kill -9 <PID>
```

**Module Not Found:**
```bash
# Ensure you're in the correct directory with activated venv
cd backend
source venv/bin/activate  # or venv\Scripts\activate on Windows
pip install -r requirements.txt
```

---

## Vercel Deployment

Vercel is the recommended platform as it natively supports the services architecture used in this project.

### Prerequisites

- Vercel account (https://vercel.com)
- GitHub repository with the project code
- TMDB API key (https://www.themoviedb.org/settings/api)

### Steps

1. **Push to GitHub**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin https://github.com/YOUR_USERNAME/movie-recommender.git
   git push -u origin main
   ```

2. **Import to Vercel**
   - Go to https://vercel.com/new
   - Import your GitHub repository
   - Set Framework Preset to **Services** (Settings > Build and Deployment)
   - Add environment variable: `TMDB_API_KEY=your_api_key_here`
   - Click Deploy

3. **Configure Services**
   The `vercel.json` file already defines the services:
   - Frontend (Next.js): Routes to `/`
   - Backend (FastAPI): Routes to `/api/*`

---

## Render Deployment

Render supports both the Python backend and Next.js frontend as separate services.

### Option A: Deploy as Two Services

#### Backend Service (Python/FastAPI)

1. **Create a new Web Service**
   - Go to https://dashboard.render.com/create?type=web
   - Connect your GitHub repository
   - Set the root directory to `backend`
   
2. **Configure the service**
   ```yaml
   Name: movie-recommender-api
   Environment: Python 3
   Region: Your preferred region
   Branch: main
   Root Directory: backend
   Build Command: pip install -r requirements.txt
   Start Command: uvicorn main:app --host 0.0.0.0 --port $PORT
   ```

3. **Create `backend/requirements.txt`**
   ```txt
   fastapi[standard]>=0.128.1
   pandas>=2.2.0
   numpy>=1.26.0
   scikit-learn>=1.4.0
   nltk>=3.8.0
   httpx>=0.27.0
   uvicorn>=0.30.0
   ```

4. **Add environment variables**
   - `TMDB_API_KEY`: Your TMDB API key

#### Frontend Service (Next.js)

1. **Create a Static Site or Web Service**
   - Go to https://dashboard.render.com/create?type=web
   - Connect your GitHub repository
   - Set the root directory to `frontend`

2. **Configure the service**
   ```yaml
   Name: movie-recommender-web
   Environment: Node
   Region: Your preferred region
   Branch: main
   Root Directory: frontend
   Build Command: npm install && npm run build
   Start Command: npm start
   ```

3. **Add environment variables**
   - `NEXT_PUBLIC_API_URL`: URL of your backend service (e.g., `https://movie-recommender-api.onrender.com`)

4. **Update frontend to use external API**
   Create `frontend/.env.production`:
   ```env
   NEXT_PUBLIC_API_URL=https://your-backend-url.onrender.com
   ```

### Option B: Deploy with render.yaml

Create `render.yaml` in the project root:

```yaml
services:
  - type: web
    name: movie-recommender-api
    runtime: python
    rootDir: backend
    buildCommand: pip install -r requirements.txt && python -c "import nltk; nltk.download('punkt'); nltk.download('stopwords'); nltk.download('wordnet'); nltk.download('punkt_tab')"
    startCommand: uvicorn main:app --host 0.0.0.0 --port $PORT
    envVars:
      - key: TMDB_API_KEY
        sync: false
      - key: PYTHON_VERSION
        value: "3.11"

  - type: web
    name: movie-recommender-web
    runtime: node
    rootDir: frontend
    buildCommand: npm install && npm run build
    startCommand: npm start
    envVars:
      - key: NEXT_PUBLIC_API_URL
        fromService:
          name: movie-recommender-api
          type: web
          property: host
```

---

## Streamlit Cloud Deployment

For a simplified Python-only deployment, you can create a Streamlit version of the app.

### Step 1: Create Streamlit App

Create `streamlit_app/app.py`:

```python
"""
Smart Movie Recommender - Streamlit Version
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

# Download NLTK data
@st.cache_resource
def download_nltk_data():
    nltk.download('punkt', quiet=True)
    nltk.download('stopwords', quiet=True)
    nltk.download('wordnet', quiet=True)
    nltk.download('punkt_tab', quiet=True)

download_nltk_data()

# Page config
st.set_page_config(
    page_title="Smart Movie Recommender",
    page_icon="🎬",
    layout="wide",
    initial_sidebar_state="collapsed"
)

# Custom CSS
st.markdown("""
<style>
    .main { background-color: #0a0a0a; }
    .stApp { background-color: #0a0a0a; }
    h1, h2, h3 { color: #fbbf24 !important; }
    .movie-card {
        background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
        border-radius: 12px;
        padding: 1rem;
        margin: 0.5rem 0;
        border: 1px solid #fbbf2433;
    }
    .similarity-badge {
        background: linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%);
        color: #000;
        padding: 4px 12px;
        border-radius: 20px;
        font-weight: bold;
    }
</style>
""", unsafe_allow_html=True)

# Load data
@st.cache_data
def load_movies():
    # Load from the data directory
    df = pd.read_csv('data/movies.csv')
    return df

@st.cache_resource
def build_recommendation_model():
    df = load_movies()
    
    # Preprocess and create features
    stop_words = set(stopwords.words('english'))
    lemmatizer = WordNetLemmatizer()
    
    def preprocess(text):
        if pd.isna(text):
            return ""
        tokens = word_tokenize(text.lower())
        tokens = [lemmatizer.lemmatize(t) for t in tokens if t.isalpha() and t not in stop_words]
        return ' '.join(tokens)
    
    df['combined'] = (
        df['genres'].fillna('') + ' ' + 
        df['keywords'].fillna('') + ' ' + 
        df['overview'].fillna('')
    )
    df['processed'] = df['combined'].apply(preprocess)
    
    # TF-IDF
    tfidf = TfidfVectorizer(max_features=5000)
    tfidf_matrix = tfidf.fit_transform(df['processed'])
    similarity = cosine_similarity(tfidf_matrix)
    
    return df, similarity

# Fetch poster from TMDB
@st.cache_data(ttl=3600)
def fetch_poster(title):
    api_key = os.environ.get('TMDB_API_KEY', '')
    if not api_key:
        return None
    try:
        response = httpx.get(
            f"https://api.themoviedb.org/3/search/movie",
            params={"api_key": api_key, "query": title},
            timeout=5.0
        )
        if response.status_code == 200:
            data = response.json()
            if data.get("results"):
                poster_path = data["results"][0].get("poster_path")
                if poster_path:
                    return f"https://image.tmdb.org/t/p/w500{poster_path}"
    except:
        pass
    return None

def get_recommendations(title, df, similarity, n=10):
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

# Main app
st.title("🎬 Smart Movie Recommender")
st.markdown("*AI-powered movie recommendations using content-based filtering*")

# Load model
df, similarity = build_recommendation_model()

# Movie selector
st.markdown("### Select a Movie")
selected_movie = st.selectbox(
    "Choose a movie you like:",
    options=sorted(df['title'].tolist()),
    index=None,
    placeholder="Search for a movie..."
)

if selected_movie:
    col1, col2 = st.columns([1, 3])
    
    with col1:
        poster = fetch_poster(selected_movie)
        if poster:
            st.image(poster, width=200)
    
    with col2:
        movie_info = df[df['title'] == selected_movie].iloc[0]
        st.markdown(f"### {selected_movie}")
        st.markdown(f"**Genres:** {movie_info['genres']}")
        st.markdown(f"{movie_info['overview'][:300]}...")
    
    if st.button("🎯 Get Recommendations", type="primary"):
        with st.spinner("Finding similar movies..."):
            recommendations = get_recommendations(selected_movie, df, similarity)
        
        if recommendations:
            st.markdown("---")
            st.markdown("### 🎬 Recommended Movies")
            
            cols = st.columns(5)
            for i, rec in enumerate(recommendations):
                with cols[i % 5]:
                    if rec['poster']:
                        st.image(rec['poster'], use_container_width=True)
                    else:
                        st.markdown("🎬")
                    st.markdown(f"**{rec['title']}**")
                    st.markdown(f"<span class='similarity-badge'>{rec['similarity']}% Match</span>", unsafe_allow_html=True)
                    st.caption(rec['genres'])
        else:
            st.error("Could not find recommendations for this movie.")

st.markdown("---")
st.caption("Powered by TF-IDF and Cosine Similarity | Data from TMDB")
```

### Step 2: Create Requirements

Create `streamlit_app/requirements.txt`:

```txt
streamlit>=1.32.0
pandas>=2.2.0
numpy>=1.26.0
scikit-learn>=1.4.0
nltk>=3.8.0
httpx>=0.27.0
```

### Step 3: Copy Data

```bash
cp -r backend/data streamlit_app/
```

### Step 4: Deploy to Streamlit Cloud

1. Push the `streamlit_app` folder to GitHub
2. Go to https://share.streamlit.io
3. Click "New app"
4. Select your repository
5. Set main file path: `streamlit_app/app.py`
6. Add secrets:
   - Go to Advanced settings > Secrets
   - Add: `TMDB_API_KEY = "your_api_key_here"`
7. Click Deploy

---

## Docker Deployment

For containerized deployments on any platform.

### Dockerfile for Backend

Create `backend/Dockerfile`:

```dockerfile
FROM python:3.11-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Download NLTK data
RUN python -c "import nltk; nltk.download('punkt'); nltk.download('stopwords'); nltk.download('wordnet'); nltk.download('punkt_tab')"

COPY . .

EXPOSE 8000

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
```

### Dockerfile for Frontend

Create `frontend/Dockerfile`:

```dockerfile
FROM node:20-alpine AS builder

WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production

COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/public ./public

EXPOSE 3000
CMD ["node", "server.js"]
```

### Docker Compose

Create `docker-compose.yml`:

```yaml
version: '3.8'

services:
  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    ports:
      - "8000:8000"
    environment:
      - TMDB_API_KEY=${TMDB_API_KEY}
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:8000/health"]
      interval: 30s
      timeout: 10s
      retries: 3

  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile
    ports:
      - "3000:3000"
    environment:
      - NEXT_PUBLIC_API_URL=http://backend:8000
    depends_on:
      backend:
        condition: service_healthy
```

Run with:
```bash
TMDB_API_KEY=your_key docker-compose up -d
```

---

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `TMDB_API_KEY` | Yes | API key from themoviedb.org for fetching movie posters |
| `NEXT_PUBLIC_API_URL` | No* | Backend API URL (only needed when frontend/backend are separate) |

*When deploying on Vercel with services architecture, the API URL is automatically handled.

---

## Getting a TMDB API Key

1. Create an account at https://www.themoviedb.org/signup
2. Go to Settings > API (https://www.themoviedb.org/settings/api)
3. Click "Create" under Request an API Key
4. Choose "Developer" and accept terms
5. Fill in application details
6. Copy your API Key (v3 auth)

---

## Troubleshooting

### NLTK Data Not Found
If you see errors about missing NLTK data, the application automatically downloads required packages on startup. Ensure your deployment has internet access during the first run.

### TMDB Posters Not Loading
- Verify your API key is correctly set
- Check rate limits (TMDB has a limit of ~40 requests/10 seconds)
- The app caches poster URLs to minimize API calls

### Slow Cold Starts
The first request may be slow due to:
- NLTK data download
- TF-IDF model computation
- Similarity matrix calculation

Consider using a platform with persistent instances or pre-warming.

### CORS Issues
If deploying frontend and backend separately, ensure CORS is properly configured in the backend. The current configuration allows all origins (`*`).
