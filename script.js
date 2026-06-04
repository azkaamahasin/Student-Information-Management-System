let studentDatabase = [
    { id: "24C31A6713", name: "B. Srinija", ticket: "24C31A6713", branch: "CSE", year: "2nd Year", section: "A", attendance: 95, marks: 96, fees: "Paid", library: "Clean Code", transport: "Self", phone: "9876543211", email: "srinija@bits-wgl.edu" },
    { id: "24C31A6708", name: "Azka Mahasin", ticket: "24C31A6708", branch: "CSE", year: "2nd Year", section: "A", attendance: 88, marks: 92, fees: "Paid", library: "Introduction to Algorithms", transport: "College Bus", phone: "9876543210", email: "azka@bits-wgl.edu" },
    { id: "24C31A6729", name: "G. Vinay", ticket: "24C31A6729", branch: "CSE", year: "2nd Year", section: "A", attendance: 91, marks: 78, fees: "Paid", library: "Operating Systems", transport: "Self", phone: "9876543213", email: "vinay@bits-wgl.edu" },
    { id: "24C31A6704", name: "A. Sangeetha", ticket: "24C31A6704", branch: "CSE", year: "2nd Year", section: "A", attendance: 74, marks: 85, fees: "Pending", library: "None", transport: "College Bus", phone: "9876543212", email: "sangeetha@bits-wgl.edu" },
    { id: "24C31A6702", name: "Aksa Kousar", ticket: "24C31A6702", branch: "CSE", year: "2nd Year", section: "A", attendance: 82, marks: 89, fees: "Paid", library: "Database Systems", transport: "College Bus", phone: "9876543214", email: "aksa@bits-wgl.edu" }
];

let currentRole = "Public"; 
let pendingRoleTarget = "";
let html5QrScanner = null;

window.addEventListener("DOMContentLoaded", () => {
    renderDemoPanelQrs();
    buildTeacherDashboardTable();
    buildAdminDashboardTable();
});

// App view routing function with Top Ribbon Controller built in
function switchScreen(screenId) {
    const views = ['landingScreen', 'studentScanView', 'studentProfileView', 'teacherDashboard', 'adminDashboard'];
    views.forEach(v => {
        document.getElementById(v).classList.add('hidden');
        document.getElementById(v).classList.remove('block');
    });
    document.getElementById(screenId).classList.add('block');
    document.getElementById(screenId).classList.remove('hidden');
    
    // Manage Universal Top Ribbon visibility
    const navRibbon = document.getElementById('universalNavRibbon');
    const ribbonStatus = document.getElementById('navRibbonStatus');
    
    if (screenId === 'landingScreen' || screenId === 'studentScanView') {
        navRibbon.classList.remove('flex');
        navRibbon.classList.add('hidden');
    } else {
        navRibbon.classList.remove('hidden');
        navRibbon.classList.add('flex');
        
        if (currentRole === 'Admin') {
            ribbonStatus.innerText = "Admin Console Connected";
        } else if (currentRole === 'Teacher') {
            ribbonStatus.innerText = "Faculty Ledger Connected";
        } else {
            ribbonStatus.innerText = "Viewing Student Profile";
        }
    }
    
    if (screenId !== 'studentScanView') stopScanner();
}

// Generate QR code grid inside Admin Panel Vault
function renderDemoPanelQrs() {
    const container = document.getElementById('demoQrContainer');
    container.innerHTML = "";
    studentDatabase.forEach((student, index) => {
        const item = document.createElement('div');
        item.className = "bg-white/90 p-4 rounded-xl border border-slate-200/60 backdrop-blur-md flex flex-col items-center justify-between text-center cursor-pointer transition-all duration-300 hover:border-[#D4AF37] hover:scale-[1.03] shadow-md group";
        item.setAttribute("onclick", `routeToStudentProfile('${student.ticket}')`);
        
        const qrWrapper = document.createElement('div');
        qrWrapper.id = `demo-qr-${index}`;
        qrWrapper.className = "p-1.5 bg-white border border-slate-100 rounded-lg shadow-inner mb-3";
        
        const label = document.createElement('p');
        label.className = "text-[11px] font-bold text-slate-800 font-serif tracking-wide truncate w-full group-hover:text-[#D4AF37]";
        label.innerText = student.name;

        const ticketLabel = document.createElement('p');
        ticketLabel.className = "text-[9px] font-mono text-slate-400 tracking-wider mt-0.5";
        ticketLabel.innerText = student.ticket;

        item.appendChild(qrWrapper);
        item.appendChild(label);
        item.appendChild(ticketLabel);
        container.appendChild(item);

        new QRCode(qrWrapper, {
            text: student.ticket,
            width: 80,
            height: 80,
            correctLevel: QRCode.CorrectLevel.H,
            colorDark: "#0B132B",
            colorLight: "#FFFFFF"
        });
    });
}

// Map database row details out to display metrics card
function routeToStudentProfile(ticketId) {
    const student = studentDatabase.find(s => s.ticket === ticketId);
    if (!student) {
        alert("Error: Student record not found in the database.");
        return;
    }
    document.getElementById('profAvatarInitials').innerText = student.name.split(' ').map(n => n[0]).join('');
    document.getElementById('profName').innerText = student.name;
    document.getElementById('profTicket').innerText = "HALL TICKET ID: " + student.ticket;
    document.getElementById('profAttendance').innerText = student.attendance + "%";
    document.getElementById('profMarks').innerText = student.marks + "%";
    
    const feeNode = document.getElementById('profFees');
    feeNode.innerText = student.fees;
    if(student.fees === "Paid") {
        feeNode.className = "inline-block px-3 py-1 rounded text-xs font-bold tracking-widest uppercase bg-emerald-50 text-emerald-700 border border-emerald-200";
    } else {
        feeNode.className = "inline-block px-3 py-1 rounded text-xs font-bold tracking-widest uppercase bg-rose-50 text-rose-700 border border-rose-200";
    }

    document.getElementById('profTransport').innerText = student.transport;
    document.getElementById('profBranch').innerText = student.branch;
    document.getElementById('profYear').innerText = student.year;
    document.getElementById('profSection').innerText = student.section;
    document.getElementById('profLibrary').innerText = student.library;
    document.getElementById('profPhone').innerText = student.phone;
    document.getElementById('profEmail').innerText = student.email;

    switchScreen('studentProfileView');
}

function handleManualLookup() {
    const val = document.getElementById('manualTicketInput').value.trim();
    if(!val) return;
    routeToStudentProfile(val);
}

// Log In Modal management blocks
function openLoginModal(role) {
    pendingRoleTarget = role;
    document.getElementById('loginModalTitle').innerText = `${role} Login`;
    document.getElementById('loginErrorMsg').classList.add('hidden');
    document.getElementById('loginPasswordInput').value = "";
    document.getElementById('loginModal').classList.remove('hidden');
    document.getElementById('loginModal').classList.add('flex');
}

function closeLoginModal() {
    document.getElementById('loginModal').classList.remove('flex');
    document.getElementById('loginModal').classList.add('hidden');
}

function submitLogin() {
    const pass = document.getElementById('loginPasswordInput').value;
    let success = false;

    if (pendingRoleTarget === 'Admin' && pass === 'admin123') success = true;
    if (pendingRoleTarget === 'Teacher' && pass === 'teacher123') success = true;

    if (success) {
        currentRole = pendingRoleTarget;
        document.getElementById('currentRoleBadge').innerText = `Viewing as: ${currentRole}`;
        closeLoginModal();
        if (currentRole === 'Teacher') switchScreen('teacherDashboard');
        if (currentRole === 'Admin') {
            renderDemoPanelQrs(); 
            switchScreen('adminDashboard');
        }
    } else {
        document.getElementById('loginErrorMsg').classList.remove('hidden');
    }
}

function logout() {
    currentRole = "Public";
    document.getElementById('currentRoleBadge').innerText = `Viewing as: Guest`;
    switchScreen('landingScreen');
}

// Table loops for loading rows inside dashboard screens
function buildTeacherDashboardTable() {
    const tbody = document.getElementById('teacherTableBody');
    tbody.innerHTML = "";
    studentDatabase.forEach(s => {
        const tr = document.createElement('tr');
        tr.className = "hover:bg-slate-50/80 transition duration-150";
        tr.innerHTML = `
            <td class="p-5 font-bold text-slate-800 font-serif tracking-wide">${s.name}</td>
            <td class="p-5 font-mono text-slate-400 text-xs">${s.ticket}</td>
            <td class="p-5"><input type="number" value="${s.attendance}" min="0" max="100" onchange="mutateData('${s.ticket}', 'attendance', this.value)" class="w-20 p-2 border border-slate-200 rounded-lg text-center font-bold focus:outline-none focus:border-[#D4AF37] bg-slate-50 text-xs"></td>
            <td class="p-5"><input type="number" value="${s.marks}" min="0" max="100" onchange="mutateData('${s.ticket}', 'marks', this.value)" class="w-20 p-2 border border-slate-200 rounded-lg text-center font-bold focus:outline-none focus:border-[#D4AF37] bg-slate-50 text-xs"></td>
            <td class="p-5 text-center"><button onclick="routeToStudentProfile('${s.ticket}')" class="bg-slate-50 hover:bg-[#0B132B] hover:text-[#D4AF37] text-slate-700 px-4 py-2 rounded-lg font-bold tracking-wider text-[10px] uppercase border border-slate-200 transition duration-300">View Profile</button></td>
        `;
        tbody.appendChild(tr);
    });
}

function mutateData(ticketId, field, newVal) {
    const student = studentDatabase.find(s => s.ticket === ticketId);
    if(student) {
        student[field] = parseInt(newVal) || 0;
    }
}

function buildAdminDashboardTable() {
    const tbody = document.getElementById('adminTableBody');
    tbody.innerHTML = "";
    studentDatabase.forEach(s => {
        const tr = document.createElement('tr');
        tr.className = "hover:bg-slate-50/80 transition duration-150";
        tr.innerHTML = `
            <td class="p-5"><div class="font-bold text-slate-800 font-serif tracking-wide">${s.name}</div><div class="text-xs text-slate-400 font-mono mt-0.5">${s.email}</div></td>
            <td class="p-5 font-mono text-xs text-slate-400">${s.ticket}</td>
            <td class="p-5 text-xs"><div>${s.branch} &middot; ${s.year} &middot; Sec ${s.section}</div><div class="text-slate-400 truncate max-w-[150px] mt-0.5">Book: ${s.library}</div></td>
            <td class="p-5 text-xs font-semibold text-slate-700"><div>Attendance: ${s.attendance}%</div><div class="mt-0.5">Marks: ${s.marks}%</div></td>
            <td class="p-5"><span class="px-3 py-1 text-[9px] font-bold tracking-wider uppercase rounded ${s.fees === 'Paid' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100':'bg-rose-50 text-rose-700 border border-rose-100'}">${s.fees}</span></td>
            <td class="p-5 text-center"><button onclick="executeEraseNode('${s.ticket}')" class="text-rose-400 hover:text-rose-600 font-bold text-xs p-2 transition">Delete</button></td>
        `;
        tbody.appendChild(tr);
    });
}

function openAddStudentModal() { document.getElementById('addStudentModal').classList.remove('hidden'); document.getElementById('addStudentModal').classList.add('flex'); }
function closeAddStudentModal() { document.getElementById('addStudentModal').classList.remove('flex'); document.getElementById('addStudentModal').classList.add('hidden'); }

function executeAddStudent(e) {
    e.preventDefault();
    const newObj = {
        id: document.getElementById('addTicket').value.trim(),
        name: document.getElementById('addName').value.trim(),
        ticket: document.getElementById('addTicket').value.trim(),
        branch: document.getElementById('addBranch').value.trim(),
        year: document.getElementById('addYear').value.trim(),
        section: document.getElementById('addSection').value.trim(),
        attendance: parseInt(document.getElementById('addAttendance').value) || 0,
        marks: parseInt(document.getElementById('addMarks').value) || 0,
        fees: document.getElementById('addFees').value,
        library: document.getElementById('addLibrary').value.trim(),
        transport: "College Bus",
        phone: document.getElementById('addPhone').value.trim(),
        email: document.getElementById('addEmail').value.trim()
    };

    studentDatabase.push(newObj);
    renderDemoPanelQrs();
    buildTeacherDashboardTable();
    buildAdminDashboardTable();
    closeAddStudentModal();
    document.getElementById('addStudentForm').reset();
}

function executeEraseNode(ticketId) {
    if(confirm("Are you sure you want to delete this student record?")) {
        studentDatabase = studentDatabase.filter(s => s.ticket !== ticketId);
        renderDemoPanelQrs();
        buildTeacherDashboardTable();
        buildAdminDashboardTable();
    }
}

// Native camera module wrapper setups
function startScanner() {
    document.getElementById('reader').innerHTML = "";
    html5QrScanner = new Html5Qrcode("reader");
    html5QrScanner.start(
        { facingMode: "environment" },
        { fps: 10, qrbox: { width: 250, height: 250 } },
        (decodedText) => {
            stopScanner();
            routeToStudentProfile(decodedText.trim());
        },
        () => {}
    ).catch(() => {
        alert("Camera Error: Please verify webcam access privileges.");
    });
}

function stopScanner() {
    if (html5QrScanner) {
        html5QrScanner.stop().then(() => {
            document.getElementById('reader').innerHTML = "";
            html5QrScanner = null;
        }).catch(() => {});
    }
}