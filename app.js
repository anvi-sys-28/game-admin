// Whisper World Admin Hub - Frontend Controller
const DEFAULT_BACKEND_URL = "https://game-production-a62372b9.up.railway.app";
let BACKEND_URL = localStorage.getItem("WW_ADMIN_BACKEND_URL") || DEFAULT_BACKEND_URL;

function getBackendUrl() {
    return BACKEND_URL.trim().replace(/\/+$/, "");
}

// ----------------- HEALTH & STATS -----------------

async function checkBackendHealth() {
    const url = getBackendUrl();
    const pill = document.getElementById("connectionBadge");
    const domainBadge = document.getElementById("domainBadge");
    if (domainBadge) domainBadge.innerText = url;

    try {
        const res = await fetch(`${url}/api/v1/health`);
        if (res.ok) {
            const data = await res.json();
            pill.className = "pill online";
            pill.innerText = "● RAILWAY ONLINE";
        } else {
            pill.className = "pill offline";
            pill.innerText = "⚠️ ERROR " + res.status;
        }
    } catch (err) {
        pill.className = "pill offline";
        pill.innerText = "✕ BACKEND OFFLINE";
    }
}

async function fetchAccounts() {
    const url = getBackendUrl();
    try {
        const res = await fetch(`${url}/api/v1/admin/accounts`);
        if (!res.ok) throw new Error("Status " + res.status);
        const data = await res.json();

        // Update stats
        document.getElementById('statAccounts').innerText = data.total_accounts || 0;
        document.getElementById('statOnline').innerText = data.online_count || 0;
        document.getElementById('statMessages').innerText = data.pending_messages_count || 0;
        document.getElementById('tableCount').innerText = data.accounts ? data.accounts.length : 0;

        renderAccountsTable(data.accounts || []);
        updateBroadcastDropdown(data.accounts || []);
    } catch (err) {
        console.warn("Could not fetch accounts:", err);
    }
}

function renderAccountsTable(accounts) {
    const tbody = document.getElementById('accountsTableBody');
    if (!tbody) return;

    if (accounts.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; padding: 24px; color: var(--text-dim);">No players registered yet. Create one above!</td></tr>`;
        return;
    }

    tbody.innerHTML = accounts.map(acc => {
        const isOnline = acc.is_online;
        const statusDot = isOnline 
            ? `<span class="status-dot dot-green" title="Active in World"></span><span style="color:var(--accent-green); font-size:12px;">Active</span>`
            : `<span class="status-dot dot-gray" title="Offline"></span><span style="color:var(--text-dim); font-size:12px;">Offline</span>`;

        return `
            <tr>
                <td>${statusDot}</td>
                <td><span class="player-id-pill">${escapeHtml(acc.id)}</span></td>
                <td><strong style="color: var(--text-main);">${escapeHtml(acc.display_name)}</strong></td>
                <td><span class="pwd-badge">${escapeHtml(acc.password)}</span></td>
                <td>
                    <span style="font-family:'JetBrains Mono'; color:${acc.pending_messages > 0 ? 'var(--accent-gold)' : 'var(--text-dim)'}; font-weight:bold;">
                        ${acc.pending_messages > 0 ? `✉ ${acc.pending_messages} envelope(s)` : '0'}
                    </span>
                </td>
                <td style="text-align: right;">
                    <div style="display:flex; gap:6px; justify-content:flex-end;">
                        <button class="btn btn-secondary" style="padding: 5px 10px; font-size: 11px;" 
                                onclick="copySingleAccount('${acc.id}', '${acc.password}', '${escapeHtml(acc.display_name)}')">
                            📋 Copy
                        </button>
                        <button class="btn btn-danger" onclick="deleteAccount('${acc.id}')">
                            🗑️ Delete
                        </button>
                    </div>
                </td>
            </tr>
        `;
    }).join('');
}

function updateBroadcastDropdown(accounts) {
    const select = document.getElementById('notifyTargetSelect');
    if (!select) return;
    const currentVal = select.value;
    
    let html = `<option value="ALL">📢 All Connected Players</option>`;
    accounts.forEach(acc => {
        html += `<option value="${escapeHtml(acc.id)}">${escapeHtml(acc.display_name)} (${escapeHtml(acc.id)})</option>`;
    });
    select.innerHTML = html;
    select.value = currentVal || "ALL";
}

// ----------------- ACCOUNT ACTIONS -----------------

async function handleCreateAccount(e) {
    e.preventDefault();
    const pid = document.getElementById('playerIdInput').value.trim();
    const pwd = document.getElementById('passwordInput').value.trim();
    const dname = document.getElementById('displayNameInput').value.trim();
    const autoFriend = document.getElementById('autoFriendCheckbox').checked;

    if (!pid || !pwd) {
        showToast("Player ID and Password are required.", "⚠️");
        return;
    }

    const btn = document.getElementById('btnSubmit');
    btn.disabled = true;
    btn.innerText = "Creating Account...";

    try {
        const url = getBackendUrl();
        const res = await fetch(`${url}/api/v1/admin/accounts`, {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({
                player_id: pid,
                password: pwd,
                display_name: dname,
                auto_friend: autoFriend
            })
        });
        const data = await res.json();
        if (res.ok) {
            showToast(`Player '${pid}' created successfully!`, "✓");
            document.getElementById('cardPid').innerText = pid;
            document.getElementById('cardPwd').innerText = pwd;
            document.getElementById('cardName').innerText = dname || `Player ${pid}`;
            document.getElementById('createdCard').style.display = 'block';

            document.getElementById('playerIdInput').value = '';
            document.getElementById('passwordInput').value = '';
            document.getElementById('displayNameInput').value = '';
            fetchAccounts();
        } else {
            showToast(data.error || "Failed to create account", "⚠️");
        }
    } catch (err) {
        showToast("Network error contacting server.", "⚠️");
    } finally {
        btn.disabled = false;
        btn.innerHTML = '<span>+</span> Create Player Account';
    }
}

async function deleteAccount(pid) {
    if (!confirm(`Are you sure you want to permanently delete player account '${pid}'?\nThis will remove their house, messages, and friend relationships.`)) {
        return;
    }

    try {
        const url = getBackendUrl();
        const res = await fetch(`${url}/api/v1/admin/accounts/${pid}`, {
            method: 'DELETE'
        });
        if (res.ok) {
            showToast(`Player '${pid}' deleted.`, "🗑️");
            fetchAccounts();
        } else {
            showToast("Failed to delete account.", "⚠️");
        }
    } catch (err) {
        showToast("Network error during delete.", "⚠️");
    }
}

async function sendBroadcastNotification() {
    const target = document.getElementById('notifyTargetSelect').value;
    const text = document.getElementById('notifyTextInput').value.trim();
    if (!text) {
        showToast("Please enter a message to broadcast.", "⚠️");
        return;
    }

    try {
        const url = getBackendUrl();
        const res = await fetch(`${url}/api/v1/admin/notify`, {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({ player_id: target, text: text })
        });
        const data = await res.json();
        if (res.ok) {
            showToast(`Delivered to ${data.delivered_count} online player(s)!`, "✓");
            document.getElementById('notifyTextInput').value = '';
        }
    } catch (err) {
        showToast("Failed to send broadcast.", "⚠️");
    }
}

// ----------------- OVER-THE-AIR (OTA) MANAGER -----------------

async function fetchOtaStatus() {
    const url = getBackendUrl();
    try {
        const res = await fetch(`${url}/api/v1/admin/ota/status`);
        if (!res.ok) return;
        const data = await res.json();
        if (data.patches && data.patches.length > 0) {
            const active = data.patches.find(p => p.is_active == 1) || data.patches[0];
            document.getElementById('otaStatusBadge').innerText = `v${active.version} ACTIVE`;
            document.getElementById('otaVersionDisplay').innerText = `v${active.version}`;
            document.getElementById('statOtaVersion').innerText = `v${active.version}`;
            const sizeKb = Math.round(active.pck_size / 1024);
            document.getElementById('otaFileDisplay').innerText = `${active.pck_filename} (${sizeKb} KB)`;
            document.getElementById('otaChangelogDisplay').innerText = active.changelog || 'N/A';
            document.getElementById('otaDownloadLink').href = `${url}/api/v1/ota/download/${active.pck_filename}`;
            document.getElementById('otaFileInput').value = active.pck_filename;
        }
    } catch (err) {
        console.warn("Failed to fetch OTA status:", err);
    }
}

async function handlePublishOta(e) {
    e.preventDefault();
    const version = document.getElementById('otaVersionInput').value.trim();
    const pck_filename = document.getElementById('otaFileInput').value.trim();
    const changelog = document.getElementById('otaChangelogInput').value.trim();

    try {
        const url = getBackendUrl();
        const res = await fetch(`${url}/api/v1/admin/ota/publish`, {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({
                version: version,
                pck_filename: pck_filename,
                changelog: changelog,
                mandatory: false
            })
        });
        const data = await res.json();
        if (res.ok) {
            showToast(`OTA Patch v${version} published! All game clients will auto-update.`, "🚀");
            fetchOtaStatus();
        } else {
            showToast(data.error || "Failed to publish patch", "⚠️");
        }
    } catch (err) {
        showToast("Network error publishing patch", "⚠️");
    }
}

async function testOtaCheck() {
    const url = getBackendUrl();
    try {
        const res = await fetch(`${url}/api/v1/ota/check?version=1.0.0`);
        const data = await res.json();
        alert("Live API Response from /api/v1/ota/check?version=1.0.0:\n\n" + JSON.stringify(data, null, 2));
    } catch (err) {
        alert("Failed to test OTA check endpoint: " + err);
    }
}

// ----------------- HELPERS & UTILITIES -----------------

function randomizeCredentials() {
    const codenames = ["Shadow", "Ghost", "Cipher", "Phoenix", "Viper", "Echo", "Falcon", "Raven", "Nexus", "Aegis", "Orion", "Titan"];
    const randCode = codenames[Math.floor(Math.random() * codenames.length)];
    const randId = Math.floor(10000 + Math.random() * 90000).toString();
    const randPass = Math.floor(10000 + Math.random() * 90000).toString();

    document.getElementById('playerIdInput').value = randId;
    document.getElementById('passwordInput').value = randPass;
    document.getElementById('displayNameInput').value = `Agent ${randCode}`;
}

function copyCreatedCredentials() {
    const pid = document.getElementById('cardPid').innerText;
    const pwd = document.getElementById('cardPwd').innerText;
    const name = document.getElementById('cardName').innerText;
    const text = `🎮 Welcome to Whisper World!\nHere are your login details to enter the world:\n\n👤 Player ID: ${pid}\n🔑 Password: ${pwd}\n🏷️ Agent Name: ${name}\n\nLaunch the game on Android or PC and enter these credentials to play and start sending secret encrypted messages!`;
    navigator.clipboard.writeText(text);
    showToast("Credentials copied! Paste in WhatsApp / SMS.", "📋");
}

function copySingleAccount(pid, pwd, name) {
    const text = `🎮 Whisper World Login Details:\nPlayer ID: ${pid}\nPassword: ${pwd}\nName: ${name}`;
    navigator.clipboard.writeText(text);
    showToast(`Copied credentials for ${pid}!`, "📋");
}

function showToast(msg, icon = "✓") {
    const toast = document.getElementById('toast');
    document.getElementById('toastMsg').innerText = msg;
    document.getElementById('toastIcon').innerText = icon;
    toast.style.display = 'flex';
    setTimeout(() => { toast.style.display = 'none'; }, 3500);
}

function escapeHtml(str) {
    return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

// ----------------- BACKEND URL MODAL -----------------

function openBackendConfigModal() {
    document.getElementById('backendUrlInput').value = BACKEND_URL;
    document.getElementById('backendModal').style.display = 'flex';
}

function closeBackendConfigModal() {
    document.getElementById('backendModal').style.display = 'none';
}

function saveBackendUrl() {
    const newUrl = document.getElementById('backendUrlInput').value.trim();
    if (!newUrl) return;
    BACKEND_URL = newUrl;
    localStorage.setItem("WW_ADMIN_BACKEND_URL", newUrl);
    closeBackendConfigModal();
    showToast("Backend URL updated!", "✓");
    checkBackendHealth();
    fetchAccounts();
    fetchOtaStatus();
}

function resetBackendUrl() {
    BACKEND_URL = DEFAULT_BACKEND_URL;
    localStorage.removeItem("WW_ADMIN_BACKEND_URL");
    document.getElementById('backendUrlInput').value = DEFAULT_BACKEND_URL;
    closeBackendConfigModal();
    showToast("Reset to default Railway backend!", "✓");
    checkBackendHealth();
    fetchAccounts();
    fetchOtaStatus();
}

// ----------------- INIT -----------------

window.addEventListener("DOMContentLoaded", () => {
    checkBackendHealth();
    fetchAccounts();
    fetchOtaStatus();
    setInterval(() => {
        checkBackendHealth();
        fetchAccounts();
        fetchOtaStatus();
    }, 6000);
});
