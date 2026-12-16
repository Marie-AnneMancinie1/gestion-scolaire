from datetime import date
from typing import List, Optional
from pydantic import BaseModel, ConfigDict, EmailStr, Field

class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=1)

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"

class StatsResponse(BaseModel):
    total_eleves: int
    total_classes: int
    total_matieres: int
    moyenne_generale: Optional[float] = None

class ClasseBase(BaseModel):
    nom: str = Field(..., min_length=1, max_length=100)
    annee_scolaire: str = Field(..., min_length=4, max_length=50)

class ClasseCreate(ClasseBase):
    pass

class ClasseUpdate(ClasseBase):
    pass

class ClasseOut(ClasseBase):
    model_config = ConfigDict(from_attributes=True)
    id: int

class EleveBase(BaseModel):
    matricule: str = Field(..., min_length=1, max_length=50)
    nom: str = Field(..., min_length=1, max_length=100)
    prenom: str = Field(..., min_length=1, max_length=100)
    date_naissance: date
    sexe: str = Field(..., min_length=1, max_length=20)
    classe_id: int = Field(..., gt=0)

class EleveCreate(EleveBase):
    pass

class EleveUpdate(EleveBase):
    pass

class EleveOut(EleveBase):
    model_config = ConfigDict(from_attributes=True)
    id: int
    classe_nom: Optional[str] = None

class ElevePaginatedOut(BaseModel):
    items: List[EleveOut]
    total: int
    page: int
    page_size: int
    total_pages: int

class MatiereBase(BaseModel):
    nom: str = Field(..., min_length=1, max_length=100)
    coefficient: float = Field(..., gt=0, le=50)

class MatiereCreate(MatiereBase):
    pass

class MatiereUpdate(MatiereBase):
    pass

class MatiereOut(MatiereBase):
    model_config = ConfigDict(from_attributes=True)
    id: int

class NoteCreate(BaseModel):
    eleve_id: int = Field(..., gt=0)
    matiere_id: int = Field(..., gt=0)
    valeur: float = Field(..., ge=0, le=100)
    date: date

class NoteUpdate(BaseModel):
    valeur: float = Field(..., ge=0, le=100)
    date: Optional[date] = None

class NoteOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    eleve_id: int
    matiere_id: int
    valeur: float
    date: date
    eleve_nom_complet: Optional[str] = None
    matiere_nom: Optional[str] = None

class ReleveLigne(BaseModel):
    note_id: int
    matiere_id: int
    matiere_nom: str
    coefficient: float
    valeur: float
    date: date
    points_ponderes: float

class ReleveOut(BaseModel):
    eleve_id: int
    matricule: str
    nom: str
    prenom: str
    classe_nom: str
    notes: List[ReleveLigne]
    somme_coefficients: float
    moyenne_ponderee: Optional[float] = None
