export function setBasicCredentials(loginId, password) {
  const token = btoa(`${loginId}:${password}`);
  localStorage.setItem('basicCreds', token);
}
export function clearBasicCredentials() {
  localStorage.removeItem('basicCreds');
}
export function getBasicAuthHeader() {
  const token = localStorage.getItem('basicCreds');
  return token ? { Authorization: `Basic ${token}` } : {};
}
export function hasSession() {
  // JWT 토큰 보유 여부로 보호 라우팅 판단 (기존 로직 유지)
  return !!localStorage.getItem('token');
}