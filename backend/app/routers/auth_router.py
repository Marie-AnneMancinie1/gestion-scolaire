from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from ..auth import create_access_token, verify_password
from ..database import get_db
from ..models import Utilisateur
from ..schemas import LoginRequest, TokenResponse

router = APIRouter(prefix="/auth", tags=["Authentification"])

@router.post("/login", response_model=TokenResponse)
def login(payload: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(Utilisateur).filter(Utilisateur.email == payload.email.lower().strip()).first()
    if not user or not verify_password(payload.password, user.mot_de_passe_hache):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Courriel ou mot de passe incorrect")
    return TokenResponse(access_token=create_access_token({"sub": user.email}))
