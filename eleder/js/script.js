document.addEventListener('DOMContentLoaded', () => {
    highlightActiveNav();
    initializeSOSPulse();
    applyGlobalRoleLogic();
});

// Append socket.io dynamically
const socketScript = document.createElement('script');
socketScript.src = "http://localhost:5001/socket.io/socket.io.js";
socketScript.onload = () => {
    window.socket = io("http://localhost:5001");
    initializeSockets();
};
document.head.appendChild(socketScript);

function initializeSockets() {
    const role = localStorage.getItem('userRole') || 'elder';
    
    if (role === 'family') {
        window.socket.emit('join-room', 'family-room');
        
        window.socket.on('sos-alert', (data) => {
            alert(`🚨 EMERGENCY SOS TRIGGERED BY SARAH!\nLocation: ${data.location.lat}, ${data.location.lng}`);
            
            const sosCard = document.querySelector('.sos-status-card');
            if(sosCard) {
                const now = new Date();
                const timeString = now.toLocaleDateString() + ' - ' + now.toLocaleTimeString();
                
                sosCard.style.backgroundColor = '#fca5a5';
                sosCard.innerHTML = `<div style="display: flex; align-items: center; gap: 15px;">
                    <i class="fas fa-exclamation-triangle" style="color: #991b1b; font-size: 2rem; animation: pulse 1s infinite;"></i>
                    <div>
                        <strong style="display: block; color: #991b1b; font-size: 1.2rem;">EMERGENCY DETECTED</strong>
                        <p style="font-size: 0.9rem; color: #7f1d1d;">Triggered at: ${timeString}</p>
                        <p style="font-size: 0.9rem; color: #7f1d1d;">Location: ${data.location.lat}, ${data.location.lng}<br><a href="https://maps.google.com/?q=${data.location.lat},${data.location.lng}" target="_blank" style="color: blue; text-decoration: underline;">View on Maps</a></p>
                    </div>
                </div>`;
            }
        });
    }
}

function applyGlobalRoleLogic() {
    const role = localStorage.getItem('userRole') || 'elder';
    
    if (role === 'family') {
        // Hide elder features like Home, Add, SOS
        document.querySelectorAll('.elder-feature, a[href="dashboard.html"], a[href="add-medicine.html"], a[href="sos.html"]').forEach(el => {
            el.style.display = 'none';
        });
        document.querySelectorAll('.family-feature').forEach(el => {
            el.style.display = ''; // Clear inline block to allow default CSS display
        });
        
        // Update dashboard text if present
        const h1 = document.querySelector('h1');
        if (h1 && h1.textContent.includes('Good Morning')) {
            h1.textContent = "Guardian Portal";
            const p = document.querySelector('.mb-2 p');
            if (p) p.textContent = "Monitoring Sarah's health status.";
        }
    } else {
        // Hide family features for elder
        document.querySelectorAll('.family-feature, a[href="family-dashboard.html"], a[href="family-schedule.html"]').forEach(el => {
            el.style.display = 'none';
        });
    }
}

// Navigation Highlighting
function highlightActiveNav() {
    const currentPath = window.location.pathname.split('/').pop();
    const navItems = document.querySelectorAll('.nav-item');
    
    navItems.forEach(item => {
        const href = item.getAttribute('href');
        if (href === currentPath || (currentPath === '' && href === 'index.html')) {
            item.classList.add('active');
        } else {
            item.classList.remove('active');
        }
    });
}

// SOS Functionality
function triggerSOS() {
    function sendAlert(location) {
        if (window.socket) {
            window.socket.emit('trigger-sos', { userId: 'sarah-miller', location });
        }
        alert("🚨 EMERGENCY ALERT SENT!\n\nFamily members have been notified of your location.");
        if (navigator.vibrate) navigator.vibrate([200, 100, 200, 100, 200]);
    }

    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            (pos) => sendAlert({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
            (err) => sendAlert({ lat: 'Unknown', lng: 'Unknown' })
        );
    } else {
        sendAlert({ lat: 'Unknown', lng: 'Unknown' });
    }
}

function initializeSOSPulse() {
    const sosBtn = document.querySelector('.btn-sos');
    if (sosBtn) {
        sosBtn.addEventListener('click', triggerSOS);
    }
}

// Data Management
const API_URL = 'http://localhost:5001/api/medicines';

async function getMedicines() {
    try {
        const response = await fetch(API_URL);
        return await response.json();
    } catch (err) {
        console.error("Error fetching medicines:", err);
        return [];
    }
}

async function saveMedicine(medicine) {
    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(medicine)
        });
        return response.ok;
    } catch (err) {
        console.error("Error saving medicine:", err);
        return false;
    }
}

async function updateMedicineStatus(id, status) {
    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status })
        });
        return response.ok;
    } catch (err) {
        console.error("Error updating status:", err);
        return false;
    }
}

// Navigation Helper
function navigateTo(url) {
    window.location.href = url;
}

// Auth mock
function mockLogin(e, role) {
    e.preventDefault();
    localStorage.setItem('userRole', role);
    if (role === 'family') {
        navigateTo('reports.html');
    } else {
        navigateTo('dashboard.html');
    }
}

function mockRegister(e) {
    e.preventDefault();
    const activeRole = document.querySelector('.role-option.active');
    const role = activeRole && activeRole.id.includes('family') ? 'family' : 'elder';
    localStorage.setItem('userRole', role);
    if (role === 'family') {
        navigateTo('reports.html');
    } else {
        navigateTo('dashboard.html');
    }
}
