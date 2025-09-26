import { useEffect, useState } from 'react';
import PropTypes from 'prop-types';

const label = {
  WORKING: '근무중',
  AWAY: '자리비움',
  OUT_ON_BUSINESS: '외근',
  OFF_WORK: '퇴근',
};

export default function EmployeeForm({ employee, statusOptions, onSubmit }) {
  const [form, setForm] = useState({ name:'', email:'', mobile:'', status:'', password:'' });

  useEffect(() => {
    if (!employee) return;
    setForm({
      name: employee.name,
      email: employee.email,
      mobile: employee.mobile,
      status: employee.status?.status ?? '',
      password: ''
    });
  }, [employee]);

  const change = (e) => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  const submit = (e) => {
    e.preventDefault();
    onSubmit({
      name: form.name,
      email: form.email,
      mobile: form.mobile,
      status: form.status || null,
      password: form.password || null,
    });
  };

  return (
    <section className="form-section">
      <h2>내 정보 수정</h2>
      <form onSubmit={submit}>
        <div className="form-group">
          <label>이름</label>
          <input name="name" value={form.name} onChange={change} required />
        </div>
        <div className="form-group">
          <label>이메일</label>
          <input type="email" name="email" value={form.email} onChange={change} required />
        </div>
        <div className="form-group">
          <label>휴대폰</label>
          <input name="mobile" value={form.mobile} onChange={change} required />
        </div>
        <div className="form-group">
          <label>상태</label>
          <select name="status" value={form.status} onChange={change}>
            <option value="">선택 안 함</option>
            {statusOptions.map(opt => <option key={opt} value={opt}>{label[opt] ?? opt}</option>)}
          </select>
        </div>
        <div className="form-group">
          <label>새 비밀번호(옵션)</label>
          <input type="password" name="password" value={form.password} onChange={change} minLength={8} placeholder="8자 이상" />
        </div>
        <button type="submit">저장</button>
      </form>
    </section>
  );
}

EmployeeForm.propTypes = {
  employee: PropTypes.object,
  statusOptions: PropTypes.arrayOf(PropTypes.string).isRequired,
  onSubmit: PropTypes.func.isRequired,
};