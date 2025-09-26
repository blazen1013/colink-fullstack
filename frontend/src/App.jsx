import React from 'react';
import { Routes, Route, Navigate, Link, Outlet, useNavigate } from 'react-router-dom';
import Screen from './ui/Screen.jsx';
import SettingsApp from './settings/SettingsApp.jsx';
import Login from './auth/Login.jsx';
import ProtectedRoute from './auth/ProtectedRoute.jsx';

// 기존 페이지(공지/캘린더/프로필)들이 있다면 import 후 라우트에 추가하면 됩니다.

function DashboardLayout() {
  const navigate = useNavigate();
  const logout = () => {
    localStorage.removeItem('token');       // JWT
    localStorage.removeItem('basicCreds');  // 설정창 Basic
    navigate('/');
  };
  return (
    <div className="layout">
      <aside className="sidebar">
        <h2 style={{margin:"0 0 1rem"}}>Colink</h2>
        <nav style={{display:"grid", gap:".5rem"}}>
          <Link to="/dashboard">메인</Link>
          <Link to="/dashboard/settings">설정</Link>
        </nav>
      </aside>
      <main>
        <div className="topbar">
          <div>대시보드</div>
          <button className="secondary" onClick={logout}>로그아웃</button>
        </div>
        <div className="content">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route path="/dashboard" element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
        <Route index element={<Screen />} />
        <Route path="settings" element={<SettingsApp />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}