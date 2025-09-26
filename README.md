# Colink Fullstack (No venv included)

백엔드(FastAPI) + 프론트엔드(React Vite) 통합본입니다. 가상환경(venv)은 포함하지 않았습니다.

## Backend
```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```
- `backend/.env`의 `database_url`을 기존 MySQL과 동일하게 유지합니다.

## Frontend
```bash
cd frontend
npm i
npm run dev
```
- `.env`의 `VITE_API_BASE_URL`이 `http://localhost:8000`로 설정되어 있습니다.
- 로그인 성공 후 `/dashboard` → 좌측 메뉴 **설정**에서 설정창 접근
- 설정창은 Basic 인증(재인증)으로 `/employees/me`, `/employee-status-options` 호출
