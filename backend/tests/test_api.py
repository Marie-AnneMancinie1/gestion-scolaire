import os
from datetime import date
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

os.environ["DATABASE_URL"] = "sqlite:///./test_horizon.db"
os.environ["ADMIN_EMAIL"] = "admin@college-horizon.edu"
os.environ["ADMIN_PASSWORD"] = "AdminHorizon2026!"

from app.database import Base, get_db  # noqa: E402
from app.main import app, seed_admin  # noqa: E402

engine = create_engine("sqlite:///./test_horizon.db", connect_args={"check_same_thread": False})
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def override_get_db():
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()

@pytest.fixture(autouse=True)
def setup_db():
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    db = TestingSessionLocal()
    seed_admin(db)
    db.close()
    app.dependency_overrides[get_db] = override_get_db
    yield
    Base.metadata.drop_all(bind=engine)

client = TestClient(app)

def test_auth_and_releve():
    assert client.get("/stats").status_code == 401
    login = client.post("/auth/login", json={"email": "admin@college-horizon.edu", "password": "AdminHorizon2026!"})
    assert login.status_code == 200
    headers = {"Authorization": f"Bearer {login.json()['access_token']}"}

    c = client.post("/classes", json={"nom": "7e année A", "annee_scolaire": "2026-2027"}, headers=headers).json()
    e = client.post(
        "/eleves",
        json={"matricule": "M001", "nom": "Martin", "prenom": "Léa", "date_naissance": "2013-03-10", "sexe": "F", "classe_id": c["id"]},
        headers=headers,
    ).json()
    m1 = client.post("/matieres", json={"nom": "Mathématiques", "coefficient": 3}, headers=headers).json()
    m2 = client.post("/matieres", json={"nom": "Français", "coefficient": 2}, headers=headers).json()

    client.post("/notes", json={"eleve_id": e["id"], "matiere_id": m1["id"], "valeur": 80, "date": str(date.today())}, headers=headers)
    client.post("/notes", json={"eleve_id": e["id"], "matiere_id": m2["id"], "valeur": 90, "date": str(date.today())}, headers=headers)

    rel = client.get(f"/eleves/{e['id']}/releve", headers=headers)
    assert rel.status_code == 200
    assert rel.json()["moyenne_ponderee"] == 84.0
