from datetime import date
from sqlalchemy import CheckConstraint, Column, Date, Float, ForeignKey, Integer, String, UniqueConstraint
from sqlalchemy.orm import relationship
from .database import Base

class Utilisateur(Base):
    __tablename__ = "utilisateurs"
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), unique=True, nullable=False, index=True)
    mot_de_passe_hache = Column(String(255), nullable=False)

class Classe(Base):
    __tablename__ = "classes"
    id = Column(Integer, primary_key=True, index=True)
    nom = Column(String(100), unique=True, nullable=False, index=True)
    annee_scolaire = Column(String(50), nullable=False)
    eleves = relationship("Eleve", back_populates="classe")

class Eleve(Base):
    __tablename__ = "eleves"
    id = Column(Integer, primary_key=True, index=True)
    matricule = Column(String(50), unique=True, nullable=False, index=True)
    nom = Column(String(100), nullable=False)
    prenom = Column(String(100), nullable=False)
    date_naissance = Column(Date, nullable=False)
    sexe = Column(String(20), nullable=False)
    classe_id = Column(Integer, ForeignKey("classes.id", ondelete="RESTRICT"), nullable=False)
    classe = relationship("Classe", back_populates="eleves")
    notes = relationship("Note", back_populates="eleve", cascade="all, delete-orphan")

class Matiere(Base):
    __tablename__ = "matieres"
    id = Column(Integer, primary_key=True, index=True)
    nom = Column(String(100), unique=True, nullable=False, index=True)
    coefficient = Column(Float, nullable=False)
    __table_args__ = (CheckConstraint("coefficient > 0", name="ck_coeff_positif"),)
    notes = relationship("Note", back_populates="matiere", cascade="all, delete-orphan")

class Note(Base):
    __tablename__ = "notes"
    id = Column(Integer, primary_key=True, index=True)
    eleve_id = Column(Integer, ForeignKey("eleves.id", ondelete="CASCADE"), nullable=False)
    matiere_id = Column(Integer, ForeignKey("matieres.id", ondelete="CASCADE"), nullable=False)
    valeur = Column(Float, nullable=False)
    date = Column(Date, nullable=False, default=date.today)
    __table_args__ = (
        CheckConstraint("valeur >= 0 AND valeur <= 100", name="ck_note_0_100"),
        UniqueConstraint("eleve_id", "matiere_id", name="uq_eleve_matiere"),
    )
    eleve = relationship("Eleve", back_populates="notes")
    matiere = relationship("Matiere", back_populates="notes")
