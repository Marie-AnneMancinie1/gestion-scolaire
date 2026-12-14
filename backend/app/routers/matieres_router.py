from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from ..auth import get_current_admin
from ..database import get_db
from ..models import Matiere
from ..schemas import MatiereCreate, MatiereOut, MatiereUpdate

router = APIRouter(prefix="/matieres", tags=["Matières"], dependencies=[Depends(get_current_admin)])

@router.get("", response_model=List[MatiereOut])
def list_matieres(db: Session = Depends(get_db)):
    return db.query(Matiere).order_by(Matiere.nom.asc()).all()

@router.post("", response_model=MatiereOut, status_code=status.HTTP_201_CREATED)
def create_matiere(payload: MatiereCreate, db: Session = Depends(get_db)):
    nom = payload.nom.strip()
    if db.query(Matiere).filter(Matiere.nom == nom).first():
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Cette matière existe déjà")
    m = Matiere(nom=nom, coefficient=payload.coefficient)
    db.add(m)
    db.commit()
    db.refresh(m)
    return m

@router.get("/{matiere_id}", response_model=MatiereOut)
def get_matiere(matiere_id: int, db: Session = Depends(get_db)):
    m = db.query(Matiere).filter(Matiere.id == matiere_id).first()
    if not m:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Matière introuvable")
    return m

@router.put("/{matiere_id}", response_model=MatiereOut)
def update_matiere(matiere_id: int, payload: MatiereUpdate, db: Session = Depends(get_db)):
    m = db.query(Matiere).filter(Matiere.id == matiere_id).first()
    if not m:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Matière introuvable")
    nom = payload.nom.strip()
    if db.query(Matiere).filter(Matiere.nom == nom, Matiere.id != matiere_id).first():
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Nom de matière déjà utilisé")
    m.nom = nom
    m.coefficient = payload.coefficient
    db.commit()
    db.refresh(m)
    return m

@router.delete("/{matiere_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_matiere(matiere_id: int, db: Session = Depends(get_db)):
    m = db.query(Matiere).filter(Matiere.id == matiere_id).first()
    if not m:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Matière introuvable")
    db.delete(m)
    db.commit()
    return None
