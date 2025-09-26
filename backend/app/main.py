# main.py (backend entry)
from datetime import datetime
from typing import Optional
from fastapi import Depends, FastAPI, HTTPException, status
from fastapi.security import HTTPBasic, HTTPBasicCredentials
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from app import crud, schemas
from app.config import get_settings
from app.database import engine, get_db
from app.models import Base, EmployeeStatusEnum

settings = get_settings()
Base.metadata.create_all(bind=engine)

app = FastAPI(title=settings.app_name)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

security = HTTPBasic()

def _latest_status(employee) -> Optional[schemas.EmployeeStatusResponse]:
    if not getattr(employee, "statuses", None):
        return None
    status_record = max(
        employee.statuses,
        key=lambda s: getattr(s, "updated_at", None) or datetime.min,
    )
    return schemas.EmployeeStatusResponse.model_validate(status_record)

@app.get("/health")
def health_check():
    return {"status": "ok"}

def _get_current_member(
    credentials: HTTPBasicCredentials = Depends(security),
    db: Session = Depends(get_db),
):
    try:
        member = crud.authenticate_member(db, credentials.username, credentials.password)
    except crud.InvalidCredentialsError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authentication credentials",
            headers={"WWW-Authenticate": "Basic"},
        ) from None

    if member.emp_id is None:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="No employee is associated with this account",
        )
    return member

@app.get("/employees/me", response_model=schemas.EmployeeResponse)
def read_current_employee(
    current_member=Depends(_get_current_member),
    db: Session = Depends(get_db),
):
    employee = crud.get_employee(db, current_member.emp_id)
    return schemas.EmployeeResponse(
        emp_id=employee.emp_id,
        emp_no=employee.emp_no,
        dept_id=employee.dept_id,
        role_id=employee.role_id,
        name=employee.name,
        email=employee.email,
        mobile=employee.mobile,
        status=_latest_status(employee),
    )

@app.put("/employees/me", response_model=schemas.EmployeeResponse)
def update_current_employee(
    payload: schemas.EmployeeUpdate,
    current_member=Depends(_get_current_member),
    db: Session = Depends(get_db),
):
    try:
        employee = crud.update_employee_profile(
            db,
            current_member.emp_id,
            name=payload.name,
            email=payload.email,
            mobile=payload.mobile,
            status=payload.status,
            password=payload.password,
        )
    except crud.EmployeeNotFoundError as exc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(exc))
    except crud.MemberNotFoundError as exc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(exc))
    return schemas.EmployeeResponse(
        emp_id=employee.emp_id,
        emp_no=employee.emp_no,
        dept_id=employee.dept_id,
        role_id=employee.role_id,
        name=employee.name,
        email=employee.email,
        mobile=employee.mobile,
        status=_latest_status(employee),
    )

@app.get("/employee-status-options")
def get_status_options():
    options = [
        {"value": e.value if hasattr(e, "value") else str(e), "label": e.name}
        for e in EmployeeStatusEnum
    ]
    return {"options": options}