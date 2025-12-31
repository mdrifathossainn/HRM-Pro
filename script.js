// === 1. DATA STATE & LOCAL STORAGE ===
let employees = JSON.parse(localStorage.getItem('hrm_employees')) || [
    { id: 1, name: 'Md. Hasanuzzman Dipu', dept: 'IT', role: 'Software Engineer', salary: 88880, email: 'dipu@test.com', joined: '07/12/2025', rating: 5 },
    { id: 2, name: 'Test EM NAME', dept: 'HR', role: 'HR Manager', salary: 65000, email: 'test@hr.com', joined: '01/01/2025', rating: 5 }
];

let auditLogs = JSON.parse(localStorage.getItem('hrm_logs')) || [
    { time: '13:00', title: 'Bonus given', desc: 'to Md. Hasanuzzman Dipu' },
    { time: '12:58', title: 'Bonus given', desc: 'to Md. Hasanuzzman Dipu' },
    { time: '12:50', title: 'Updated record', desc: 'for Md. Hasanuzzman' }
];

// === 2. INITIALIZATION ===
document.addEventListener('DOMContentLoaded', () => {
    if(localStorage.getItem('theme') === 'light') {
        document.body.classList.add('light-mode');
        updateThemeIcon(true);
    }
    updateDashboard();
    renderEmployees();
    renderReviews();
    renderReports();
});

// === 3. HELPER: SAVE DATA ===
function saveData() {
    localStorage.setItem('hrm_employees', JSON.stringify(employees));
    localStorage.setItem('hrm_logs', JSON.stringify(auditLogs));
    updateDashboard();
}

// === 4. DASHBOARD LOGIC ===
function updateDashboard() {
    // A. Count Staff
    document.getElementById('totalStaff').innerText = employees.length;
    
    // B. Calculate Payroll
    const totalPayroll = employees.reduce((sum, emp) => sum + Number(emp.salary), 0);
    document.getElementById('totalPayroll').innerText = '$' + totalPayroll.toLocaleString();

    // C. Avg Rating (Only count employees who have a rating)
    const ratedEmployees = employees.filter(e => e.rating !== null && e.rating > 0);
    let avg = 0;
    if (ratedEmployees.length > 0) {
        avg = ratedEmployees.reduce((sum, emp) => sum + Number(emp.rating), 0) / ratedEmployees.length;
    }
    document.getElementById('avgRating').innerText = avg.toFixed(1);

    // D. Update Audit Log
    const logContainer = document.getElementById('auditList');
    logContainer.innerHTML = '';
    auditLogs.forEach(log => {
        logContainer.innerHTML += `
            <div class="log-item">
                <div class="log-time">${log.time}</div>
                <div class="log-content">
                    <h4>${log.title}</h4>
                    <p>${log.desc}</p>
                </div>
            </div>
        `;
    });

    renderChart();
}

// === 5. BONUS FUNCTIONALITY ===
function giveBonus(id) {
    const emp = employees.find(e => e.id === id);
    if(emp) {
        emp.salary = Number(emp.salary) + 1000;
        
        const now = new Date();
        const timeString = now.getHours() + ':' + String(now.getMinutes()).padStart(2, '0');
        const newLog = { time: timeString, title: 'Bonus given', desc: `to ${emp.name}` };
        
        auditLogs.unshift(newLog);

        saveData();
        renderEmployees();
        renderReports();
        showToast(`$1,000 added to ${emp.name}'s salary`);
    }
}

// === 6. NAVIGATION & THEME ===
function switchView(viewId, navItem) {
    document.querySelectorAll('.view-section').forEach(el => el.classList.remove('active'));
    document.getElementById(viewId + '-section').classList.add('active');
    document.querySelectorAll('.nav-links li').forEach(li => li.classList.remove('active'));
    navItem.classList.add('active');
    if(viewId === 'dashboard') updateDashboard();
}

function toggleTheme() {
    document.body.classList.toggle('light-mode');
    const isLight = document.body.classList.contains('light-mode');
    localStorage.setItem('theme', isLight ? 'light' : 'dark');
    updateThemeIcon(isLight);
}

function updateThemeIcon(isLight) {
    const icon = document.getElementById('themeIcon');
    const text = document.getElementById('themeText');
    if(isLight) {
        icon.className = 'fa-solid fa-moon';
        text.innerText = 'Dark Mode';
    } else {
        icon.className = 'fa-solid fa-sun';
        text.innerText = 'Light Mode';
    }
}

// === 7. CHART LOGIC ===
let chartInstance = null;
function renderChart() {
    const ctx = document.getElementById('deptChart').getContext('2d');
    
    const deptCounts = {};
    employees.forEach(e => {
        deptCounts[e.dept] = (deptCounts[e.dept] || 0) + 1;
    });

    const labels = Object.keys(deptCounts);
    const data = Object.values(deptCounts);
    
    const colorMap = { 'IT': '#3b82f6', 'HR': '#10b981', 'Sales': '#f97316', 'Marketing': '#8b5cf6', 'Operations': '#64748b' };
    const bgColors = labels.map(dept => colorMap[dept] || '#cbd5e1');

    if (chartInstance) chartInstance.destroy();

    chartInstance = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: labels,
            datasets: [{
                data: data, 
                backgroundColor: bgColors,
                borderWidth: 0,
                hoverOffset: 4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '70%',
            plugins: { legend: { position: 'right', labels: { color: document.body.classList.contains('light-mode') ? '#333' : '#ccc' } } }
        }
    });
}

// === 8. RENDER EMPLOYEES ===
function renderEmployees() {
    const grid = document.getElementById('employeeGrid');
    const filter = document.getElementById('deptFilter').value;
    const search = document.getElementById('searchInput').value.toLowerCase();
    
    grid.innerHTML = '';

    employees.forEach(emp => {
        if ((filter === 'All' || emp.dept === filter) && emp.name.toLowerCase().includes(search)) {
            const initial = emp.name.charAt(0);
            const starIcon = Number(emp.salary) > 1000 
                ? '<i class="fa-solid fa-star" style="color: #f59e0b; margin-left: 5px; font-size: 0.8rem;" title="High Earner"></i>' 
                : '';

            const card = `
                <div class="emp-card glass">
                    <span class="badge">${emp.dept}</span>
                    <div class="emp-header">
                        <div class="avatar">${initial}</div>
                        <div class="emp-details">
                            <h4>${emp.name} ${starIcon}</h4>
                            <p>${emp.role}</p>
                            <p style="font-size: 0.85rem; color: var(--accent-green); margin-top: 2px;">$${Number(emp.salary).toLocaleString()}</p>
                        </div>
                    </div>
                    <div class="card-btns">
                        <button class="btn-outline" onclick="openProfile(${emp.id})">Profile</button>
                        <button class="btn-teal" onclick="giveBonus(${emp.id})">Bonus</button>
                    </div>
                    <div class="card-footer">
                        <i class="fa-solid fa-pen" onclick="editEmployee(${emp.id})"></i>
                        <i class="fa-solid fa-trash trash-icon" onclick="deleteEmployee(${emp.id})"></i>
                    </div>
                </div>
            `;
            grid.innerHTML += card;
        }
    });
}

// === 9. MODALS & FORMS ===
function openAddModal() {
    document.getElementById('addEmployeeModal').classList.add('active');
    document.getElementById('modalTitle').innerText = "Add New Employee";
    document.getElementById('editEmpId').value = ""; 
    document.getElementById('newEmpName').value = "";
    document.getElementById('newEmpRole').value = "";
    document.getElementById('newEmpDept').value = "IT";
    document.getElementById('newEmpEmail').value = "";
    document.getElementById('newEmpSalary').value = "";
    document.getElementById('taxCalc').innerText = "Estimated Tax (15%): $0";
}

function editEmployee(id) {
    const emp = employees.find(e => e.id === id);
    if(emp) {
        document.getElementById('addEmployeeModal').classList.add('active');
        document.getElementById('modalTitle').innerText = "Edit Employee";
        document.getElementById('editEmpId').value = emp.id;
        document.getElementById('newEmpName').value = emp.name;
        document.getElementById('newEmpRole').value = emp.role;
        document.getElementById('newEmpDept').value = emp.dept;
        document.getElementById('newEmpEmail').value = emp.email;
        document.getElementById('newEmpSalary').value = emp.salary;
        calculateTax(emp.salary);
    }
}

function handleFormSubmit(e) {
    e.preventDefault();
    const id = document.getElementById('editEmpId').value;
    const name = document.getElementById('newEmpName').value;
    const role = document.getElementById('newEmpRole').value;
    const dept = document.getElementById('newEmpDept').value;
    const email = document.getElementById('newEmpEmail').value;
    const salary = Number(document.getElementById('newEmpSalary').value); 

    if(id) {
        const index = employees.findIndex(e => e.id == id);
        if(index !== -1) {
            employees[index] = { ...employees[index], name, role, dept, email, salary };
            showToast("Employee updated");
            
            const now = new Date();
            const timeString = now.getHours() + ':' + String(now.getMinutes()).padStart(2, '0');
            auditLogs.unshift({ time: timeString, title: 'Updated Record', desc: `for ${name}` });
        }
    } else {
        const newEmp = {
            id: Date.now(),
            name, role, dept, email, salary,
            joined: new Date().toLocaleDateString(),
            rating: null // CHANGED: Sets rating to null so it doesn't appear automatically
        };
        employees.push(newEmp);
        showToast("New employee added");
        
        const now = new Date();
        const timeString = now.getHours() + ':' + String(now.getMinutes()).padStart(2, '0');
        auditLogs.unshift({ time: timeString, title: 'New Talent', desc: `Joined: ${name}` });
    }

    saveData();
    renderEmployees();
    renderReports();
    renderReviews();
    closeModal('addEmployeeModal');
}

// === 10. UTILITIES ===
function exportCSV() {
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "Name,Department,Role,Salary,Email,Joined,Rating\n"; 

    employees.forEach(e => {
        const ratingText = e.rating ? e.rating : "Not Reviewed";
        const row = `${e.name},${e.dept},${e.role},${e.salary},${e.email},${e.joined},${ratingText}`;
        csvContent += row + "\n";
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "hrm_report.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

function deleteEmployee(id) {
    if(confirm('Delete this employee?')) {
        employees = employees.filter(e => e.id !== id);
        saveData();
        renderEmployees();
        renderReports();
        renderReviews();
        showToast('Employee removed');
    }
}

function renderReports() {
    const tbody = document.getElementById('reportsTableBody');
    tbody.innerHTML = '';
    employees.forEach(emp => {
        // Show "Pending" if no rating, else "Reviewed"
        const statusText = (emp.rating === null) ? '<span style="color:var(--accent-orange)">Pending</span>' : '<span class="status-reviewed">Reviewed</span>';
        
        tbody.innerHTML += `
            <tr>
                <td>${emp.name}</td>
                <td>${emp.dept}</td>
                <td>${emp.role}</td>
                <td>$${Number(emp.salary).toLocaleString()}</td>
                <td>${statusText}</td>
            </tr>
        `;
    });
}

function renderReviews() {
    const list = document.getElementById('reviewList');
    list.innerHTML = '';
    employees.forEach(emp => {
        // ONLY SHOW IF RATED
        if(emp.rating !== null && emp.rating > 0) {
            list.innerHTML += `
                <div class="review-card">
                    <div>
                        <h4>${emp.name}</h4>
                        <span style="color:var(--text-muted); font-size:0.85rem;">"Very Good"</span>
                    </div>
                    <div class="star-rating">
                        ${emp.rating} <i class="fa-solid fa-star"></i>
                    </div>
                </div>
            `;
        }
    });
    
    // Populate select with ALL employees (so you can review unreviewed ones)
    const select = document.getElementById('reviewEmpSelect');
    select.innerHTML = '';
    employees.forEach(emp => {
        select.innerHTML += `<option value="${emp.id}">${emp.name}</option>`;
    });
}

function handleSubmitReview(e) {
    e.preventDefault();
    const empId = document.getElementById('reviewEmpSelect').value;
    let rating = Number(document.getElementById('reviewRating').value);
    
    // Enforce 1-5 limit
    if(rating < 1) rating = 1;
    if(rating > 5) rating = 5;

    const empIndex = employees.findIndex(e => e.id == empId);
    if(empIndex > -1) {
        employees[empIndex].rating = rating;
        saveData();
        renderReviews();
        renderReports(); // Update status to "Reviewed"
        updateDashboard();
        closeModal('addReviewModal');
        showToast('Review submitted successfully');
    }
}

function openModal(modalId) { document.getElementById(modalId).classList.add('active'); }
function closeModal(modalId) { document.getElementById(modalId).classList.remove('active'); }

function openProfile(id) {
    const emp = employees.find(e => e.id === id);
    document.getElementById('pName').innerText = emp.name;
    document.getElementById('pAvatar').innerText = emp.name.charAt(0);
    document.getElementById('pRole').innerText = `${emp.role} • ${emp.dept}`;
    document.getElementById('pSalary').innerText = '$' + Number(emp.salary).toLocaleString();
    document.getElementById('pJoined').innerText = emp.joined;
    
    const ratingText = emp.rating ? `"Very Good" (${emp.rating}★)` : "Not Reviewed Yet";
    document.getElementById('pRating').innerText = ratingText;
    
    openModal('profileModal');
}

function calculateTax(val) {
    const tax = val * 0.15;
    document.getElementById('taxCalc').innerText = `Estimated Tax (15%): $${tax.toLocaleString()}`;
}

function showToast(msg) {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `<i class="fa-solid fa-circle-check" style="color:#10b981;"></i> <span>${msg}</span>`;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
}