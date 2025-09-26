import React, { useEffect, useState } from 'react';
import axios from 'axios';
import EmployeeForm from './components/EmployeeForm';
import { getBasicAuthHeader } from '../session';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 10000,
});

const statusLabel = {
  WORKING: '근무중',
  AWAY: '자리비움',
  OUT_ON_BUSINESS: '외근',
  OFF_WORK: '퇴근',
};

export default function SettingsApp() {
  const [me, setMe] = useState(null);
  const [statusOptions, setStatusOptions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError]   = useState('');
  const [ok, setOk]         = useState('');

  const loadOptions = async () => {
    try {
      const res = await api.get('/employee-status-options');
      const opts = res.data?.options ?? [];
      setStatusOptions(opts.map(o => (typeof o === 'string' ? o : o.value)));
    } catch {
      setError('상태 옵션을 불러오지 못했습니다.');
    }
  };

  const loadMe = async () => {
    setLoading(true); setError(''); setOk('');
    try {
      const res = await api.get('/employees/me', { headers: { ...getBasicAuthHeader() } });
      setMe(res.data);
    } catch (e) {
      setError(e.response?.data?.detail || '인증이 필요합니다. 아래 폼에서 재인증 후 다시 시도하세요.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOptions();
    loadMe();
  }, []);

  return (
    <div>
      <h1>프로필 설정</h1>
      <ReAuth onSuccess={loadMe} />
      {loading && <p>로딩 중…</p>}
      {error && <p className="error">{error}</p>}
      {ok && <p className="success">{ok}</p>}

      {me && (
        <>
          <section className="form-section">
            <h2>내 정보</h2>
            <p><b>사번</b> {me.emp_no}</p>
            <p><b>이름</b> {me.name}</p>
            <p><b>이메일</b> {me.email}</p>
            <p><b>휴대폰</b> {me.mobile}</p>
            <p><b>상태</b> {me.status?.status ? (statusLabel[me.status.status] ?? me.status.status) : '-'}</p>
          </section>

          <EmployeeForm
            employee={me}
            statusOptions={statusOptions}
            onSubmit={async (payload) => {
              setLoading(true)
            }}
          />
        </>
      )}
    </div>
  );
}

function ReAuth({ onSuccess }) {
  const [loginId, setLoginId] = useState('');
  const [password, setPassword] = useState('');
  const [msg, setMsg] = useState('');

  const save = (e) => {
    e.preventDefault();
    const token = btoa(`${loginId}:${password}`);
    localStorage.setItem('basicCreds', token);
    setMsg('자격 정보가 저장되었습니다.');
    onSuccess?.();
  };

  return (
    <form onSubmit={save} style={{ maxWidth: 420, marginBottom: 16 }}>
      <h3>설정 페이지 재인증</h3>
      <div className="form-group">
        <label>아이디</label>
        <input value={loginId} onChange={e=>setLoginId(e.target.value)} />
      </div>
      <div className="form-group">
        <label>비밀번호</label>
        <input type="password" value={password} onChange={e=>setPassword(e.target.value)} />
      </div>
      <button type="submit">저장</button>
      {msg && <p className="success" style={{marginTop:8}}>{msg}</p>}
    </form>
  );
}