const stats = [
    {
        title: "Universities",
        value: 0
    },
    {
        title: "Emails Sent",
        value: 0
    },
    {
        title: "Waiting Replies",
        value: 0
    },
    {
        title: "Documents",
        value: "0%"
    }
];

const priorityUniversities = [
    {
        name: "Politecnico di Milano",
        flag: "🇮🇹",
        status: "Dream University"
    },
    {
        name: "University of Toronto",
        flag: "🇨🇦",
        status: "Dream University"
    },
    {
        name: "Shanghai Jiao Tong University",
        flag: "🇨🇳",
        status: "Researching"
    }
];

let universities = JSON.parse(localStorage.getItem("universities")) || [];
let editingUniversityId = null;

// ===== توابع کمکی =====

function getDeadlineInfo(deadline) {
    if (!deadline) return "No Deadline";

    const today = new Date();
    const end = new Date(deadline);
    const diff = end - today;
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24));

    if (days < 0) return "🔴 Deadline Passed";
    if (days <= 14) return `🟠 ${days} days left`;
    return `🟢 ${days} days left`;
}

function getDocumentsProgress(documents) {
    if (!documents) return "0%";

    const total = Object.keys(documents).length;
    const completed = Object.values(documents).filter(value => value === true).length;

    return Math.round((completed / total) * 100) + "%";
}

function formatDate(dateString) {
    if (!dateString) return "";
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

// ===== توابع رندر =====

function renderStats() {
    const container = document.getElementById("statsContainer");
    if (!container) return;

    const emailSent = universities.filter(uni => uni.status === "Email Sent").length;
    const waitingReplies = universities.filter(uni => uni.status === "Waiting Reply").length;
    const accepted = universities.filter(uni => uni.status === "Accepted").length;

    container.innerHTML = `
        <div class="card fade-in" style="animation-delay: 0.1s">
            <h3>🏛️ Universities</h3>
            <span class="stat-number">${universities.length}</span>
            <div class="stat-bar" style="width: ${Math.min(universities.length * 10, 100)}%"></div>
        </div>

        <div class="card fade-in" style="animation-delay: 0.2s">
            <h3>📧 Emails Sent</h3>
            <span class="stat-number">${emailSent}</span>
            <div class="stat-bar" style="width: ${Math.min(emailSent * 10, 100)}%"></div>
        </div>

        <div class="card fade-in" style="animation-delay: 0.3s">
            <h3>⏳ Waiting Replies</h3>
            <span class="stat-number">${waitingReplies}</span>
            <div class="stat-bar" style="width: ${Math.min(waitingReplies * 10, 100)}%"></div>
        </div>

        <div class="card fade-in" style="animation-delay: 0.4s">
            <h3>✅ Accepted</h3>
            <span class="stat-number">${accepted}</span>
            <div class="stat-bar" style="width: ${Math.min(accepted * 10, 100)}%"></div>
        </div>
    `;
}

function renderUpcomingDeadlines() {
    const container = document.getElementById("deadlineList");
    if (!container) return;

    const universities = JSON.parse(localStorage.getItem("universities")) || [];

    const upcoming = universities
        .filter(uni => uni.deadline && new Date(uni.deadline) >= new Date())
        .sort((a, b) => new Date(a.deadline) - new Date(b.deadline))
        .slice(0, 3);

    container.innerHTML = "";

    if (upcoming.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <span>🎉</span>
                <p>No upcoming deadlines</p>
            </div>
        `;
        return;
    }

    upcoming.forEach((uni, index) => {
        const daysLeft = getDeadlineInfo(uni.deadline);
        container.innerHTML += `
            <div class="deadline-item slide-up" style="animation-delay: ${index * 0.1}s">
                <div class="deadline-header">
                    <h3>${uni.name}</h3>
                    <span class="deadline-badge ${daysLeft.includes('Passed') ? 'danger' : daysLeft.includes('🟠') ? 'warning' : 'success'}">
                        ${daysLeft}
                    </span>
                </div>
                <p>📅 ${formatDate(uni.deadline)}</p>
                <div class="deadline-progress">
                    <div class="progress-bar" style="width: ${Math.max(0, 100 - ((new Date(uni.deadline) - new Date()) / (1000 * 60 * 60 * 24 * 30) * 100))}%"></div>
                </div>
            </div>
        `;
    });
}

function renderPriorityUniversities() {
    const container = document.getElementById("priorityList");
    if (!container) return;

    container.innerHTML = "";

    priorityUniversities.forEach((uni, index) => {
        container.innerHTML += `
            <div class="uni priority-item slide-up" style="animation-delay: ${index * 0.1}s">
                <div class="priority-header">
                    <h3>${uni.flag} ${uni.name}</h3>
                    <span class="status-badge ${uni.status === 'Dream University' ? 'dream' : uni.status === 'Researching' ? 'research' : ''}">
                        ${uni.status}
                    </span>
                </div>
            </div>
        `;
    });
}

function renderUniversities() {
    const list = document.getElementById("universityList");
    if (!list) return;

    list.innerHTML = "";

    const search = document.getElementById("searchInput")?.value.toLowerCase() || "";

    const filtered = universities.filter(uni => {
        return (
            uni.name.toLowerCase().includes(search) ||
            uni.country.toLowerCase().includes(search) ||
            uni.major.toLowerCase().includes(search)
        );
    });

    if (filtered.length === 0) {
        list.innerHTML = `
            <div class="empty-state">
                <span>🔍</span>
                <h3>No universities found</h3>
                <p>Try adjusting your search or add a new university</p>
            </div>
        `;
        return;
    }

    filtered.forEach((uni, index) => {
        const priorityIcon = uni.priority === "Dream University" ? "🌟" :
                           uni.priority === "Target University" ? "🎯" : "🛡️";

        list.innerHTML += `
            <div class="uni fade-in" style="animation-delay: ${index * 0.05}s">
                <div class="uni-header">
                    <h3>${priorityIcon} ${uni.name}</h3>
                    <span class="status-badge ${uni.status.toLowerCase().replace(' ', '-')}">
                        ${uni.status}
                    </span>
                </div>

                <div class="uni-details">
                    <p><span class="label">📍 Country:</span> ${uni.country}</p>
                    <p><span class="label">🎓 Major:</span> ${uni.major}</p>
                    <p><span class="label">📅 Deadline:</span> ${getDeadlineInfo(uni.deadline)}</p>
                    <p><span class="label">📧 Email:</span> ${uni.admissionEmail || 'Not set'}</p>
                    <p><span class="label">💰 Scholarship:</span> ${uni.scholarship || 'None'}</p>
                    <p><span class="label">📄 Documents:</span> ${getDocumentsProgress(uni.documents)}</p>
                </div>

                ${uni.website ? `<a href="${uni.website}" target="_blank" class="website-link">🌐 Visit Website</a>` : ''}

                <div class="actions">
                    <button class="edit-btn" onclick="editUniversity(${uni.id})">
                        ✏️ Edit
                    </button>
                    <button class="delete-btn" onclick="deleteUniversity(${uni.id})">
                        🗑️ Delete
                    </button>
                </div>
            </div>
        `;
    });
}


function openModal() {
    const modal = document.getElementById("modal");
    modal.style.display = "flex";
    setTimeout(() => {
        modal.classList.add("show");
    }, 10);
}

function closeModal() {
    const modal = document.getElementById("modal");
    modal.classList.remove("show");
    setTimeout(() => {
        modal.style.display = "none";
    }, 300);
}


const saveBtn = document.getElementById("saveUniversity");

if (saveBtn) {
    saveBtn.addEventListener("click", () => {
        const name = document.getElementById("uniName").value.trim();
        const country = document.getElementById("country").value.trim();
        const major = document.getElementById("major").value.trim();
        const deadline = document.getElementById("deadline").value;
        const admissionEmail = document.getElementById("admissionEmail").value.trim();
        const website = document.getElementById("website").value.trim();
        const scholarship = document.getElementById("scholarship").value;
        const status = document.getElementById("status").value;
        const priority = document.getElementById("priority").value;

        const documents = {
            passport: document.getElementById("passport").checked,
            transcript: document.getElementById("transcript").checked,
            cv: document.getElementById("cv").checked,
            ielts: document.getElementById("ielts").checked,
            diploma: document.getElementById("diploma").checked
        };

        if (!name || !country) {
            alert("⚠️ Please fill in University Name and Country.");
            return;
        }

        if (editingUniversityId) {
            const index = universities.findIndex(uni => uni.id === editingUniversityId);
            universities[index] = {
                ...universities[index],
                name,
                country,
                major,
                deadline,
                admissionEmail,
                website,
                scholarship,
                status,
                priority,
                documents
            };
            editingUniversityId = null;
        } else {
            universities.push({
                id: Date.now(),
                name,
                country,
                major,
                deadline,
                admissionEmail,
                website,
                scholarship,
                status,
                priority,
                documents
            });
        }

        localStorage.setItem("universities", JSON.stringify(universities));

        renderUniversities();
        renderStats();
        renderUpcomingDeadlines();

        closeModal();

        // ریست فرم
        document.getElementById("uniName").value = "";
        document.getElementById("country").value = "";
        document.getElementById("major").value = "";
        document.getElementById("deadline").value = "";
        document.getElementById("admissionEmail").value = "";
        document.getElementById("website").value = "";
        document.getElementById("scholarship").value = "None";
        document.getElementById("status").value = "Researching";
        document.getElementById("priority").selectedIndex = 0;
        
        document.querySelectorAll('.documents input[type="checkbox"]').forEach(cb => cb.checked = false);
    });
}


function deleteUniversity(id) {
    if (!confirm("Are you sure you want to delete this university?")) return;

    universities = universities.filter(uni => uni.id !== id);
    localStorage.setItem("universities", JSON.stringify(universities));

    renderUniversities();
    renderStats();
    renderUpcomingDeadlines();
}


function editUniversity(id) {
    editingUniversityId = id;
    const uni = universities.find(u => u.id === id);

    document.getElementById("uniName").value = uni.name;
    document.getElementById("country").value = uni.country;
    document.getElementById("major").value = uni.major;
    document.getElementById("deadline").value = uni.deadline;
    document.getElementById("admissionEmail").value = uni.admissionEmail || "";
    document.getElementById("website").value = uni.website || "";
    document.getElementById("scholarship").value = uni.scholarship || "None";
    document.getElementById("status").value = uni.status;
    document.getElementById("priority").value = uni.priority;

    if (uni.documents) {
        document.getElementById("passport").checked = uni.documents.passport || false;
        document.getElementById("transcript").checked = uni.documents.transcript || false;
        document.getElementById("cv").checked = uni.documents.cv || false;
        document.getElementById("ielts").checked = uni.documents.ielts || false;
        document.getElementById("diploma").checked = uni.documents.diploma || false;
    }

    openModal();
}


const modal = document.getElementById("modal");
const addBtn = document.getElementById("addUniversityBtn");
const closeBtn = document.getElementById("closeModal");

if (addBtn) {
    addBtn.onclick = () => {
        editingUniversityId = null;
        document.querySelectorAll('.documents input[type="checkbox"]').forEach(cb => cb.checked = false);
        openModal();
    };
}

if (closeBtn) {
    closeBtn.onclick = closeModal;
}


if (modal) {
    modal.onclick = (e) => {
        if (e.target === modal) {
            closeModal();
        }
    };
}

const searchInput = document.getElementById("searchInput");
if (searchInput) {
    searchInput.addEventListener("input", () => {
        renderUniversities();
    });
}


renderStats();
renderPriorityUniversities();
renderUniversities();
renderUpcomingDeadlines();

setInterval(() => {
    renderUpcomingDeadlines();
    renderStats();
}, 30000);