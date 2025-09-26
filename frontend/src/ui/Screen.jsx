import React from 'react';
import './style.css';

export default function Screen() {
  return (
    <div className="screen">
      <div className="UI">
        <div className="rectangle" />
        <div className="div" />
        <div className="rectangle-2" />
        <div className="rectangle-3" />
      </div>
      <div style={{position:'absolute', left:320, top:80}}>
        <h2>대시보드(임시 목업)</h2>
        <p>좌측 메뉴에서 <b>설정</b>으로 이동해 내 정보를 수정하세요.</p>
      </div>
    </div>
  );
}