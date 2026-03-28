import os

from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from slowapi import _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded

from .database import engine, Base
from .rate_limit import limiter
from .routers import auth, metrics, dcf, multiples, ip, comparables, valuations

load_dotenv(os.path.join(os.path.dirname(__file__), "..", ".env"))

Base.metadata.create_all(bind=engine)

app = FastAPI(title="ValuationReport API", version="1.0.0")

# Rate limiting
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

# CORS
origins_env = os.environ.get("CORS_ORIGINS", "")
origins = [o.strip() for o in origins_env.split(",") if o.strip()] if origins_env else [
    "http://localhost:5173",
    "http://localhost:3000",
    "http://localhost:8080",
]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_origin_regex=r"http://192\.168\.\d{1,3}\.\d{1,3}(:\d+)?",
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type", "Accept"],
)

# Routers
app.include_router(auth.router)
app.include_router(metrics.router)
app.include_router(dcf.router)
app.include_router(multiples.router)
app.include_router(ip.router)
app.include_router(comparables.router)
app.include_router(valuations.router)


@app.get("/api/health")
def health():
    return {"status": "healthy"}
