from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from ..auth import get_current_admin
from ..database import get_db
from ..models import Classe, Eleve, Matiere
from ..schemas import StatsResponse

router = APIRouter(prefix="/stats", tags=["Tableau de bord"], dependencies=[Depends(get_current_admin)])

@router.get("", response_model=StatsResponse)
def get_stats(db: Session = Depends(get_db)):
    return StatsResponse(
        total_eleves=db.query(Eleve).count(),
        total_classes=db.query(Classe).count(),
        total_matieres=db.query(Matiere).count(),
    )
