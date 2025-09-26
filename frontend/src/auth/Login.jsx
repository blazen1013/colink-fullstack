import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    // 여기서는 기존 백엔드(JWT 발급) 엔드포인트를 그대로 사용하세요.
    // 예: const res = await fetch('http://localhost:8000/login', { ... });
    // 데모용으로 토큰만 저장합니다.
    if (!username || !password) return setError('아이디/비밀번호를 입력하세요.');
    localStorage.setItem('token', 'demo-token'); // 실제로는 res.token 저장
    navigate('/dashboard');
  };

  return (
    <div className="content" style={{maxWidth:420}}>
      <h1>로그인</h1>
      <form onSubmit={submit}>
        <div className="form-group">
          <label>아이디</label>
          <input value={username} onChange={(e)=>setUsername(e.target.value)} />
        </div>
        <div className="form-group">
          <label>비밀번호</label>
          <input type="password" value={password} onChange={(e)=>setPassword(e.target.value)} />
        </div>
        {error && <p className="error">{error}</p>}
        <button type="submit">로그인</button>
      </form>
    </div>
  );
}