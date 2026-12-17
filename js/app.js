requireLogin();
const user = currentUser();
const $ = id => document.getElementById(id);
$('who').textContent = user.username + ' (' + user.role + ')';
if (user.role !== 'admin') document.querySelectorAll('.admin-only').forEach(e => e.classList.add('hidden-role'));
$('logout').onclick = logout;
$('theme').onclick = () => { document.body.classList.toggle('dark'); localStorage.setItem('dark', document.body.classList.contains('dark')); };
if (localStorage.getItem('dark') === 'true') document.body.classList.add('dark');

document.querySelectorAll('.sidebar a[data-sec]').forEach(a => a.onclick = e => {
  e.preventDefault();
  document.querySelectorAll('main section').forEach(s => s.hidden = true);
  $(a.dataset.sec).hidden = false;
  document.querySelectorAll('.sidebar a').forEach(x => x.classList.remove('active'));
  a.classList.add('active');
  renderAll();
});

function renderAll() { renderStudents(); renderCourses(); renderMarks(); renderHome(); loadAttendance(); }
function renderHome() {
  $('cStudents').textContent = getData('students').length;
  $('cCourses').textContent = getData('courses').length;
  $('cMarks').textContent = getData('marks').length;
}

// Students
function renderStudents() {
  const courses = getData('courses');
  $('sCourse').innerHTML = courses.map(c => `<option>${c.code}</option>`).join('');
  const q = $('search').value.toLowerCase();
  const list = getData('students').filter(s => (s.name + s.roll).toLowerCase().includes(q));
  $('studentBody').innerHTML = list.map(s => `<tr><td>${s.roll}</td><td>${s.name}</td><td>${s.course}</td><td>${s.email}</td>
   <td class="admin-only ${user.role!=='admin'?'hidden-role':''}"><button onclick="editStudent(${s.id})">Edit</button> <button class="del" onclick="delStudent(${s.id})">Delete</button></td></tr>`).join('');
  $('mStudent').innerHTML = getData('students').map(s => `<option value="${s.id}">${s.roll} - ${s.name}</option>`).join('');
}
$('search').oninput = renderStudents;
$('studentForm').onsubmit = e => {
  e.preventDefault();
  let students = getData('students');
  const id = $('sId').value;
  if (students.some(s => s.roll === $('sRoll').value && String(s.id) !== id)) return alert('Roll number already exists');
  const rec = {id: id ? Number(id) : Date.now(), name: $('sName').value, roll: $('sRoll').value, course: $('sCourse').value, email: $('sEmail').value};
  students = id ? students.map(s => s.id == id ? rec : s) : [...students, rec];
  saveData('students', students);
  e.target.reset(); $('sId').value = '';
  renderAll();
};
function editStudent(id) {
  const s = getData('students').find(x => x.id === id);
  $('sId').value = s.id; $('sName').value = s.name; $('sRoll').value = s.roll; $('sCourse').value = s.course; $('sEmail').value = s.email;
}
function delStudent(id) {
  if (confirm('Delete this student?')) { saveData('students', getData('students').filter(s => s.id !== id)); renderAll(); }
}
$('exportCsv').onclick = () => {
  const rows = [['Roll','Name','Course','Email'], ...getData('students').map(s => [s.roll, s.name, s.course, s.email])];
  const blob = new Blob([rows.map(r => r.join(',')).join('\n')], {type:'text/csv'});
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'students.csv'; a.click();
};

// Courses
function renderCourses() {
  $('courseBody').innerHTML = getData('courses').map(c => `<tr><td>${c.code}</td><td>${c.name}</td><td>${c.teacher}</td>
   <td class="admin-only ${user.role!=='admin'?'hidden-role':''}"><button class="del" onclick="delCourse(${c.id})">Delete</button></td></tr>`).join('');
}
$('courseForm').onsubmit = e => {
  e.preventDefault();
  const c = getData('courses');
  c.push({id: Date.now(), code: $('cCode').value, name: $('cName').value, teacher: $('cTeacher').value});
  saveData('courses', c); e.target.reset(); renderAll();
};
function delCourse(id) { saveData('courses', getData('courses').filter(c => c.id !== id)); renderAll(); }

// Attendance
$('attDate').valueAsDate = new Date();
function loadAttendance() {
  const att = JSON.parse(localStorage.getItem('attendance') || '{}')[$('attDate').value] || {};
  $('attBody').innerHTML = getData('students').map(s => `<tr><td>${s.roll}</td><td>${s.name}</td>
   <td><input type="checkbox" data-id="${s.id}" ${att[s.id] ? 'checked' : ''} ${user.role==='student'?'disabled':''}></td></tr>`).join('');
}
$('loadAtt').onclick = loadAttendance;
$('saveAtt').onclick = () => {
  if (user.role === 'student') return alert('Students cannot mark attendance');
  const all = JSON.parse(localStorage.getItem('attendance') || '{}');
  all[$('attDate').value] = {};
  document.querySelectorAll('#attBody input').forEach(i => all[$('attDate').value][i.dataset.id] = i.checked);
  localStorage.setItem('attendance', JSON.stringify(all));
  alert('Attendance saved');
};

// Marks
const grade = p => p >= 90 ? 'A+' : p >= 75 ? 'A' : p >= 60 ? 'B' : p >= 40 ? 'C' : 'F';
function renderMarks() {
  const students = getData('students');
  $('markBody').innerHTML = getData('marks').map(m => {
    const s = students.find(x => x.id == m.studentId);
    const p = (m.obtained / m.total * 100).toFixed(1);
    return `<tr><td>${s ? s.name : 'Deleted'}</td><td>${m.subject}</td><td>${m.obtained}/${m.total}</td><td>${p}</td><td>${grade(p)}</td></tr>`;
  }).join('');
}
$('markForm').onsubmit = e => {
  e.preventDefault();
  if (user.role === 'student') return alert('Students cannot add marks');
  if (+$('mObtained').value > +$('mTotal').value) return alert('Obtained cannot exceed total');
  const m = getData('marks');
  m.push({studentId: $('mStudent').value, subject: $('mSubject').value, obtained: +$('mObtained').value, total: +$('mTotal').value});
  saveData('marks', m); renderAll();
};
renderAll();
