// ==========================================
// 1. JONLI ZARRACHALAR (PARTICLES) ANIMATSIYASI
// ==========================================
const canvas = document.getElementById('particleCanvas');
const ctx = canvas.getContext('2d');
let particlesArray = [];

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

class Particle {
    constructor() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.size = Math.random() * 2.4 + 0.6;
        this.speedX = (Math.random() - 0.5) * 0.65;
        this.speedY = (Math.random() - 0.5) * 0.65;
    }
    update() {
        this.x += this.speedX;
        this.y += this.speedY;
        if (this.x > canvas.width || this.x < 0) this.speedX *= -1;
        if (this.y > canvas.height || this.y < 0) this.speedY *= -1;
    }
    draw() {
        ctx.fillStyle = 'rgba(34, 211, 238, 0.72)';
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
    }
}

function initParticles() {
    particlesArray = [];
    const count = Math.min(95, Math.floor((canvas.width * canvas.height) / 13500));
    for (let i = 0; i < count; i++) {
        particlesArray.push(new Particle());
    }
}

function animateParticles() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let i = 0; i < particlesArray.length; i++) {
        particlesArray[i].update();
        particlesArray[i].draw();
        for (let j = i; j < particlesArray.length; j++) {
            const dx = particlesArray[i].x - particlesArray[j].x;
            const dy = particlesArray[i].y - particlesArray[j].y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < 125) {
                ctx.strokeStyle = `rgba(34, 211, 238, ${0.16 - dist / 780})`;
                ctx.lineWidth = 0.85;
                ctx.beginPath();
                ctx.moveTo(particlesArray[i].x, particlesArray[i].y);
                ctx.lineTo(particlesArray[j].x, particlesArray[j].y);
                ctx.stroke();
            }
        }
    }
    requestAnimationFrame(animateParticles);
}
initParticles();
animateParticles();

// ==========================================
// 2. BOSHLANG'ICH O'ZBEKISTON TA'LIM SAYTLARI
// ==========================================
const defaultSites = [
    { name: "eMaktab.uz", url: "https://emaktab.uz", desc: "Elektron kundalik, baholar va uy vazifalar", cat: "davlat" },
    { name: "Kitob.uz", url: "https://kitob.uz", desc: "Respublika bolalar kutubxonasi va audio kitoblar", cat: "kitob" },
    { name: "Kahoot!", url: "https://kahoot.it", desc: "Darsda o'ynaladigan jonli viktorina va testlar", cat: "interaktiv" },
    { name: "Eduportal.uz", url: "https://eduportal.uz", desc: "Barcha sinflar uchun rasmiy maktab darsliklari", cat: "kitob" },
    { name: "Maktab.uz", url: "https://maktab.uz", desc: "Video darslar va onlayn ta'lim platformasi", cat: "davlat" },
    { name: "Quizizz", url: "https://quizizz.com", desc: "O'quvchilar bilimini tekshiruvchi tezkor o'yin", cat: "interaktiv" },
    { name: "Uzedu.uz", url: "https://uzedu.uz", desc: "Maktabgacha va maktab ta'limi vazirligi", cat: "davlat" },
    { name: "Wordwall", url: "https://wordwall.net", desc: "O'qituvchilar uchun interaktiv dars mashqlari", cat: "interaktiv" },
    { name: "ZiyoNET", url: "http://ziyonet.uz", desc: "Ta'lim tarmog'i, referatlar va kutubxona", cat: "kitob" },
    { name: "UZBMB (DTM)", url: "https://uzbmb.uz", desc: "Bilim va malakalarni baholash agentligi", cat: "davlat" },
    { name: "Canva", url: "https://www.canva.com", desc: "Darslar uchun chiroyli taqdimot va slaydlar", cat: "foydali" },
    { name: "LearningApps", url: "https://learningapps.org", desc: "Fanlar bo'yicha multimediali topshiriqlar", cat: "interaktiv" },
    { name: "Google Tarjimon", url: "https://translate.google.com", desc: "Ingliz, rus va barcha tillardan tezkor tarjima", cat: "foydali" },
    { name: "YouTube Ta'lim", url: "https://www.youtube.com", desc: "Ilmiy tajribalar va video darsliklar", cat: "kitob" },
    { name: "GeoGebra", url: "https://www.geogebra.org", desc: "Matematika va geometriya uchun 3D grafiklar", cat: "foydali" },
    { name: "My.gov.uz", url: "https://my.gov.uz", desc: "Yagona interaktiv davlat xizmatlari portali", cat: "davlat" }
];

const categoryLabels = {
    davlat: "Davlat",
    kitob: "Kitob",
    interaktiv: "O'yin & Test",
    foydali: "Vosita"
};

let sites = JSON.parse(localStorage.getItem('maktabSites')) || [...defaultSites];
let adminPassword = localStorage.getItem('maktabAdminPass') || '8_maktab.123';

function saveSites() {
    localStorage.setItem('maktabSites', JSON.stringify(sites));
}

// ==========================================
// 3. KARTOCHKALARNI CHIZISH, FILTR VA 3D EFFEKT
// ==========================================
const cardsGrid = document.getElementById('cardsGrid');
const localSiteFilterInput = document.getElementById('localSiteFilter');
const visibleSitesCountEl = document.getElementById('visibleSitesCount');
let currentCategory = 'all';

function renderCards() {
    cardsGrid.innerHTML = '';
    const searchTerm = (localSiteFilterInput.value || '').toLowerCase().trim();

    const filtered = sites.filter(s => {
        const matchCat = currentCategory === 'all' || s.cat === currentCategory;
        const matchText = !searchTerm ||
            s.name.toLowerCase().includes(searchTerm) ||
            s.desc.toLowerCase().includes(searchTerm);
        return matchCat && matchText;
    });

    visibleSitesCountEl.textContent = String(filtered.length);

    if (filtered.length === 0) {
        cardsGrid.innerHTML = `
            <div class="empty-state">
                <p style="margin-bottom: 6px; font-weight: 700; color: #e2e8f0;">Mos ta'lim sayti topilmadi</p>
                <span>Boshqa kalit so'z yoki kategoriyani tanlab ko'ring.</span>
            </div>
        `;
        return;
    }

    filtered.forEach((site, index) => {
        let domain = "google.com";
        try {
            domain = new URL(site.url).hostname;
        } catch (e) {}

        const catLabel = categoryLabels[site.cat] || site.cat;
        const card = document.createElement('a');
        card.href = site.url;
        card.target = "_blank";
        card.rel = "noopener noreferrer";
        card.className = "site-card";
        card.style.animationDelay = `${index * 0.035}s`;

        card.innerHTML = `
            <span class="card-cat-tag">${catLabel}</span>
            <div class="card-icon-box">
                <img src="https://www.google.com/s2/favicons?domain=${domain}&sz=128" alt="${site.name}">
            </div>
            <h3>${site.name}</h3>
            <p>${site.desc}</p>
        `;

        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            const rotateX = ((y - centerY) / centerY) * -9;
            const rotateY = ((x - centerX) / centerX) * 9;
            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.03)`;
        });

        card.addEventListener('mouseleave', () => {
            card.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg) scale(1)`;
        });

        cardsGrid.appendChild(card);
    });
}
renderCards();

localSiteFilterInput.addEventListener('input', renderCards);

document.querySelectorAll('.pill').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.pill').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentCategory = btn.getAttribute('data-cat');
        renderCards();
    });
});

// ==========================================
// 4. O'QUVCHI LOGIN TIZIMI (SESSIYA BO'YICHA)
// ==========================================
const loginOverlay = document.getElementById('loginOverlay');
const studentForm = document.getElementById('studentLoginForm');

function loadStudentProfile() {
    const savedName = sessionStorage.getItem('studentName');
    const savedClass = sessionStorage.getItem('studentClass');

    if (savedName && savedClass) {
        loginOverlay.classList.remove('active');
        document.getElementById('displayStudentName').textContent = savedName;
        document.getElementById('displayStudentClass').textContent = savedClass + " o'quvchisi";
        document.getElementById('userAvatar').textContent = savedName.charAt(0).toUpperCase();
        document.getElementById('greetingText').textContent = `Xush kelibsiz, ${savedName}!`;
    } else {
        loginOverlay.classList.add('active');
    }
}

studentForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('studentNameInput').value.trim();
    const sClass = document.getElementById('studentClassInput').value.trim();
    if (name && sClass) {
        sessionStorage.setItem('studentName', name);
        sessionStorage.setItem('studentClass', sClass);
        loadStudentProfile();
    }
});

document.getElementById('changeUserBtn').addEventListener('click', () => {
    loginOverlay.classList.add('active');
});

const logoutBtn = document.getElementById('logoutStudentBtn');
if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
        sessionStorage.removeItem('studentName');
        sessionStorage.removeItem('studentClass');
        document.getElementById('studentNameInput').value = '';
        document.getElementById('studentClassInput').value = '';
        document.getElementById('displayStudentName').textContent = "O'quvchi";
        document.getElementById('displayStudentClass').textContent = "Maktab Portali";
        document.getElementById('userAvatar').textContent = "O'";
        document.getElementById('greetingText').textContent = "Xush kelibsiz!";
        loginOverlay.classList.add('active');
    });
}

loadStudentProfile();

// ==========================================
// 5. ADMIN PANEL BOSHQARUVI (Parol: 8_maktab.123)
// ==========================================
const adminOverlay = document.getElementById('adminOverlay');
const openAdminBtn = document.getElementById('openAdminBtn');
const closeAdminBtn = document.getElementById('closeAdminBtn');
const verifyAdminBtn = document.getElementById('verifyAdminBtn');
const lockAdminBtn = document.getElementById('lockAdminBtn');
const adminAuthSection = document.getElementById('adminAuthSection');
const adminDashboard = document.getElementById('adminDashboard');
const adminFeedback = document.getElementById('adminFeedback');

function showAdminFeedback(msg, isError = false) {
    adminFeedback.textContent = msg;
    adminFeedback.style.color = isError ? '#f87171' : '#34d399';
    setTimeout(() => {
        adminFeedback.textContent = '';
    }, 3000);
}

function updateAdminStats() {
    const defaultNames = new Set(defaultSites.map(s => s.name));
    document.getElementById('statTotalSites').textContent = String(sites.length);
    document.getElementById('statDavlatCount').textContent = String(sites.filter(s => s.cat === 'davlat').length);
    document.getElementById('statInteraktivCount').textContent = String(sites.filter(s => s.cat === 'interaktiv').length);
    document.getElementById('statCustomCount').textContent = String(sites.filter(s => !defaultNames.has(s.name)).length);
}

openAdminBtn.addEventListener('click', () => {
    adminOverlay.classList.add('active');
});

closeAdminBtn.addEventListener('click', () => {
    adminOverlay.classList.remove('active');
});

lockAdminBtn.addEventListener('click', () => {
    adminDashboard.style.display = 'none';
    adminAuthSection.style.display = 'block';
    document.getElementById('adminPassInput').value = '';
});

verifyAdminBtn.addEventListener('click', () => {
    const pass = document.getElementById('adminPassInput').value;
    if (pass === adminPassword) {
        adminAuthSection.style.display = 'none';
        adminDashboard.style.display = 'block';
        document.getElementById('adminError').textContent = '';
        updateAdminStats();
        renderAdminSitesList();
    } else {
        document.getElementById('adminError').textContent = "Noto'g'ri parol!";
    }
});

document.querySelectorAll('.admin-tab').forEach(tab => {
    tab.addEventListener('click', () => {
        document.querySelectorAll('.admin-tab').forEach(t => t.classList.remove('active'));
        document.querySelectorAll('.admin-tab-panel').forEach(p => p.classList.remove('active'));
        tab.classList.add('active');
        document.getElementById('tab-' + tab.getAttribute('data-admintab')).classList.add('active');
    });
});

const siteEditorForm = document.getElementById('siteEditorForm');
const editSiteIndexInput = document.getElementById('editSiteIndex');
const siteFormTitle = document.getElementById('siteFormTitle');
const cancelEditSiteBtn = document.getElementById('cancelEditSiteBtn');

function resetSiteEditorForm() {
    editSiteIndexInput.value = "-1";
    siteFormTitle.innerHTML = '<i class="fa-solid fa-plus-circle"></i> Yangi Ta\'lim Sayti Qo\'shish';
    cancelEditSiteBtn.style.display = 'none';
    siteEditorForm.reset();
}

cancelEditSiteBtn.addEventListener('click', resetSiteEditorForm);

siteEditorForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('newSiteName').value.trim();
    const url = document.getElementById('newSiteUrl').value.trim();
    const desc = document.getElementById('newSiteDesc').value.trim();
    const cat = document.getElementById('newSiteCat').value;
    const editIndex = parseInt(editSiteIndexInput.value, 10);

    if (editIndex >= 0 && sites[editIndex]) {
        sites[editIndex] = { name, url, desc, cat };
        showAdminFeedback(`"${name}" yangilandi.`);
    } else {
        sites.unshift({ name, url, desc, cat });
        showAdminFeedback(`"${name}" portalga qo'shildi.`);
    }

    saveSites();
    renderCards();
    updateAdminStats();
    renderAdminSitesList();
    resetSiteEditorForm();
});

window.editSite = function(index) {
    const target = sites[index];
    if (!target) return;
    editSiteIndexInput.value = String(index);
    document.getElementById('newSiteName').value = target.name;
    document.getElementById('newSiteUrl').value = target.url;
    document.getElementById('newSiteDesc').value = target.desc;
    document.getElementById('newSiteCat').value = target.cat;
    siteFormTitle.innerHTML = `<i class="fa-solid fa-pen"></i> Tahrirlash: ${target.name}`;
    cancelEditSiteBtn.style.display = 'inline-block';
};

window.deleteSite = function(index) {
    const removed = sites[index]?.name || "Sayt";
    sites.splice(index, 1);
    saveSites();
    renderCards();
    updateAdminStats();
    renderAdminSitesList();
    showAdminFeedback(`"${removed}" o'chirildi.`);
};

const adminSiteSearch = document.getElementById('adminSiteSearch');
adminSiteSearch.addEventListener('input', renderAdminSitesList);

function renderAdminSitesList() {
    const container = document.getElementById('adminSitesContainer');
    const query = (adminSiteSearch.value || '').toLowerCase().trim();
    document.getElementById('totalSitesCount').textContent = String(sites.length);
    container.innerHTML = '';

    sites.forEach((site, idx) => {
        if (query && !site.name.toLowerCase().includes(query) && !site.cat.toLowerCase().includes(query)) {
            return;
        }
        const item = document.createElement('div');
        item.className = 'admin-site-item';
        item.innerHTML = `
            <div>
                <strong>${site.name}</strong> <small style="color:#94a3b8">(${categoryLabels[site.cat] || site.cat})</small>
            </div>
            <div class="admin-item-actions">
                <button type="button" class="edit-site-btn" onclick="editSite(${idx})" title="Tahrirlash">
                    <i class="fa-solid fa-pen"></i>
                </button>
                <button type="button" class="delete-site-btn" onclick="deleteSite(${idx})" title="O'chirish">
                    <i class="fa-solid fa-trash"></i>
                </button>
            </div>
        `;
        container.appendChild(item);
    });
}

document.getElementById('passwordForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const p1 = document.getElementById('newAdminPassInput').value;
    const p2 = document.getElementById('confirmAdminPassInput').value;

    if (p1.length < 4) {
        showAdminFeedback("Parol kamida 4 belgidan iborat bo'lsin.", true);
        return;
    }
    if (p1 !== p2) {
        showAdminFeedback("Parollar bir xil emas!", true);
        return;
    }
    adminPassword = p1;
    localStorage.setItem('maktabAdminPass', adminPassword);
    e.target.reset();
    showAdminFeedback("Admin paroli yangilandi.");
});

const backupJsonArea = document.getElementById('backupJsonArea');

document.getElementById('exportSitesBtn').addEventListener('click', () => {
    const jsonStr = JSON.stringify(sites, null, 2);
    backupJsonArea.value = jsonStr;
    if (navigator.clipboard) {
        navigator.clipboard.writeText(jsonStr).catch(() => {});
    }
    showAdminFeedback("JSON nusxalandi.");
});

document.getElementById('importSitesBtn').addEventListener('click', () => {
    try {
        const parsed = JSON.parse(backupJsonArea.value);
        if (!Array.isArray(parsed) || parsed.length === 0) {
            showAdminFeedback("JSON massiv bo'lishi va kamida 1 ta sayt bo'lishi kerak.", true);
            return;
        }
        sites = parsed;
        saveSites();
        renderCards();
        updateAdminStats();
        renderAdminSitesList();
        showAdminFeedback("Saytlar JSON'dan tiklandi.");
    } catch (err) {
        showAdminFeedback("JSON formati noto'g'ri!", true);
    }
});

document.getElementById('resetDefaultBtn').addEventListener('click', () => {
    sites = [...defaultSites];
    saveSites();
    renderCards();
    updateAdminStats();
    renderAdminSitesList();
    resetSiteEditorForm();
    showAdminFeedback("Standart saytlar tiklandi.");
});

// ==========================================
// 6. TAQDIMOT REJIMI, SOAT VA 45 DAQIQALIK TAYMER
// ==========================================
const presentBtn = document.getElementById('presentationToggleBtn');
presentBtn.addEventListener('click', () => {
    document.body.classList.toggle('presentation-mode');
    presentBtn.classList.toggle('active');
});

function updateClock() {
    const now = new Date();
    document.getElementById('clock').textContent = now.toLocaleTimeString('uz-UZ');

    const months = ["Yanvar", "Fevral", "Mart", "Aprel", "May", "Iyun", "Iyul", "Avgust", "Sentabr", "Oktabr", "Noyabr", "Dekabr"];
    const days = ["Yakshanba", "Dushanba", "Seshanba", "Chorshanba", "Payshanba", "Juma", "Shanba"];
    document.getElementById('date').textContent = `${days[now.getDay()]}, ${now.getDate()}-${months[now.getMonth()]}`;
}
setInterval(updateClock, 1000);
updateClock();

let lessonSeconds = 45 * 60;
let timerInterval = null;
const timerDisplay = document.getElementById('timerDisplay');
const timerToggleBtn = document.getElementById('timerToggleBtn');
const timerResetBtn = document.getElementById('timerResetBtn');

function renderTimer() {
    const m = String(Math.floor(lessonSeconds / 60)).padStart(2, '0');
    const s = String(lessonSeconds % 60).padStart(2, '0');
    timerDisplay.textContent = `${m}:${s}`;
}

timerToggleBtn.addEventListener('click', () => {
    if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
        timerToggleBtn.innerHTML = '<i class="fa-solid fa-play"></i>';
    } else {
        timerToggleBtn.innerHTML = '<i class="fa-solid fa-pause"></i>';
        timerInterval = setInterval(() => {
            if (lessonSeconds > 0) {
                lessonSeconds--;
                renderTimer();
            } else {
                clearInterval(timerInterval);
                timerInterval = null;
                timerToggleBtn.innerHTML = '<i class="fa-solid fa-play"></i>';
                alert("Dars vaqti tugadi!");
            }
        }, 1000);
    }
});

timerResetBtn.addEventListener('click', () => {
    clearInterval(timerInterval);
    timerInterval = null;
    lessonSeconds = 45 * 60;
    timerToggleBtn.innerHTML = '<i class="fa-solid fa-play"></i>';
    renderTimer();
});