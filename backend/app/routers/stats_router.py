from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from ..auth import get_current_admin
from ..database import get_db
from ..models import Classe, Eleve, Matiere, Note
from ..schemas import StatsResponse

router = APIRouter(prefix="/stats", tags=["Tableau de bord"], dependencies=[Depends(get_current_admin)])

@router.get("", response_model=StatsResponse)
def get_stats(db: Session = Depends(get_db)):
    total_eleves = db.query(Eleve).count()
    total_classes = db.query(Classe).count()
    total_matieres = db.query(Matiere).count()

    rows = (
        db.query(Note.valeur, Matiere.coefficient)
        .join(Matiere, Note.matiere_id == Matiere.id)
        .all()
    )

    somme_ponderee = sum(float(valeur) * float(coeff) for valeur, coeff in rows)
    somme_coefficients = sum(float(coeff) for _, coeff in rows)

    moyenne_generale = (
        round(somme_ponderee / somme_coefficients, 2)
        if somme_coefficients > 0
        else None
    )

    return StatsResponse(
        total_eleves=total_eleves,
        total_classes=total_classes,
        total_matieres=total_matieres,
        moyenne_generale=moyenne_generale,
    )
