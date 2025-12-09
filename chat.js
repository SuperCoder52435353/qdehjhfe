/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  AI Math Solver - Professional Cross-Device Chat System
 *  Version 1.0 - Real-time Sync & Notifications
 * ═══════════════════════════════════════════════════════════════════════════
 */

const MathChatWithAdmin = {
    isOpen: false,
    checkInterval: null,
    syncInterval: null,
    lastSync: 0,
    syncDelay: 2000, // 2 seconds for aggressive sync

    init() {
        console.log('💬 Initializing Math Chat System...');
        
        try {
            this.startCheckingMessages();
            this.setupCrossDeviceSync();
            this.setupEventListeners();
            console.log('✅ Math Chat ready');
        } catch (error) {
            console.error('❌ Math Chat init error:', error);
        }
    },

    setupEventListeners() {
        const closeBtn = $('closeMathUserChatBtn');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => this.closeChat());
        }

        const sendBtn = $('mathUserChatSendBtn');
        if (sendBtn) {
            sendBtn.addEventListener('click', () => this.sendMessage());
        }

        const input = $('mathUserChatInput');
        if (input) {
            input.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') this.sendMessage();
            });
        }

        const modal = $('mathUserChatModal');
        if (modal) {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) this.closeChat();
            });
        }
    },

    setupCrossDeviceSync() {
        console.log('📡 Setting up cross-device chat sync...');
        
        try {
            // Aggressive polling for mobile
            this.syncInterval = setInterval(() => {
                this.syncMessages();
            }, this.syncDelay);

            // Storage event listener for desktop
            window.addEventListener('storage', (e) => {
                if (e.key === 'math_adminChats') {
                    console.log('💬 Chat storage changed');
                    this.handleExternalUpdate();
                }
            });

            // Visibility change handler
            document.addEventListener('visibilitychange', () => {
                if (!document.hidden) {
                    console.log('👁️ Tab visible - syncing chat');
                    this.syncMessages();
                }
            });

            // Focus handler
            window.addEventListener('focus', () => {
                console.log('🎯 Window focused - syncing chat');
                this.syncMessages();
            });

            // Online/offline handlers
            window.addEventListener('online', () => {
                console.log('🌐 Connection restored');
                MathUtils.notify('✅ Ulanish tiklandi', 'success');
                this.syncMessages();
            });

            window.addEventListener('offline', () => {
                console.log('📴 Connection lost');
                MathUtils.notify('⚠️ Internet yo\'q', 'warning');
            });

            console.log('✅ Cross-device sync configured');
            
        } catch (error) {
            console.error('❌ Sync setup error:', error);
        }
    },

    syncMessages() {
        try {
            const now = Date.now();
            
            // Throttle sync
            if (now - this.lastSync < 1000) return;
            this.lastSync = now;

            // Update unread count
            this.checkUnreadMessages();
            
            // Reload messages if chat is open
            if (this.isOpen && MathAuth.currentUser) {
                this.loadMessages();
            }
            
        } catch (error) {
            console.error('❌ Sync error:', error);
        }
    },

    handleExternalUpdate() {
        try {
            console.log('🔄 Handling external chat update');
            
            this.checkUnreadMessages();
            
            if (this.isOpen) {
                this.loadMessages();
                MathUtils.notify('📨 Yangi xabar!', 'success');
            }
            
        } catch (error) {
            console.error('❌ External update error:', error);
        }
    },

    openChat() {
        try {
            const modal = $('mathUserChatModal');
            if (!modal) {
                console.warn('⚠️ Chat modal not found');
                return;
            }

            modal.classList.remove('hidden');
            modal.style.animation = 'fadeIn 0.3s ease';
            
            this.isOpen = true;
            this.loadMessages();
            this.markAsRead();
            
            // Focus input
            setTimeout(() => {
                const input = $('mathUserChatInput');
                if (input) input.focus();
            }, 300);
            
            console.log('💬 Chat opened');
            
        } catch (error) {
            console.error('❌ Open chat error:', error);
        }
    },

    closeChat() {
        try {
            const modal = $('mathUserChatModal');
            if (!modal) return;

            modal.style.animation = 'fadeOut 0.3s ease';
            
            setTimeout(() => {
                modal.classList.add('hidden');
                this.isOpen = false;
            }, 300);
            
            console.log('💬 Chat closed');
            
        } catch (error) {
            console.error('❌ Close chat error:', error);
        }
    },

    loadMessages() {
        try {
            const container = $('mathUserChatMessages');
            if (!container) {
                console.warn('⚠️ Chat messages container not found');
                return;
            }

            if (!MathAuth.currentUser) {
                console.warn('⚠️ No current user');
                return;
            }

            const chats = MathStorage.load('adminChats', {});
            const userChat = chats[MathAuth.currentUser] || { messages: [], unread: 0 };

            container.innerHTML = '';

            // Empty state
            if (userChat.messages.length === 0) {
                container.innerHTML = `
                    <div style="text-align:center;padding:50px 20px;color:var(--gray);">
                        <svg viewBox="0 0 24 24" width="80" height="80" style="opacity:0.3;margin-bottom:20px;">
                            <path fill="currentColor" d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z"/>
                        </svg>
                        <h3 style="margin-bottom:15px;">💬 Suhbat Bo'sh</h3>
                        <p>Admin bilan suhbatni boshlang!</p>
                        <p style="margin-top:10px;font-size:14px;color:var(--gray);">Muammo yoki savolingizni yozing</p>
                    </div>
                `;
                return;
            }

            // Display messages
            userChat.messages.forEach((msg, index) => {
                const messageDiv = document.createElement('div');
                messageDiv.className = `chat-message ${msg.from}`;
                messageDiv.style.animation = `slideIn 0.3s ease ${index * 0.05}s both`;
                
                const escapedText = this.escapeHtml(msg.text);
                const escapedTime = this.escapeHtml(msg.time);
                
                messageDiv.innerHTML = `
                    <div style="word-wrap:break-word;">${escapedText}</div>
                    <div style="font-size:11px;opacity:0.7;margin-top:5px;display:flex;justify-content:space-between;align-items:center;">
                        <span>${escapedTime}</span>
                        ${msg.from === 'user' && msg.read ? '<span>✓✓</span>' : ''}
                    </div>
                `;
                
                container.appendChild(messageDiv);
            });

            // Scroll to bottom
            setTimeout(() => {
                container.scrollTop = container.scrollHeight;
            }, 100);
            
        } catch (error) {
            console.error('❌ Load messages error:', error);
        }
    },

    sendMessage() {
        try {
            const input = $('mathUserChatInput');
            if (!input) return;

            const message = input.value.trim();
            if (!message) {
                MathUtils.notify('⚠️ Xabar yozing!', 'warning');
                return;
            }

            if (!MathAuth.currentUser) {
                MathUtils.notify('❌ User not logged in!', 'error');
                return;
            }

            const chats = MathStorage.load('adminChats', {});
            
            // Initialize chat if doesn't exist
            if (!chats[MathAuth.currentUser]) {
                chats[MathAuth.currentUser] = {
                    messages: [],
                    unread: 0,
                    lastUpdate: new Date().toISOString()
                };
            }

            const time = new Date().toLocaleString('uz-UZ', {
                hour: '2-digit',
                minute: '2-digit',
                day: '2-digit',
                month: '2-digit'
            });

            // Add message
            chats[MathAuth.currentUser].messages.push({
                from: 'user',
                text: message,
                time: time,
                timestamp: new Date().toISOString(),
                read: false
            });

            chats[MathAuth.currentUser].lastUpdate = new Date().toISOString();
            chats[MathAuth.currentUser].unread++;

            // Save
            MathStorage.save('adminChats', chats);

            // Clear input
            input.value = '';

            // Reload messages
            this.loadMessages();

            // Log
            MathUtils.log(MathAuth.currentUser, `Admin ga xabar: ${message.substring(0, 30)}...`, 'message');
            
            // Show notification
            this.showChatNotification('✓ Yuborildi!');
            
            console.log('📨 Message sent to admin');
            
        } catch (error) {
            console.error('❌ Send message error:', error);
            MathUtils.notify('❌ Xabar yuborishda xatolik!', 'error');
        }
    },

    showChatNotification(text) {
        try {
            const notification = document.createElement('div');
            notification.style.cssText = `
                position:fixed;bottom:20px;right:20px;
                background:linear-gradient(135deg,#4facfe,#00f2fe);
                color:white;padding:12px 24px;border-radius:10px;
                box-shadow:0 10px 30px rgba(79,172,254,0.4);
                z-index:10001;animation:slideInRight 0.3s ease;
                font-weight:600;
            `;
            notification.textContent = text;
            document.body.appendChild(notification);

            setTimeout(() => {
                notification.style.animation = 'slideOutRight 0.3s ease';
                setTimeout(() => notification.remove(), 300);
            }, 2000);
        } catch (error) {
            console.error('❌ Notification error:', error);
        }
    },

    checkUnreadMessages() {
        try {
            if (!MathAuth.currentUser) return;

            const chats = MathStorage.load('adminChats', {});
            const userChat = chats[MathAuth.currentUser];

            if (!userChat) return;

            // Count unread from admin
            const unreadFromAdmin = userChat.messages.filter(
                msg => msg.from === 'admin' && !msg.read
            ).length;

            const badge = $('mathUnreadCount');
            if (badge) {
                if (unreadFromAdmin > 0) {
                    badge.textContent = unreadFromAdmin;
                    badge.classList.remove('hidden');
                    badge.style.animation = 'pulse 1s infinite';
                } else {
                    badge.classList.add('hidden');
                }
            }
            
        } catch (error) {
            console.error('❌ Check unread error:', error);
        }
    },

    markAsRead() {
        try {
            if (!MathAuth.currentUser) return;

            const chats = MathStorage.load('adminChats', {});
            if (!chats[MathAuth.currentUser]) return;

            // Mark all admin messages as read
            let hasUnread = false;
            chats[MathAuth.currentUser].messages.forEach(msg => {
                if (msg.from === 'admin' && !msg.read) {
                    msg.read = true;
                    hasUnread = true;
                }
            });

            if (hasUnread) {
                MathStorage.save('adminChats', chats);
            }

            // Hide badge
            const badge = $('mathUnreadCount');
            if (badge) {
                badge.classList.add('hidden');
            }
            
            console.log('✅ Messages marked as read');
            
        } catch (error) {
            console.error('❌ Mark as read error:', error);
        }
    },

    startCheckingMessages() {
        try {
            // Check every 5 seconds
            this.checkInterval = setInterval(() => {
                this.checkUnreadMessages();
                
                // Reload if chat is open
                if (this.isOpen) {
                    this.loadMessages();
                }
            }, 5000);
            
            console.log('✅ Message checking started');
            
        } catch (error) {
            console.error('❌ Start checking error:', error);
        }
    },

    stopChecking() {
        try {
            if (this.checkInterval) {
                clearInterval(this.checkInterval);
                this.checkInterval = null;
            }
            if (this.syncInterval) {
                clearInterval(this.syncInterval);
                this.syncInterval = null;
            }
            
            console.log('🛑 Message checking stopped');
            
        } catch (error) {
            console.error('❌ Stop checking error:', error);
        }
    },

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text == null ? '' : String(text);
        return div.innerHTML;
    }
};

// Auto-initialize
window.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        if (MathAuth.currentUser && !MathAuth.isAdmin) {
            MathChatWithAdmin.init();
        }
    }, 1500);
});

// Cleanup
window.addEventListener('beforeunload', () => {
    if (typeof MathChatWithAdmin !== 'undefined') {
        MathChatWithAdmin.stopChecking();
    }
});

console.log('✅ MathChat.js loaded - Cross-Device Chat ready');
console.log('🎉 ═══════════════════════════════════════════════════');
console.log('🎉 AI MATH SOLVER - COMPLETE & READY!');
console.log('🎉 ═══════════════════════════════════════════════════');
console.log('');
console.log('📦 Loaded Modules:');
console.log('   ✅ mathauth.js - Authentication');
console.log('   ✅ mathsolver.js (5 qism) - Core Engine');
console.log('   ✅ mathadmin.js - Admin Panel');
console.log('   ✅ mathchat.js - Cross-Device Chat');
console.log('');
console.log('🎯 Features:');
console.log('   📸 Image upload (gallery + camera)');
console.log('   🔍 OCR with Tesseract.js');
console.log('   🧮 Math solving (arithmetic, algebra, geometry)');
console.log('   💬 Cross-device admin chat');
console.log('   📊 Statistics & history');
console.log('   🛡️ Admin panel with user management');
console.log('');
console.log('🚀 Ready to solve ANY math problem!');