document.addEventListener('DOMContentLoaded', () => {
    // === Navigation Logic ===
    const navItems = document.querySelectorAll('.nav-item');
    const pageSections = document.querySelectorAll('.page-section');

    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            // Remove active class from all nav items and sections
            navItems.forEach(nav => nav.classList.remove('active'));
            pageSections.forEach(section => section.classList.remove('active'));

            // Add active class to clicked nav item
            item.classList.add('active');
            
            // Show corresponding section
            const targetId = item.getAttribute('data-target');
            document.getElementById(targetId).classList.add('active');
        });
    });

    // === Dark Mode Toggle Logic ===
    const themeToggle = document.querySelector('.theme-toggle');
    
    // Check for saved theme preference
    if (localStorage.getItem('theme') === 'dark') {
        document.body.setAttribute('data-theme', 'dark');
        themeToggle.innerHTML = '<i class="ph ph-sun"></i>';
    }

    themeToggle.addEventListener('click', () => {
        const body = document.body;
        
        if (body.getAttribute('data-theme') === 'dark') {
            body.removeAttribute('data-theme');
            themeToggle.innerHTML = '<i class="ph ph-moon"></i>';
            localStorage.setItem('theme', 'light');
        } else {
            body.setAttribute('data-theme', 'dark');
            themeToggle.innerHTML = '<i class="ph ph-sun"></i>';
            localStorage.setItem('theme', 'dark');
        }
        
        // Re-render charts to update colors for dark/light mode if needed
        updateChartColors();
    });

    // === Init Dynamic Data State ===
    loadAssets();
    loadTickets();
    initCharts();
    updateDashboard();
    renderBorrowSection();
    renderDepreciationSection();
    renderLifecycleSection();
    renderKanban();

    // Modal Control Setup
    setupModalHandlers();
});

let statusChart, depreciationChart;
let assets = [];
let tickets = [];

const DEFAULT_TICKETS = [
    { id: 'TKT-001', assetId: 'MN-2021-089', assetName: 'Dell Monitor 24"', title: 'จอ DELL 24" เปิดไม่ติด', desc: 'เปิดเครื่องแล้วหน้าจอดำทั้งหมด', priority: 'High', status: 'pending', tech: '', date: '2026-06-10' },
    { id: 'TKT-002', assetId: 'KB-2023-044', assetName: 'Keyboard Wireless', title: 'คีย์บอร์ดปุ่มค้าง', desc: 'ปุ่ม Space และ Enter ค้างอยู่ตลอดเวลา', priority: 'Low', status: 'pending', tech: '', date: '2026-06-12' },
    { id: 'TKT-003', assetId: 'NB-2020-112', assetName: 'Lenovo ThinkPad L13', title: 'เปลี่ยนแบตเตอรี่ ThinkPad', desc: 'แบตเตอรี่หมดเร็ว ค้างอยู่ได้เพียง 2 ชั่วโมง', priority: 'Medium', status: 'in-progress', tech: 'เอกชัย', date: '2026-06-08' },
    { id: 'TKT-004', assetId: 'NB-2020-112', assetName: 'Lenovo ThinkPad E14', title: 'อัปเกรด RAM เป็น 16GB', desc: 'เพิ่ม RAM จาก 8GB เป็น 16GB', priority: 'Low', status: 'done', tech: 'วิไล', date: '2026-06-01' }
];


const DEFAULT_ASSETS = [
    { id: 'NB-2023-045', name: 'MacBook Pro 14"', category: 'Notebook', purchaseDate: '2023-06-12', value: 75000, life: 3, status: 'กำลังยืม', borrower: 'สมชาย ใจดี' },
    { id: 'PJ-2022-012', name: 'Epson Projector', category: 'Projector', purchaseDate: '2022-03-18', value: 28000, life: 5, status: 'ใช้งานปกติ', borrower: '' },
    { id: 'MT-2024-002', name: 'Dell UltraSharp 27"', category: 'Monitor', purchaseDate: '2024-05-01', value: 18000, life: 3, status: 'กำลังยืม', borrower: 'วิชาญ เก่งการ' },
    { id: 'SV-2023-001', name: 'Server Rack A1', category: 'Server', purchaseDate: '2023-01-01', value: 250000, life: 5, status: 'ใช้งานปกติ', borrower: '' },
    { id: 'IP-2024-008', name: 'iPad Pro M2', category: 'Tablet', purchaseDate: '2024-02-15', value: 35000, life: 3, status: 'ใช้งานปกติ', borrower: '' },
    { id: 'PC-2020-099', name: 'Office PC Set 10 เครื่อง', category: 'Desktop', purchaseDate: '2020-03-10', value: 200000, life: 5, status: 'รอจำหน่าย', borrower: '' },
    { id: 'NB-2019-001', name: 'Lenovo ThinkPad T480', category: 'Notebook', purchaseDate: '2019-04-10', value: 45000, life: 5, status: 'รอจำหน่าย', borrower: '' },
    { id: 'SW-2021-014', name: 'Cisco Switch 24-Port', category: 'Network', purchaseDate: '2021-08-20', value: 55000, life: 5, status: 'ใช้งานปกติ', borrower: '' },
    { id: 'NB-2026-005', name: 'MacBook Air M3', category: 'Notebook', purchaseDate: '2026-01-10', value: 43000, life: 3, status: 'ใช้งานปกติ', borrower: '' },
    { id: 'NB-2020-112', name: 'Lenovo ThinkPad L13', category: 'Notebook', purchaseDate: '2020-11-15', value: 32000, life: 5, status: 'กำลังซ่อม', borrower: '' },
    { id: 'MN-2021-089', name: 'Dell Monitor 24"', category: 'Monitor', purchaseDate: '2021-05-12', value: 6500, life: 5, status: 'กำลังซ่อม', borrower: '' },
    { id: 'KB-2023-044', name: 'Keyboard Wireless', category: 'Other', purchaseDate: '2023-08-20', value: 2500, life: 3, status: 'กำลังซ่อม', borrower: '' }
];

function loadAssets() {
    const data = localStorage.getItem('eitams_assets');
    if (data) {
        assets = JSON.parse(data);
    } else {
        assets = [...DEFAULT_ASSETS];
        saveAssets();
    }
}

function saveAssets() {
    localStorage.setItem('eitams_assets', JSON.stringify(assets));
}

function loadTickets() {
    const data = localStorage.getItem('eitams_tickets');
    if (data) {
        tickets = JSON.parse(data);
    } else {
        tickets = [...DEFAULT_TICKETS];
        saveTickets();
    }
}

function saveTickets() {
    localStorage.setItem('eitams_tickets', JSON.stringify(tickets));
}

function renderKanban() {
    const board = document.getElementById('kanbanBoard');
    if (!board) return;

    const pending   = tickets.filter(t => t.status === 'pending');
    const inProg    = tickets.filter(t => t.status === 'in-progress');
    const done      = tickets.filter(t => t.status === 'done');

    const priorityBadge = (p) => {
        if (p === 'High')   return 'badge-danger';
        if (p === 'Medium') return 'badge-warning';
        return 'badge-success';
    };

    const renderCard = (ticket) => {
        let actionBtn = '';
        if (ticket.status === 'pending') {
            actionBtn = `<button class="btn-kanban start" data-id="${ticket.id}"><i class="ph ph-play"></i> \u0e40\u0e23\u0e34\u0e48\u0e21\u0e0b\u0e48\u0e2d\u0e21</button>`;
        } else if (ticket.status === 'in-progress') {
            actionBtn = `<button class="btn-kanban done" data-id="${ticket.id}"><i class="ph ph-check"></i> \u0e0b\u0e48\u0e2d\u0e21\u0e40\u0e2a\u0e23\u0e47\u0e08</button>`;
        }
        const techLine = ticket.tech
            ? `<p class="text-small text-muted"><i class="ph ph-user"></i> \u0e0a\u0e48\u0e32\u0e07: ${ticket.tech}</p>`
            : '';
        return `
            <div class="task-card" data-tid="${ticket.id}">
                <h4>${ticket.title}</h4>
                <p>\u0e2d\u0e38\u0e1b\u0e01\u0e23\u0e13\u0e4c: ${ticket.assetName} (${ticket.assetId})</p>
                ${techLine}
                <div class="task-card-footer">
                    <span class="badge ${priorityBadge(ticket.priority)}">${ticket.priority}</span>
                    ${actionBtn}
                </div>
            </div>`;
    };

    const emptyMsg = `<div class="kanban-empty"><i class="ph ph-check-circle"></i><br>\u0e44\u0e21\u0e48\u0e21\u0e35\u0e23\u0e32\u0e22\u0e01\u0e32\u0e23</div>`;

    board.innerHTML = `
        <div class="kanban-col">
            <h3>\u0e23\u0e2d\u0e0b\u0e48\u0e2d\u0e21 (Pending) <span class="badge badge-danger">${pending.length}</span></h3>
            ${pending.length ? pending.map(renderCard).join('') : emptyMsg}
        </div>
        <div class="kanban-col">
            <h3>\u0e01\u0e33\u0e25\u0e31\u0e07\u0e0b\u0e48\u0e2d\u0e21 (In Progress) <span class="badge badge-warning">${inProg.length}</span></h3>
            ${inProg.length ? inProg.map(renderCard).join('') : emptyMsg}
        </div>
        <div class="kanban-col">
            <h3>\u0e0b\u0e48\u0e2d\u0e21\u0e40\u0e2a\u0e23\u0e47\u0e08 (Completed) <span class="badge badge-primary">${done.length}</span></h3>
            ${done.length ? done.map(renderCard).join('') : emptyMsg}
        </div>`;

    // Wire up "เริ่มซ่อม" buttons
    board.querySelectorAll('.btn-kanban.start').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const id = e.currentTarget.getAttribute('data-id');
            const ticket = tickets.find(t => t.id === id);
            if (!ticket) return;
            ticket.status = 'in-progress';
            if (!ticket.tech) ticket.tech = '\u0e40\u0e2d\u0e01\u0e0a\u0e31\u0e22';
            saveTickets();
            renderKanban();
            showToast(`\u0e40\u0e23\u0e34\u0e48\u0e21\u0e0b\u0e48\u0e2d\u0e21 "${ticket.title}" \u0e41\u0e25\u0e49\u0e27`, 'info');
        });
    });

    // Wire up "ซ่อมเสร็จ" buttons
    board.querySelectorAll('.btn-kanban.done').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const id = e.currentTarget.getAttribute('data-id');
            const ticket = tickets.find(t => t.id === id);
            if (!ticket) return;
            ticket.status = 'done';
            saveTickets();
            // Restore the asset to ใช้งานปกติ
            const asset = assets.find(a => a.id === ticket.assetId);
            if (asset && asset.status === '\u0e01\u0e33\u0e25\u0e31\u0e07\u0e0b\u0e48\u0e2d\u0e21') {
                const stillBroken = tickets.some(t => t.assetId === ticket.assetId && t.status !== 'done' && t.id !== ticket.id);
                if (!stillBroken) {
                    asset.status = '\u0e43\u0e0a\u0e49\u0e07\u0e32\u0e19\u0e1b\u0e01\u0e15\u0e34';
                    saveAssets();
                    updateDashboard();
                    renderLifecycleSection();
                }
            }
            renderKanban();
            showToast(`\u0e0b\u0e48\u0e2d\u0e21 "${ticket.title}" \u0e40\u0e2a\u0e23\u0e47\u0e08\u0e40\u0e23\u0e35\u0e22\u0e1a\u0e23\u0e49\u0e2d\u0e22\u0e41\u0e25\u0e49\u0e27!`, 'success');
        });
    });
}

function getStatusCounts() {
    const counts = {
        'ใช้งานปกติ': 0,
        'กำลังยืม': 0,
        'กำลังซ่อม': 0,
        'รอจำหน่าย': 0
    };
    assets.forEach(asset => {
        if (counts[asset.status] !== undefined) {
            counts[asset.status]++;
        } else {
            counts['ใช้งานปกติ']++;
        }
    });
    return counts;
}

function getDepreciationTrendData() {
    const years = ['2022', '2023', '2024', '2025', '2026', '2027'];
    const data = years.map(yearStr => {
        const yearDate = new Date(`${yearStr}-12-31`);
        let totalValue = 0;
        
        assets.forEach(asset => {
            const purchaseDate = new Date(asset.purchaseDate);
            if (purchaseDate <= yearDate) {
                const ageInYears = (yearDate - purchaseDate) / (1000 * 60 * 60 * 24 * 365.25);
                const initialValue = parseFloat(asset.value);
                const usefulLife = parseFloat(asset.life);
                
                const depreciationPerYear = initialValue / usefulLife;
                const accumulated = Math.min(initialValue, depreciationPerYear * ageInYears);
                const valueAtYearEnd = initialValue - accumulated;
                
                totalValue += valueAtYearEnd;
            }
        });
        
        return parseFloat((totalValue / 1000).toFixed(1));
    });
    return data;
}

function formatThaiDate(dateStr) {
    if (!dateStr) return '-';
    const date = new Date(dateStr);
    const months = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
    return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear() + 543}`;
}

function calculateDepreciation(asset) {
    const purchaseDate = new Date(asset.purchaseDate);
    const currentDate = new Date();
    
    let ageInYears = (currentDate - purchaseDate) / (1000 * 60 * 60 * 24 * 365.25);
    if (ageInYears < 0) ageInYears = 0;
    
    const initialValue = parseFloat(asset.value);
    const usefulLife = parseFloat(asset.life);
    
    if (usefulLife <= 0) return { currentValue: 0, accumulated: initialValue, isFullyDepreciated: true };
    
    const depreciationPerYear = initialValue / usefulLife;
    let accumulated = depreciationPerYear * ageInYears;
    
    if (accumulated > initialValue) {
        accumulated = initialValue;
    }
    
    const currentValue = initialValue - accumulated;
    const isFullyDepreciated = ageInYears >= usefulLife;
    
    return {
        currentValue: Math.round(currentValue),
        accumulated: Math.round(accumulated),
        isFullyDepreciated: isFullyDepreciated
    };
}

// Render All Assets Table on Dashboard
function renderAllAssets(filterQuery = '') {
    const tbody = document.getElementById('allAssetsTableBody');
    if (!tbody) return;
    
    tbody.innerHTML = '';
    
    const filtered = assets.filter(asset => {
        const query = filterQuery.toLowerCase();
        return asset.id.toLowerCase().includes(query) ||
               asset.name.toLowerCase().includes(query) ||
               asset.category.toLowerCase().includes(query) ||
               asset.status.toLowerCase().includes(query);
    });
    
    if (filtered.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" style="text-align: center; color: var(--text-muted); padding: 32px;">ไม่พบข้อมูลอุปกรณ์</td></tr>`;
        return;
    }
    
    filtered.forEach(asset => {
        let badgeClass = 'badge-primary';
        if (asset.status === 'ใช้งานปกติ') badgeClass = 'badge-success';
        else if (asset.status === 'กำลังยืม') badgeClass = 'badge-warning';
        else if (asset.status === 'กำลังซ่อม') badgeClass = 'badge-danger';
        else if (asset.status === 'รอจำหน่าย') badgeClass = 'badge-primary';
        
        const row = document.createElement('tr');
        row.innerHTML = `
            <td><strong>${asset.id}</strong></td>
            <td>${asset.name}</td>
            <td>${asset.category}</td>
            <td>${formatThaiDate(asset.purchaseDate)}</td>
            <td>฿${parseFloat(asset.value).toLocaleString()}</td>
            <td><span class="badge ${badgeClass}">${asset.status}</span></td>
        `;
        tbody.appendChild(row);
    });
}

// Render Borrow Section Table
function renderBorrowSection() {
    const tbody = document.getElementById('borrowTableBody');
    if (!tbody) return;
    
    tbody.innerHTML = '';
    
    const borrowAssets = assets.filter(asset => asset.borrower);
    
    if (borrowAssets.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" style="text-align: center; color: var(--text-muted); padding: 32px;">ไม่มีบันทึกการยืม-คืนอุปกรณ์</td></tr>`;
        return;
    }
    
    borrowAssets.forEach(asset => {
        const isBorrowed = asset.status === 'กำลังยืม';
        const badgeClass = isBorrowed ? 'badge-warning' : 'badge-success';
        const badgeText = isBorrowed ? 'กำลังยืม' : 'คืนแล้ว';
        const actionBtn = isBorrowed 
            ? `<button class="btn-small btn-return" data-id="${asset.id}">คืนของ</button>`
            : `<button class="btn-small btn-outline" style="cursor: default;">คืนแล้ว</button>`;
        
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${asset.id}</td>
            <td>${asset.name}</td>
            <td>${asset.borrower}</td>
            <td>${formatThaiDate(asset.purchaseDate)}</td>
            <td><span class="badge ${badgeClass}">${badgeText}</span></td>
            <td>${actionBtn}</td>
        `;
        tbody.appendChild(row);
    });
    
    tbody.querySelectorAll('.btn-return').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const id = e.target.getAttribute('data-id');
            returnAsset(id);
        });
    });
}

function returnAsset(id) {
    const asset = assets.find(a => a.id === id);
    if (asset) {
        asset.status = 'ใช้งานปกติ';
        saveAssets();
        showToast(`คืนอุปกรณ์ ${asset.name} เรียบร้อยแล้ว`, 'success');
        updateDashboard();
        renderBorrowSection();
    }
}

// Render Depreciation Table
function renderDepreciationSection() {
    const tbody = document.getElementById('depreciationTableBody');
    if (!tbody) return;
    
    tbody.innerHTML = '';
    
    if (assets.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" style="text-align: center; color: var(--text-muted); padding: 32px;">ไม่มีข้อมูลค่าเสื่อมราคา</td></tr>`;
        return;
    }
    
    assets.forEach(asset => {
        const dep = calculateDepreciation(asset);
        const badgeClass = dep.isFullyDepreciated ? 'badge-success' : 'badge-primary';
        const badgeText = dep.isFullyDepreciated ? 'ตัดจำหน่ายครบแล้ว' : 'กำลังตัดจำหน่าย';
        const valColor = dep.isFullyDepreciated ? 'inherit' : 'var(--danger)';
        
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${asset.name}</td>
            <td>${formatThaiDate(asset.purchaseDate)}</td>
            <td>฿${parseFloat(asset.value).toLocaleString()}</td>
            <td>${asset.life}</td>
            <td><strong style="color: ${valColor}">฿${dep.currentValue.toLocaleString()}</strong></td>
            <td><span class="badge ${badgeClass}">${badgeText}</span></td>
        `;
        tbody.appendChild(row);
    });
}

// Render Lifecycle List
function renderLifecycleSection() {
    const list = document.getElementById('lifecycleList');
    if (!list) return;
    
    list.innerHTML = '';
    
    if (assets.length === 0) {
        list.innerHTML = `<div style="text-align: center; color: var(--text-muted); padding: 32px;">ไม่มีข้อมูลอายุการใช้งาน</div>`;
        return;
    }
    
    assets.forEach(asset => {
        const purchaseDate = new Date(asset.purchaseDate);
        const currentDate = new Date();
        const ageInYears = (currentDate - purchaseDate) / (1000 * 60 * 60 * 24 * 365.25);
        const usefulLife = parseFloat(asset.life);
        
        let itemClass = 'good';
        let iconClass = 'ph ph-check-circle text-success';
        let statusTitle = 'สถานะปกติ';
        let statusDesc = `${asset.name} (${asset.id}) - ประกันคงเหลือ ${(usefulLife - ageInYears).toFixed(1)} ปี`;
        let actionBtn = `<button class="btn-small btn-outline" style="cursor: default;">ดูข้อมูลเพิ่มเติม</button>`;
        
        if (ageInYears >= usefulLife) {
            itemClass = 'alert';
            iconClass = 'ph ph-warning-circle text-danger';
            statusTitle = 'หมดประกันและหมดอายุการใช้งาน';
            statusDesc = `${asset.name} (${asset.id}) - ใช้งานมาแล้ว ${ageInYears.toFixed(1)} ปี (อายุใช้งานกำหนดไว้ ${usefulLife} ปี)`;
            actionBtn = `<button class="btn-small btn-purch" data-id="${asset.id}">วางแผนจัดซื้อทดแทน</button>`;
        } else if (usefulLife - ageInYears <= 0.5) {
            itemClass = 'warning';
            iconClass = 'ph ph-clock text-warning';
            statusTitle = 'ใกล้หมดประกัน/หมดอายุใช้งาน';
            statusDesc = `${asset.name} (${asset.id}) - เหลือเวลาใช้งานอีกประมาณ ${Math.max(0, Math.round((usefulLife - ageInYears) * 12))} เดือน`;
            actionBtn = `<button class="btn-small btn-ma" data-id="${asset.id}">แจ้งต่อประกัน MA</button>`;
        }
        
        const item = document.createElement('div');
        item.className = `lifecycle-item ${itemClass}`;
        item.innerHTML = `
            <i class="${iconClass}"></i>
            <div>
                <h4>${statusTitle}</h4>
                <p>${statusDesc}</p>
            </div>
            ${actionBtn}
        `;
        list.appendChild(item);
    });

    list.querySelectorAll('.btn-purch').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const id = e.target.getAttribute('data-id');
            showToast(`กำลังวางแผนจัดซื้อทดแทนสำหรับอุปกรณ์ ${id}...`, 'info');
        });
    });

    list.querySelectorAll('.btn-ma').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const id = e.target.getAttribute('data-id');
            showToast(`ส่งคำขอแจ้งต่อประกัน MA สำหรับอุปกรณ์ ${id} เรียบร้อยแล้ว`, 'success');
        });
    });
}

function updateDashboard() {
    const totalCount = assets.length;
    const statusCounts = getStatusCounts();
    
    let nearExpiryCount = 0;
    assets.forEach(asset => {
        const purchaseDate = new Date(asset.purchaseDate);
        const currentDate = new Date();
        const ageInYears = (currentDate - purchaseDate) / (1000 * 60 * 60 * 24 * 365.25);
        const usefulLife = parseFloat(asset.life);
        if (ageInYears >= usefulLife || (usefulLife - ageInYears <= 0.5)) {
            nearExpiryCount++;
        }
    });
    
    document.getElementById('totalAssetsCount').textContent = totalCount.toLocaleString();
    document.getElementById('borrowedCount').textContent = statusCounts['กำลังยืม'].toLocaleString();
    document.getElementById('maintenanceCount').textContent = statusCounts['กำลังซ่อม'].toLocaleString();
    document.getElementById('lifecycleWarningCount').textContent = nearExpiryCount.toLocaleString();
    
    if (statusChart) {
        statusChart.data.datasets[0].data = [
            statusCounts['ใช้งานปกติ'],
            statusCounts['กำลังยืม'],
            statusCounts['กำลังซ่อม'],
            statusCounts['รอจำหน่าย']
        ];
        statusChart.update();
    }
    
    if (depreciationChart) {
        depreciationChart.data.datasets[0].data = getDepreciationTrendData();
        depreciationChart.update();
    }
    
    const searchVal = document.getElementById('assetSearchInput') ? document.getElementById('assetSearchInput').value : '';
    renderAllAssets(searchVal);
}

function showToast(message, type = 'success') {
    const container = document.getElementById('toastContainer');
    if (!container) return;
    
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    const icon = type === 'success' ? 'ph ph-check-circle' : 'ph ph-info';
    
    toast.innerHTML = `
        <i class="${icon}"></i>
        <div>${message}</div>
    `;
    
    container.appendChild(toast);
    
    setTimeout(() => {
        toast.style.animation = 'fadeOut 0.3s forwards';
        setTimeout(() => {
            toast.remove();
        }, 300);
    }, 3000);
}

function setupModalHandlers() {
    const addDeviceBtn = document.getElementById('addDeviceBtn');
    const addDeviceModal = document.getElementById('addDeviceModal');
    const closeModalBtn = document.getElementById('closeModalBtn');
    const cancelModalBtn = document.getElementById('cancelModalBtn');
    const addDeviceForm = document.getElementById('addDeviceForm');
    const deviceStatusSelect = document.getElementById('deviceStatus');
    const borrowerField = document.getElementById('borrowerField');
    const borrowerNameInput = document.getElementById('borrowerName');
    const searchInput = document.getElementById('assetSearchInput');

    if (addDeviceBtn && addDeviceModal) {
        addDeviceBtn.addEventListener('click', () => {
            addDeviceForm.reset();
            
            const currentYear = new Date().getFullYear();
            const count = assets.length + 1;
            const paddedCount = String(count).padStart(3, '0');
            document.getElementById('deviceId').value = `EQ-${currentYear}-${paddedCount}`;
            
            document.getElementById('purchaseDate').value = new Date().toISOString().split('T')[0];
            
            borrowerField.style.display = 'none';
            borrowerNameInput.removeAttribute('required');
            
            addDeviceModal.classList.add('active');
        });
    }

    function closeModal() {
        if (addDeviceModal) addDeviceModal.classList.remove('active');
    }

    if (closeModalBtn) closeModalBtn.addEventListener('click', closeModal);
    if (cancelModalBtn) cancelModalBtn.addEventListener('click', closeModal);

    if (deviceStatusSelect) {
        deviceStatusSelect.addEventListener('change', (e) => {
            if (e.target.value === 'กำลังยืม') {
                borrowerField.style.display = 'block';
                borrowerNameInput.setAttribute('required', 'true');
            } else {
                borrowerField.style.display = 'none';
                borrowerNameInput.removeAttribute('required');
                borrowerNameInput.value = '';
            }
        });
    }

    if (addDeviceForm) {
        addDeviceForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const id = document.getElementById('deviceId').value.trim();
            const name = document.getElementById('deviceName').value.trim();
            const category = document.getElementById('deviceCategory').value;
            const purchaseDate = document.getElementById('purchaseDate').value;
            const value = parseFloat(document.getElementById('initialValue').value);
            const life = parseInt(document.getElementById('usefulLife').value);
            const status = document.getElementById('deviceStatus').value;
            const borrower = status === 'กำลังยืม' ? document.getElementById('borrowerName').value.trim() : '';
            
            if (assets.some(a => a.id.toLowerCase() === id.toLowerCase())) {
                showToast(`รหัสอุปกรณ์ ${id} นี้มีอยู่ในระบบแล้ว!`, 'info');
                return;
            }
            
            const newAsset = { id, name, category, purchaseDate, value, life, status, borrower };
            assets.push(newAsset);
            saveAssets();
            
            showToast(`เพิ่มอุปกรณ์ ${name} สำเร็จแล้ว`, 'success');
            closeModal();
            
            updateDashboard();
            renderBorrowSection();
            renderDepreciationSection();
            renderLifecycleSection();
        });
    }

    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            renderAllAssets(e.target.value);
        });
    }

    // === QR Code Scan Modal Handlers ===
    const scanQrBtn = document.getElementById('scanQrBtn');
    const qrScanModal = document.getElementById('qrScanModal');
    const closeQrModalBtn = document.getElementById('closeQrModalBtn');
    const qrSimulateSelect = document.getElementById('qrSimulateSelect');
    
    const qrActionView = document.getElementById('qrActionView');
    const qrDeviceName = document.getElementById('qrDeviceName');
    const qrDeviceStatus = document.getElementById('qrDeviceStatus');
    const qrBorrowForm = document.getElementById('qrBorrowForm');
    const qrReturnForm = document.getElementById('qrReturnForm');
    const qrUnavailableWarning = document.getElementById('qrUnavailableWarning');
    
    const qrBorrowerNameInput = document.getElementById('qrBorrowerName');
    const btnConfirmQrBorrow = document.getElementById('btnConfirmQrBorrow');
    const btnConfirmQrReturn = document.getElementById('btnConfirmQrReturn');
    
    let activeQrAsset = null;

    function populateQrSimulationDropdown() {
        if (!qrSimulateSelect) return;
        qrSimulateSelect.innerHTML = '<option value="" selected>--- เลือกอุปกรณ์เพื่อจำลองการสแกน ---</option>';
        assets.forEach(asset => {
            const opt = document.createElement('option');
            opt.value = asset.id;
            opt.textContent = `[${asset.id}] - ${asset.name} (${asset.status})`;
            qrSimulateSelect.appendChild(opt);
        });
    }

    if (scanQrBtn && qrScanModal) {
        scanQrBtn.addEventListener('click', () => {
            populateQrSimulationDropdown();
            if (qrActionView) qrActionView.style.display = 'none';
            if (qrSimulateSelect) qrSimulateSelect.value = '';
            activeQrAsset = null;
            qrScanModal.classList.add('active');
        });
    }

    function closeQrModal() {
        if (qrScanModal) qrScanModal.classList.remove('active');
    }

    if (closeQrModalBtn) closeQrModalBtn.addEventListener('click', closeQrModal);

    if (qrSimulateSelect) {
        qrSimulateSelect.addEventListener('change', (e) => {
            const assetId = e.target.value;
            if (!assetId) {
                if (qrActionView) qrActionView.style.display = 'none';
                activeQrAsset = null;
                return;
            }
            
            const asset = assets.find(a => a.id === assetId);
            if (!asset) return;
            
            activeQrAsset = asset;
            
            if (qrActionView) qrActionView.style.display = 'block';
            if (qrDeviceName) qrDeviceName.innerHTML = `<i class="ph ph-desktop"></i> ${asset.name} (${asset.id})`;
            if (qrDeviceStatus) qrDeviceStatus.textContent = `สถานะปัจจุบัน: ${asset.status}`;
            
            if (qrBorrowForm) qrBorrowForm.style.display = 'none';
            if (qrReturnForm) qrReturnForm.style.display = 'none';
            if (qrUnavailableWarning) qrUnavailableWarning.style.display = 'none';
            
            if (asset.status === 'ใช้งานปกติ') {
                if (qrBorrowForm) qrBorrowForm.style.display = 'block';
                if (qrBorrowerNameInput) {
                    qrBorrowerNameInput.value = '';
                    qrBorrowerNameInput.focus();
                }
            } else if (asset.status === 'กำลังยืม') {
                if (qrReturnForm) qrReturnForm.style.display = 'block';
            } else {
                if (qrUnavailableWarning) qrUnavailableWarning.style.display = 'block';
            }
        });
    }

    if (btnConfirmQrBorrow) {
        btnConfirmQrBorrow.addEventListener('click', () => {
            if (!activeQrAsset) return;
            const borrowerName = qrBorrowerNameInput.value.trim();
            if (!borrowerName) {
                showToast('กรุณากรอกชื่อผู้ยืม!', 'info');
                return;
            }
            
            activeQrAsset.status = 'กำลังยืม';
            activeQrAsset.borrower = borrowerName;
            activeQrAsset.purchaseDate = new Date().toISOString().split('T')[0];
            
            saveAssets();
            showToast(`ยืมอุปกรณ์ ${activeQrAsset.name} ให้คุณ ${borrowerName} เรียบร้อยแล้ว`, 'success');
            closeQrModal();
            
            updateDashboard();
            renderBorrowSection();
            renderDepreciationSection();
            renderLifecycleSection();
        });
    }

    if (btnConfirmQrReturn) {
        btnConfirmQrReturn.addEventListener('click', () => {
            if (!activeQrAsset) return;
            
            activeQrAsset.status = 'ใช้งานปกติ';
            saveAssets();
            showToast(`คืนอุปกรณ์ ${activeQrAsset.name} เรียบร้อยแล้ว`, 'success');
            closeQrModal();
            
            updateDashboard();
            renderBorrowSection();
            renderDepreciationSection();
            renderLifecycleSection();
        });
    }

    // === Report Issue Modal Handlers ===
    const reportIssueBtn    = document.getElementById('reportIssueBtn');
    const reportIssueModal  = document.getElementById('reportIssueModal');
    const closeReportBtn    = document.getElementById('closeReportModalBtn');
    const cancelReportBtn   = document.getElementById('cancelReportModalBtn');
    const reportIssueForm   = document.getElementById('reportIssueForm');
    const issueDeviceSelect = document.getElementById('issueDevice');

    function openReportModal() {
        // Populate device dropdown with all assets
        if (issueDeviceSelect) {
            issueDeviceSelect.innerHTML = '<option value="" disabled selected>--- เลือกอุปกรณ์ ---</option>';
            assets.forEach(asset => {
                const opt = document.createElement('option');
                opt.value = asset.id;
                opt.textContent = `[${asset.id}] ${asset.name} (${asset.status})`;
                issueDeviceSelect.appendChild(opt);
            });
        }
        if (reportIssueForm) reportIssueForm.reset();
        if (reportIssueModal) reportIssueModal.classList.add('active');
    }

    function closeReportModal() {
        if (reportIssueModal) reportIssueModal.classList.remove('active');
    }

    if (reportIssueBtn)  reportIssueBtn.addEventListener('click', openReportModal);
    if (closeReportBtn)  closeReportBtn.addEventListener('click', closeReportModal);
    if (cancelReportBtn) cancelReportBtn.addEventListener('click', closeReportModal);

    if (reportIssueForm) {
        reportIssueForm.addEventListener('submit', (e) => {
            e.preventDefault();

            const assetId  = document.getElementById('issueDevice').value;
            const title    = document.getElementById('issueTitle').value.trim();
            const desc     = document.getElementById('issueDesc').value.trim();
            const priority = document.getElementById('issuePriority').value;
            const tech     = document.getElementById('issueTech').value;

            if (!assetId || !title) {
                showToast('กรุณากรอกข้อมูลให้ครบถ้วน!', 'info');
                return;
            }

            const asset = assets.find(a => a.id === assetId);
            const assetName = asset ? asset.name : assetId;

            // Create new ticket
            const newId = 'TKT-' + String(tickets.length + 1).padStart(3, '0');
            const newTicket = {
                id: newId,
                assetId,
                assetName,
                title,
                desc,
                priority,
                status: 'pending',
                tech,
                date: new Date().toISOString().split('T')[0]
            };
            tickets.push(newTicket);
            saveTickets();

            // Update asset status to กำลังซ่อม
            if (asset) {
                asset.status = 'กำลังซ่อม';
                saveAssets();
            }

            showToast(`แจ้งปัญหา "${title}" สำเร็จแล้ว — อุปกรณ์ถูกตั้งสถานะ กำลังซ่อม`, 'success');
            closeReportModal();

            renderKanban();
            updateDashboard();
            renderBorrowSection();
            renderDepreciationSection();
            renderLifecycleSection();
        });
    }
}

// === Initialize Charts ===
function initCharts() {
    const isDark = document.body.getAttribute('data-theme') === 'dark';
    const textColor = isDark ? '#f5f6fa' : '#2d3436';
    
    Chart.defaults.color = textColor;
    Chart.defaults.font.family = "'Outfit', sans-serif";

    // 1. Asset Status Chart (Doughnut)
    const ctxStatus = document.getElementById('assetStatusChart').getContext('2d');
    statusChart = new Chart(ctxStatus, {
        type: 'doughnut',
        data: {
            labels: ['ใช้งานปกติ', 'กำลังยืม', 'กำลังซ่อม', 'รอจำหน่าย'],
            datasets: [{
                data: (() => {
                    const counts = getStatusCounts();
                    return [
                        counts['ใช้งานปกติ'],
                        counts['กำลังยืม'],
                        counts['กำลังซ่อม'],
                        counts['รอจำหน่าย']
                    ];
                })(),
                backgroundColor: [
                    '#00b894', // success
                    '#6c5ce7', // primary
                    '#fdcb6e', // warning
                    '#d63031'  // danger
                ],
                borderWidth: 0,
                hoverOffset: 10
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { 
                    position: 'right',
                    labels: {
                        color: textColor,
                        padding: 20,
                        font: { size: 13 }
                    }
                }
            },
            cutout: '75%',
            animation: {
                animateScale: true,
                animateRotate: true
            }
        }
    });

    // 2. Depreciation Chart (Line)
    const ctxDepreciation = document.getElementById('depreciationChart').getContext('2d');
    
    const gradient = ctxDepreciation.createLinearGradient(0, 0, 0, 400);
    gradient.addColorStop(0, 'rgba(108, 92, 231, 0.5)');
    gradient.addColorStop(1, 'rgba(108, 92, 231, 0.0)');

    depreciationChart = new Chart(ctxDepreciation, {
        type: 'line',
        data: {
            labels: ['2022', '2023', '2024', '2025', '2026', '2027'],
            datasets: [{
                label: 'มูลค่าสินทรัพย์รวม (พันบาท)',
                data: getDepreciationTrendData(),
                borderColor: '#6c5ce7',
                borderWidth: 3,
                backgroundColor: gradient,
                tension: 0.4,
                fill: true,
                pointBackgroundColor: '#fff',
                pointBorderColor: '#6c5ce7',
                pointBorderWidth: 2,
                pointRadius: 4,
                pointHoverRadius: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: {
                    mode: 'index',
                    intersect: false,
                    backgroundColor: 'rgba(0,0,0,0.8)',
                    titleFont: { size: 14 },
                    bodyFont: { size: 14 },
                    padding: 12,
                    cornerRadius: 8
                }
            },
            scales: {
                y: { 
                    beginAtZero: true, 
                    grid: { 
                        color: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)',
                        drawBorder: false
                    },
                    ticks: { color: textColor }
                },
                x: { 
                    grid: { display: false },
                    ticks: { color: textColor }
                }
            },
            interaction: {
                mode: 'nearest',
                axis: 'x',
                intersect: false
            }
        }
    });
}

function updateChartColors() {
    if (!statusChart || !depreciationChart) return;

    const isDark = document.body.getAttribute('data-theme') === 'dark';
    const textColor = isDark ? '#f5f6fa' : '#2d3436';
    const gridColor = isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)';

    Chart.defaults.color = textColor;
    
    statusChart.options.plugins.legend.labels.color = textColor;
    statusChart.update();

    depreciationChart.options.scales.x.ticks.color = textColor;
    depreciationChart.options.scales.y.ticks.color = textColor;
    depreciationChart.options.scales.y.grid.color = gridColor;
    depreciationChart.update();
}
