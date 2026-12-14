from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from ..auth import get_current_admin
from ..database import get_db
from ..models import Classe
from ..schemas import ClasseCreate, ClasseOut, ClasseUpdate

router = APIRouter(prefix="/classes", tags=["Classes"], dependencies=[Depends(get_current_admin)])

@router.get("", response_model=List[ClasseOut])
def list_classes(db: Session = Depends(get_db)):
    return db.query(Classe).order_by(Classe.nom.asc()).all()

@router.post("", response_model=ClasseOut, status_code=status.HTTP_201_CREATED)
def create_classe(payload: ClasseCreate, db: Session = Depends(get_db)):
    nom = payload.nom.strip()
    if db.query(Classe).filter(Classe.nom == nom).first():
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Cette classe existe déjà")
    obj = Classe(nom=nom, annee_scolaire=payload.annee_scolaire.strip())
    db.add(obj)
    db.commit()
    db.refresh(obj)
    return obj

@router.get("/{classe_id}", response_model=ClasseOut)
def get_classe(classe_id: int, db: Session = Depends(get_db)):
    obj = db.query(Classe).filter(Classe.id == classe_id).first()
    if not obj:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Classe introuvable")
    return obj

@router.put("/{classe_id}", response_model=ClasseOut)
def update_classe(classe_id: int, payload: ClasseUpdate, db: Session = Depends(get_db)):
    obj = db.query(Classe).filter(Classe.id == classe_id).first()
    if not obj:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Classe introuvable")
    nom = payload.nom.strip()
    if db.query(Classe).filter(Classe.nom == nom, Classe.id != classe_id).first():
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Nom de classe déjà utilisé")
    obj.nom = nom
    obj.annee_scolaire = payload.annee_scolaire.strip()
    db.commit()
    db.refresh(obj)
    return obj

@router.delete("/{classe_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_classe(classe_id: int, db: Session = Depends(get_db)):
    obj = db.query(Classe).filter(Classe.id == classe_id).first()
    if not obj:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Classe introuvable")
    if obj.eleves:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Impossible de supprimer une classe contenant des élèves")
    db.delete(obj)
    db.commit()
    return None
