const USERS = [
  {username:'admin', password:'admin123', role:'admin'},
  {username:'teacher', password:'teacher123', role:'teacher'},
  {username:'student', password:'student123', role:'student'}
];
function login(u, p) {
  const user = USERS.find(x => x.username === u && x.password === p);
  if (!user) return false;
  sessionStorage.setItem('user', JSON.stringify(user));
  location.href = 'dashboard.html';
  return true;
}
function currentUser() { return JSON.parse(sessionStorage.getItem('user')); }
function requireLogin() { if (!currentUser()) location.href = 'index.html'; }
function logout() { sessionStorage.clear(); location.href = 'index.html'; }
