// =======================
// Tab Functionality
// =======================
const tabs=document.querySelectorAll('.tab-btn');
const contents=document.querySelectorAll('.tab-content');
tabs.forEach(tab=>{tab.addEventListener('click',()=>{
    tabs.forEach(t=>t.classList.remove('active'));
    tab.classList.add('active');
    contents.forEach(c=>c.classList.remove('active'));
    document.getElementById(tab.dataset.tab).classList.add('active');
})});

// =======================
// Data
// =======================
let students=[{id:"S101",name:"Teja",attended:0},{id:"S102",name:"Anita",attended:0},{id:"S103",name:"Ramesh",attended:0},{id:"S104",name:"Priya",attended:0}];
let attendanceLog={}; // date: [studentIds]

// =======================
// Initialize Date input (max today)
// =======================
const dateInput=document.getElementById('attendance-date');
let today=new Date().toISOString().split('T')[0];
dateInput.max=today;
dateInput.value=today;

// =======================
// Render Students for Attendance
// =======================
function renderAttendanceStudents(){
    const list=document.getElementById('student-list');
    const selectedDate=dateInput.value;
    const marked=attendanceLog[selectedDate]||[];
    list.innerHTML=students.map(s=>`<li>${s.name} <button onclick="markAttendance('${s.id}')">${marked.includes(s.id)?'Present':'Mark Present'}</button></li>`).join('');
    updateLog();
}

// =======================
// Mark Attendance
// =======================
function markAttendance(id){
    const date=dateInput.value;
    if(!attendanceLog[date]) attendanceLog[date]=[];
    if(!attendanceLog[date].includes(id)) attendanceLog[date].push(id);
    renderAttendanceStudents();
    updateDashboard();
}

// =======================
// Attendance Log Display
// =======================
function updateLog(){
    const date=dateInput.value;
    const logDiv=document.getElementById('attendance-log');
    const marked=attendanceLog[date]||[];
    logDiv.innerHTML=`<h3>Attendance Log (${date}):</h3><ul>${marked.map(id=>students.find(s=>s.id===id).name).join('</li><li>')}</li></ul>`;
}

// =======================
// Render Student List in Students Tab
// =======================
function renderStudentList(){
    const list=document.getElementById('student-list-main');
    list.innerHTML=students.map(s=>`<li>${s.id} - ${s.name}</li>`).join('');
}

// =======================
// Add New Student
// =======================
document.getElementById('add-student').addEventListener('click',()=>{
    const name=document.getElementById('new-student-name').value.trim();
    if(name){
        const newId='S'+(students.length+101);
        students.push({id:newId,name:name,attended:0});
        document.getElementById('new-student-name').value='';
        renderStudentList();
        renderAttendanceStudents();
        updateDashboard();
    }
});

// =======================
// Dashboard Chart
// =======================
const ctx=document.getElementById('attendanceChart').getContext('2d');
let attendanceChart=new Chart(ctx,{
    type:'bar',
    data:{
        labels:students.map(s=>s.name),
        datasets:[{label:'Attendance',data:students.map(s=>0),backgroundColor:'#00ffc3'}]
    },
    options:{
        responsive:true,
        scales:{y:{beginAtZero:true,max:1,ticks:{stepSize:1,callback:value=>value===1?'Present':'Absent'}}}
    }
});

function updateDashboard(){
    // Calculate percentage
    let totalDays=Object.keys(attendanceLog).length||1;
    students.forEach(s=>{
        let count=0;
        for(let d in attendanceLog){
            if(attendanceLog[d].includes(s.id)) count++;
        }
        s.attended=count;
    });
    const avg=Math.round(students.reduce((a,s)=>a+s.attended/totalDays,0)/students.length*100);
    document.getElementById('total-students').textContent=students.length;
    document.getElementById('avg-attendance').textContent=avg+'%';
    // Update chart
    attendanceChart.data.labels=students.map(s=>s.name);
    attendanceChart.data.datasets[0].data=students.map(s=>s.attended/totalDays);
    attendanceChart.update();
}

// =======================
// Event Listeners
// =======================
dateInput.addEventListener('change',renderAttendanceStudents);

// =======================
// Initialize
// =======================
renderStudentList();
renderAttendanceStudents();
updateDashboard();
