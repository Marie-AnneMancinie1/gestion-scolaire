# Collège Horizon — Application de Gestion Scolaire

## Équipe
- Backend : **TREJUSTE Marie-Anne Mancinie** (`TREM00530600`)
- Frontend : **JEAN Anderson** (`JEAA02033000`)

## Identifiants administrateur de test
- Courriel : `admin@college-horizon.edu`
- Mot de passe : `AdminHorizon2026!`

## Lancement du Backend (`http://localhost:8000/docs`)
\`\`\`bash
cd backend
python -m venv .venv
source .venv/Scripts/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
\`\`\`

## Lancement du Frontend (`http://localhost:3000`)
\`\`\`bash
cd frontend
npm install
cp .env.example .env.local
npm run dev
\`\`\`
