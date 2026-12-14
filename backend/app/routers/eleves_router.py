import math
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session, joinedload
from ..auth import get_current_admin
from ..database import get_db
from ..models import Classe, Eleve
from ..schemas import EleveCreate, EleveOut, ElevePaginatedOut, EleveUpdate, ReleveLigne, ReleveOut

router = APIRouter(prefix="/eleves", tags=["Élèves"], dependencies=[Depends(get_current_admin)])

def _to_out(e: Eleve) -> EleveOut:
    return EleveOut(
        id=e.id,
        matricule=e.matricule,
        nom=e.nom,
        prenom=e.prenom,
        date_naissance=e.date_naissance,
        sexe=e.sexe,
        classe_id=e.classe_id,
        classe_nom=e.classe.nom if e.classe else None,
    )

@router.get("", response_model=ElevePaginatedOut)
def list_eleves(
    classe_id: Optional[int] = Query(default=None),
    q: Optional[str] = Query(default=None),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=10, ge=1, le=100),
    db: Session = Depends(get_db),
):
    query = db.query(Eleve).options(joinedload(Eleve.classe))
    if classe_id is not None:
        query = query.filter(Eleve.classe_id == classe_id)
    if q and q.strip():
        p = f"%{q.strip()}%"
        query = query.filter((Eleve.nom.ilike(p)) | (Eleve.prenom.ilike(p)) | (Eleve.matricule.ilike(p)))
    total = query.count()
    total_pages = max(1, math.ceil(total / page_size)) if total > 0 else 1
    safe_page = min(page, total_pages)
    items = query.order_by(Eleve.nom.asc()).offset((safe_page - 1) * page_size).limit(page_size).all()
    return ElevePaginatedOut(
        items=[_to_out(e) for e in items],
        total=total,
        page=safe_page,
        page_size=page_size,
        total_pages=total_pages,
    )

@router.post("", response_model=EleveOut, status_code=status.HTTP_201_CREATED)
def create_eleve(payload: EleveCreate, db: Session = Depends(get_db)):
    if not db.query(Classe).filter(Classe.id == payload.classe_id).first():
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Classe introuvable")
    mat = payload.matricule.strip()
    if db.query(Eleve).filter(Eleve.matricule == mat).first():
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Matricule déjà utilisé")
    e = Eleve(
        matricule=mat,
        nom=payload.nom.strip(),
        prenom=payload.prenom.strip(),
        date_naissance=payload.date_naissance,
        sexe=payload.sexe.strip(),
        classe_id=payload.classe_id,
    )
    db.add(e)
    db.commit()
    db.refresh(e)
    return _to_out(e)

@router.get("/{eleve_id}", response_model=EleveOut)
def get_eleve(eleve_id: int, db: Session = Depends(get_db)):
    e = db.query(Eleve).options(joinedload(Eleve.classe)).filter(Eleve.id == eleve_id).first()
    if not e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Élève introuvable")
    return _to_out(e)

@router.put("/{eleve_id}", response_model=EleveOut)
def update_eleve(eleve_id: int, payload: EleveUpdate, db: Session = Depends(get_db)):
    e = db.query(Eleve).filter(Eleve.id == eleve_id).first()
    if not e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Élève introuvable")
    if not db.query(Classe).filter(Classe.id == payload.classe_id).first():
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Classe introuvable")
    mat = payload.matricule.strip()
    if db.query(Eleve).filter(Eleve.matricule == mat, Eleve.id != eleve_id).first():
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Matricule déjà utilisé")
    e.matricule = mat
    e.nom = payload.nom.strip()
    e.prenom = payload.prenom.strip()
    e.date_naissance = payload.date_naissance
    e.sexe = payload.sexe.strip()
    e.classe_id = payload.classe_id
    db.commit()
    db.refresh(e)
    return _to_out(e)

@router.delete("/{eleve_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_eleve(eleve_id: int, db: Session = Depends(get_db)):
    e = db.query(Eleve).filter(Eleve.id == eleve_id).first()
    if not e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Élève introuvable")
    db.delete(e)
    db.commit()
    return None

@router.get("/{eleve_id}/releve", response_model=ReleveOut)
def get_releve(eleve_id: int, db: Session = Depends(get_db)):
    e = db.query(Eleve).options(joinedload(Eleve.classe), joinedload(Eleve.notes)).filter(Eleve.id == eleve_id).first()
    if not e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Élève introuvable")
    lignes: List[ReleveLigne] = []
    total_pts = 0.0
    total_coeff = 0.0
    for n in e.notes:
        c = float(n.matiere.coefficient)
        v = float(n.valeur)
        pts = round(v * c, 2)
        total_pts += v * c
        total_coeff += c
        lignes.append(
            ReleveLigne(
                note_id=n.id,
                matiere_id=n.matiere_id,
                matiere_nom=n.matiere.nom,
                coefficient=c,
                valeur=v,
                date=n.date,
                points_ponderes=pts,
            )
        )
    moy = round(total_pts / total_coeff, 2) if total_coeff > 0 else None
    return ReleveOut(
        eleve_id=e.id,
        matricule=e.matricule,
        nom=e.nom,
        prenom=e.prenom,
        classe_nom=e.classe.nom if e.classe else "",
        notes=lignes,
        somme_coefficients=round(total_coeff, 2),
        moyenne_ponderee=moy,
    )
