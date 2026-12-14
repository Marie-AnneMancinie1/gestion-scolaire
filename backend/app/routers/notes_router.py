from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session, joinedload
from ..auth import get_current_admin
from ..database import get_db
from ..models import Eleve, Matiere, Note
from ..schemas import NoteCreate, NoteOut, NoteUpdate

router = APIRouter(prefix="/notes", tags=["Notes"], dependencies=[Depends(get_current_admin)])

def _to_out(n: Note) -> NoteOut:
    return NoteOut(
        id=n.id,
        eleve_id=n.eleve_id,
        matiere_id=n.matiere_id,
        valeur=n.valeur,
        date=n.date,
        eleve_nom_complet=f"{n.eleve.prenom} {n.eleve.nom}" if n.eleve else None,
        matiere_nom=n.matiere.nom if n.matiere else None,
    )

@router.get("", response_model=List[NoteOut])
def list_notes(eleve_id: Optional[int] = Query(default=None), db: Session = Depends(get_db)):
    q = db.query(Note).options(joinedload(Note.eleve), joinedload(Note.matiere))
    if eleve_id is not None:
        q = q.filter(Note.eleve_id == eleve_id)
    return [_to_out(n) for n in q.order_by(Note.id.desc()).all()]

@router.post("", response_model=NoteOut, status_code=status.HTTP_201_CREATED)
def create_note(payload: NoteCreate, db: Session = Depends(get_db)):
    if not db.query(Eleve).filter(Eleve.id == payload.eleve_id).first():
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Élève introuvable")
    if not db.query(Matiere).filter(Matiere.id == payload.matiere_id).first():
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Matière introuvable")
    if db.query(Note).filter(Note.eleve_id == payload.eleve_id, Note.matiere_id == payload.matiere_id).first():
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Note déjà saisie pour cette matière")
    n = Note(eleve_id=payload.eleve_id, matiere_id=payload.matiere_id, valeur=payload.valeur, date=payload.date)
    db.add(n)
    db.commit()
    db.refresh(n)
    return _to_out(n)

@router.put("/{note_id}", response_model=NoteOut)
def update_note(note_id: int, payload: NoteUpdate, db: Session = Depends(get_db)):
    n = db.query(Note).options(joinedload(Note.eleve), joinedload(Note.matiere)).filter(Note.id == note_id).first()
    if not n:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Note introuvable")
    n.valeur = payload.valeur
    if payload.date is not None:
        n.date = payload.date
    db.commit()
    db.refresh(n)
    return _to_out(n)

@router.delete("/{note_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_note(note_id: int, db: Session = Depends(get_db)):
    n = db.query(Note).filter(Note.id == note_id).first()
    if not n:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Note introuvable")
    db.delete(n)
    db.commit()
    return None
