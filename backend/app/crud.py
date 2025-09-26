# app/crud.py
from datetime import datetime
from typing import List, Optional
from passlib.context import CryptContext
from sqlalchemy import select
from sqlalchemy.orm import Session
from .models import Employee, EmployeeStatus, EmployeeStatusEnum, Member

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

class EmployeeNotFoundError(Exception): ...
class MemberNotFoundError(Exception): ...
class InvalidCredentialsError(Exception): ...

def _get_employee(db: Session, emp_id: int) -> Employee:
    employee = db.get(Employee, emp_id)
    if not employee:
        raise EmployeeNotFoundError(f"Employee {emp_id} not found")
    return employee

def _get_member_by_employee(db: Session, emp_id: int) -> Member:
    stmt = select(Member).where(Member.emp_id == emp_id)
    result = db.execute(stmt).scalar_one_or_none()
    if not result:
        raise MemberNotFoundError(f"Member for employee {emp_id} not found")
    return result

def list_employees(db: Session) -> List[Employee]:
    stmt = select(Employee).order_by(Employee.emp_id)
    return list(db.execute(stmt).scalars().all())

def get_employee(db: Session, emp_id: int) -> Employee:
    return _get_employee(db, emp_id)

def get_member_by_login_id(db: Session, login_id: str) -> Member:
    stmt = select(Member).where(Member.login_id == login_id)
    member = db.execute(stmt).scalar_one_or_none()
    if not member:
        raise MemberNotFoundError(f"Member with login_id {login_id} not found")
    return member

def verify_password(plain_password: str, stored_password: str) -> bool:
    try:
        if isinstance(stored_password, str) and stored_password.startswith("$2") and len(stored_password) >= 50:
            return pwd_context.verify(plain_password, stored_password)
        return plain_password == stored_password
    except Exception:
        return False

def authenticate_member(db: Session, login_id: str, password: str) -> Member:
    try:
        member = get_member_by_login_id(db, login_id)
    except MemberNotFoundError as exc:
        raise InvalidCredentialsError("Invalid login credentials") from exc
    if not verify_password(password, member.password_hash):
        raise InvalidCredentialsError("Invalid login credentials")
    return member

def update_employee_profile(
    db: Session,
    emp_id: int,
    *,
    name: Optional[str] = None,
    email: Optional[str] = None,
    mobile: Optional[str] = None,
    status: Optional[EmployeeStatusEnum] = None,
    password: Optional[str] = None,
) -> Employee:
    employee = _get_employee(db, emp_id)
    if name is not None: employee.name = name
    if email is not None: employee.email = email
    if mobile is not None: employee.mobile = mobile

    if status is not None:
        status_record = db.execute(select(EmployeeStatus).where(EmployeeStatus.emp_id == emp_id)).scalar_one_or_none()
        if status_record:
            status_record.status = status
            if hasattr(status_record, "updated_at"):
                setattr(status_record, "updated_at", datetime.utcnow())
        else:
            db.add(EmployeeStatus(emp_id=emp_id, status=status))

    if password is not None:
        member = _get_member_by_employee(db, emp_id)
        member.password_hash = password  # 평문/해시 모두 허용

    db.add(employee)
    db.commit()
    db.refresh(employee)
    return employee