import os
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from .auth import hash_password
from .database import Base, SessionLocal, engine
from .models import Utilisateur
from .routers import auth_router, classes_router, eleves_router, matieres_router, notes_router, stats_router

def seed_admin(db: Session) -> None:
    email = os.getenv("ADMIN_EMAIL", "admin@college-horizon.edu").lower().strip()
    pwd = os.getenv("ADMIN_PASSWORD", "AdminHorizon2026!")
    if not db.query(Utilisateur).filter(Utilisateur.email == email).first():
        db.add(Utilisateur(email=email, mot_de_passe_hache=hash_password(pwd)))
        db.commit()

@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_admin(db)
    finally:
        db.close()
    yield

app = FastAPI(title="Collège Horizon API", version="1.0.0", lifespan=lifespan)

origins = [o.strip() for o in os.getenv("CORS_ORIGINS", "http://localhost:3000").split(",") if o.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router.router)
app.include_router(stats_router.router)
app.include_router(classes_router.router)
app.include_router(eleves_router.router)
app.include_router(matieres_router.router)
app.include_router(notes_router.router)
