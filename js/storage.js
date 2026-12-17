const getData = key => JSON.parse(localStorage.getItem(key)) || [];
const saveData = (key, data) => localStorage.setItem(key, JSON.stringify(data));
if (!localStorage.getItem('courses')) {
  saveData('courses', [
    {id:1, code:'BCA101', name:'Bachelor of Computer Applications', teacher:'Dr. Sharma'},
    {id:2, code:'BBA101', name:'Business Administration', teacher:'Prof. Mehta'}
  ]);
}
