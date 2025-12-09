/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  AI Math Solver - Professional Admin Panel
 *  Version 1.0 - Cross-Device Sync Enabled
 * ═══════════════════════════════════════════════════════════════════════════
 */

const MathAdmin = {
    currentTab: 'users',
    refreshInterval: null,
    selectedChatUser: null,

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text == null ? '' : String(text);
        return div.innerHTML;
    },

    init() {
        console.log('🛡️ Initializing Math Admin Panel...');
        this.loadDashboard();
        this.loadUsers();
        this.startAutoRefresh();
        this.setupStorageListener();
        console.log('✅ Admin Panel ready');
    },

    setupStorageListener() {
        // Listen for storage changes (cross-device sync)
        window.addEventListener('storage', (e) => {
            if (e.key && e.key.startsWith('math_')) {
                console.log('📡 Storage change detected:', e.key);
                
                if (e.key.includes('adminChats')) {
                    this.handleChatUpdate();
                } else if (e.key.includes('users')) {
                    this.loadUsers();
                } else if (e.key.includes('logs')) {
                    this.loadLogs();
                }
            }
        });
    },

    handleChatUpdate() {
        console.log('💬 Chat updated');
        this.loadDashboard();
        if (this.currentTab === 'chats') {
            this.loadChats();
        }
    },

    loadDashboard() {
        const users = MathStorage.load('users', {});
        const logs = MathStorage.load('logs', []);
        const chats = MathStorage.load('adminChats', {});

        const totalUsers = Object.keys(users).length;
        const totalProblems = logs.filter(log => log.type === 'solve').length;
        const totalMessages = logs.filter(log => log.type === 'message').length;
        
        let pendingChats = 0;
        Object.values(chats).forEach(chat => {
            pendingChats += chat.unread || 0;
        });

        const el = (id, val) => {
            const elem = $(id);
            if (elem) elem.textContent = val;
        };

        el('totalMathUsers', totalUsers);
        el('totalProblems', totalProblems);
        el('totalMathMessages', totalMessages);
        el('pendingMathChats', pendingChats);

        this.loadSystemStats();
    },

    loadSystemStats() {
        const container = $('mathSystemStats');
        if (!container) return;

        const users = MathStorage.load('users', {});
        const logs = MathStorage.load('logs', []);

        const totalUsers = Object.keys(users).length;
        const activeUsers = Object.values(users).filter(u => !u.blocked).length;
        const blockedUsers = Object.values(users).filter(u => u.blocked).length;

        container.innerHTML = `
            <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:15px;">
                <div>
                    <div style="color:var(--gray);font-size:13px;">Jami foydalanuvchilar</div>
                    <div style="font-size:28px;font-weight:700;color:#667eea;margin-top:5px;">${totalUsers}</div>
                </div>
                <div>
                    <div style="color:var(--gray);font-size:13px;">Faol</div>
                    <div style="font-size:28px;font-weight:700;color:#00ff64;margin-top:5px;">${activeUsers}</div>
                </div>
                <div>
                    <div style="color:var(--gray);font-size:13px;">Bloklangan</div>
                    <div style="font-size:28px;font-weight:700;color:#f5576c;margin-top:5px;">${blockedUsers}</div>
                </div>
                <div>
                    <div style="color:var(--gray);font-size:13px;">Jami loglar</div>
                    <div style="font-size:28px;font-weight:700;color:#4facfe;margin-top:5px;">${logs.length}</div>
                </div>
            </div>
        `;
    },

    showTab(tabName, event) {
        this.currentTab = tabName;

        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        if (event && event.target) {
            event.target.classList.add('active');
        }

        ['mathUsersTab', 'mathLogsTab', 'mathChatsTab', 'mathSettingsTab'].forEach(tab => {
            const element = $(tab);
            if (element) element.classList.add('hidden');
        });

        const selectedTab = $(`math${tabName.charAt(0).toUpperCase() + tabName.slice(1)}Tab`);
        if (selectedTab) selectedTab.classList.remove('hidden');

        switch (tabName) {
            case 'users': this.loadUsers(); break;
            case 'logs': this.loadLogs(); break;
            case 'chats': this.loadChats(); break;
            case 'settings': this.loadSystemStats(); break;
        }
    },

    loadUsers() {
        const users = MathStorage.load('users', {});
        const container = $('mathUsersContainer');
        if (!container) return;

        if (Object.keys(users).length === 0) {
            container.innerHTML = '<div style="text-align:center;padding:50px;color:var(--gray);">👥 Foydalanuvchilar yo\'q</div>';
            return;
        }

        let html = '';
        for (const [username, userData] of Object.entries(users)) {
            const statusText = userData.blocked ? '🔴 Bloklangan' : '🟢 Faol';
            const lastLogin = new Date(userData.lastLogin).toLocaleString('uz-UZ');

            html += `
                <div class="user-card">
                    <div style="display:flex;justify-content:space-between;align-items:start;gap:20px;">
                        <div style="flex:1;">
                            <h3 style="margin-bottom:10px;font-size:20px;">👤 ${this.escapeHtml(username)}</h3>
                            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:15px;margin:15px 0;">
                                <div>
                                    <div style="color:var(--gray);font-size:12px;">Status</div>
                                    <div style="font-weight:600;margin-top:3px;">${statusText}</div>
                                </div>
                                <div>
                                    <div style="color:var(--gray);font-size:12px;">Oxirgi kirish</div>
                                    <div style="font-weight:600;margin-top:3px;font-size:13px;">${this.escapeHtml(lastLogin)}</div>
                                </div>
                                <div>
                                    <div style="color:var(--gray);font-size:12px;">Yechilgan</div>
                                    <div style="font-weight:600;margin-top:3px;color:#667eea;">${userData.problemsSolved || 0}</div>
                                </div>
                                <div>
                                    <div style="color:var(--gray);font-size:12px;">Rasmlar</div>
                                    <div style="font-weight:600;margin-top:3px;color:#4facfe;">${userData.imagesProcessed || 0}</div>
                                </div>
                            </div>
                        </div>
                        <div style="display:flex;flex-direction:column;gap:10px;">
                            ${userData.blocked ? 
                                `<button onclick="MathAdmin.unblockUser('${username}')" class="btn-primary" style="padding:8px 16px;font-size:13px;">Chiqarish</button>` :
                                `<button onclick="MathAdmin.blockUser('${username}')" class="btn-danger" style="padding:8px 16px;font-size:13px;">Bloklash</button>`
                            }
                            <button onclick="MathAdmin.deleteUser('${username}')" class="btn-danger" style="padding:8px 16px;font-size:13px;">🗑️ O'chirish</button>
                        </div>
                    </div>
                </div>
            `;
        }

        container.innerHTML = html;
    },

    searchUsers() {
        const searchTerm = $('mathUserSearch').value.toLowerCase();
        if (!searchTerm) {
            this.loadUsers();
            return;
        }

        const users = MathStorage.load('users', {});
        const filtered = Object.entries(users).filter(([username]) => 
            username.toLowerCase().includes(searchTerm)
        );

        if (filtered.length === 0) {
            $('mathUsersContainer').innerHTML = '<div style="text-align:center;padding:50px;color:var(--gray);">🔍 Topilmadi</div>';
        } else {
            this.loadUsers();
        }
    },

    blockUser(username) {
        if (!confirm(`${username} ni bloklaysizmi?`)) return;

        const users = MathStorage.load('users', {});
        if (users[username]) {
            users[username].blocked = true;
            MathStorage.save('users', users);
            MathUtils.log('admin', `User bloklandi: ${username}`, 'admin');
            MathUtils.notify(`${username} bloklandi!`, 'success');
            this.loadUsers();
            this.loadDashboard();
        }
    },

    unblockUser(username) {
        if (!confirm(`${username} ni chiqarasizmi?`)) return;

        const users = MathStorage.load('users', {});
        if (users[username]) {
            users[username].blocked = false;
            MathStorage.save('users', users);
            MathUtils.log('admin', `User chiqarildi: ${username}`, 'admin');
            MathUtils.notify(`${username} chiqarildi!`, 'success');
            this.loadUsers();
            this.loadDashboard();
        }
    },

    deleteUser(username) {
        if (!confirm(`${username} ni o'chirasizmi? Qaytarib bo'lmaydi!`)) return;

        const users = MathStorage.load('users', {});
        if (users[username]) {
            delete users[username];
            MathStorage.save('users', users);
            MathStorage.remove(`stats_${username}`);
            MathStorage.remove(`history_${username}`);
            MathUtils.log('admin', `User o'chirildi: ${username}`, 'admin');
            MathUtils.notify(`${username} o'chirildi!`, 'success');
            this.loadUsers();
            this.loadDashboard();
        }
    },

    loadLogs() {
        const logs = MathStorage.load('logs', []);
        const container = $('mathLogContainer');
        if (!container) return;

        if (logs.length === 0) {
            container.innerHTML = '<div style="text-align:center;padding:50px;color:var(--gray);">📋 Loglar yo\'q</div>';
            return;
        }

        const sortedLogs = logs.slice().reverse();
        let html = '';
        
        sortedLogs.slice(0, 200).forEach(log => {
            const icons = {
                'login': '🔐', 'logout': '🚪', 'solve': '🧮',
                'upload': '📸', 'message': '💬', 'admin': '🛡️', 'error': '❌'
            };
            const icon = icons[log.type] || '📝';

            html += `
                <div class="log-item">
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:20px;">
                        <div style="display:flex;gap:15px;align-items:center;flex:1;">
                            <div style="font-size:28px;">${icon}</div>
                            <div style="flex:1;">
                                <div style="font-weight:600;margin-bottom:5px;">
                                    <span style="color:#667eea;">${this.escapeHtml(log.user)}</span> - ${this.escapeHtml(log.action)}
                                </div>
                                <div style="color:var(--gray);font-size:13px;">${this.escapeHtml(log.time)}</div>
                            </div>
                        </div>
                        <div style="padding:5px 12px;background:rgba(102,126,234,0.1);border-radius:6px;font-size:12px;color:#667eea;">
                            ${this.escapeHtml(log.type)}
                        </div>
                    </div>
                </div>
            `;
        });

        container.innerHTML = html;
    },

    filterLogs() {
        this.loadLogs();
    },

    clearLogs() {
        if (!confirm('Barcha loglarni o\'chirasizmi?')) return;
        MathStorage.save('logs', []);
        MathUtils.notify('Loglar tozalandi!', 'success');
        this.loadLogs();
        this.loadDashboard();
    },

    loadChats() {
        const chats = MathStorage.load('adminChats', {});
        const usersList = $('mathChatUsersList');
        const messagesArea = $('mathChatMessagesArea');

        if (!usersList || !messagesArea) return;

        if (Object.keys(chats).length === 0) {
            usersList.innerHTML = '<div style="text-align:center;padding:30px;color:var(--gray);">💬 Chat yo\'q</div>';
            return;
        }

        let html = '';
        for (const [username, chatData] of Object.entries(chats)) {
            const unread = chatData.unread || 0;
            const lastMsg = chatData.messages[chatData.messages.length - 1];
            const isActive = this.selectedChatUser === username;

            html += `
                <div class="chat-user-item ${isActive ? 'active' : ''}" onclick="MathAdmin.selectChat('${username}')">
                    <div style="display:flex;justify-content:space-between;align-items:start;margin-bottom:5px;">
                        <strong>${this.escapeHtml(username)}</strong>
                        ${unread > 0 ? `<span class="badge">${unread}</span>` : ''}
                    </div>
                    <div style="font-size:13px;color:var(--gray);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">
                        ${lastMsg ? this.escapeHtml(String(lastMsg.text || '').substring(0, 30) + '...') : 'Xabar yo\'q'}
                    </div>
                </div>
            `;
        }

        usersList.innerHTML = html;

        if (this.selectedChatUser) {
            this.loadChatMessages(this.selectedChatUser);
        }
    },

    selectChat(username) {
        this.selectedChatUser = username;
        this.loadChats();
        
        const chats = MathStorage.load('adminChats', {});
        if (chats[username]) {
            chats[username].unread = 0;
            MathStorage.save('adminChats', chats);
            this.loadDashboard();
        }
    },

    loadChatMessages(username) {
        const messagesArea = $('mathChatMessagesArea');
        if (!messagesArea) return;

        const chats = MathStorage.load('adminChats', {});
        const chatData = chats[username];

        if (!chatData || chatData.messages.length === 0) {
            messagesArea.innerHTML = '<div class="empty-chat"><p>Xabarlar yo\'q</p></div>';
            return;
        }

        let html = '<div class="chat-messages">';
        chatData.messages.forEach(msg => {
            html += `
                <div class="chat-message ${this.escapeHtml(msg.from)}">
                    <div>${this.escapeHtml(msg.text)}</div>
                    <div style="font-size:11px;opacity:0.7;margin-top:5px;">${this.escapeHtml(msg.time)}</div>
                </div>
            `;
        });
        html += '</div>';

        html += `
            <div class="admin-chat-input">
                <input type="text" id="mathAdminMessageInput" placeholder="Javob yozing...">
                <button onclick="MathAdmin.sendAdminMessage()" class="btn-send">
                    <svg viewBox="0 0 24 24" width="20" height="20">
                        <path fill="currentColor" d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/>
                    </svg>
                </button>
            </div>
        `;

        messagesArea.innerHTML = html;

        const chatMessages = messagesArea.querySelector('.chat-messages');
        if (chatMessages) {
            chatMessages.scrollTop = chatMessages.scrollHeight;
        }

        const input = $('mathAdminMessageInput');
        if (input) {
            input.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') this.sendAdminMessage();
            });
        }
    },

    sendAdminMessage() {
        const input = $('mathAdminMessageInput');
        if (!input || !this.selectedChatUser) return;

        const message = input.value.trim();
        if (!message) return;

        const chats = MathStorage.load('adminChats', {});
        const time = new Date().toLocaleString('uz-UZ', {
            hour: '2-digit', minute: '2-digit',
            day: '2-digit', month: '2-digit'
        });

        chats[this.selectedChatUser].messages.push({
            from: 'admin',
            text: message,
            time: time,
            timestamp: new Date().toISOString(),
            read: false
        });

        MathStorage.save('adminChats', chats);

        input.value = '';
        this.loadChatMessages(this.selectedChatUser);
        this.loadChats();

        MathUtils.log('admin', `${this.selectedChatUser} ga javob: ${message.substring(0, 30)}...`, 'admin');
        MathUtils.notify('Xabar yuborildi!', 'success');
    },

    exportData() {
        const data = {
            users: MathStorage.load('users', {}),
            logs: MathStorage.load('logs', []),
            chats: MathStorage.load('adminChats', {}),
            exported: new Date().toISOString(),
            version: '1.0'
        };

        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `math-solver-backup-${Date.now()}.json`;
        a.click();
        URL.revokeObjectURL(url);

        MathUtils.log('admin', 'Ma\'lumotlar eksport qilindi', 'admin');
        MathUtils.notify('Ma\'lumotlar yuklab olindi!', 'success');
    },

    clearAllData() {
        const confirmation = prompt('DIQQAT! Barcha ma\'lumotlar o\'chadi. "DELETE" deb yozing:');
        
        if (confirmation === 'DELETE') {
            MathStorage.clearAll();
            MathUtils.notify('Barcha ma\'lumotlar o\'chirildi!', 'success');
            setTimeout(() => location.reload(), 1500);
        } else {
            MathUtils.notify('Bekor qilindi', 'error');
        }
    },

    refreshAll() {
        this.loadDashboard();
        
        switch (this.currentTab) {
            case 'users': this.loadUsers(); break;
            case 'logs': this.loadLogs(); break;
            case 'chats': this.loadChats(); break;
            case 'settings': this.loadSystemStats(); break;
        }

        MathUtils.notify('Yangilandi!', 'success');
    },

    startAutoRefresh() {
        this.refreshInterval = setInterval(() => {
            this.loadDashboard();
            if (this.currentTab === 'chats') {
                this.loadChats();
            }
        }, 30000);
    }
};

console.log('✅ MathAdmin.js loaded - Admin Panel ready');