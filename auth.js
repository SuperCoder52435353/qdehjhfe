/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  AI Math Solver - Professional Authentication System
 *  Version 1.0 - Secure & Feature-Rich
 * ═══════════════════════════════════════════════════════════════════════════
 */

const MATH_CONFIG = {
    ADMIN_USER: 'agent',
    ADMIN_PASS: 'PASSWORDABDURAXMON',
    MAX_LOGIN_ATTEMPTS: 5,
    LOCKOUT_TIME: 300000 // 5 minutes
};

// Global utilities
window.$ = (id) => document.getElementById(id);

const MathStorage = {
    save(key, value) {
        try {
            localStorage.setItem('math_' + key, JSON.stringify({
                value: value,
                timestamp: Date.now()
            }));
            return true;
        } catch (error) {
            console.error('Storage save error:', error);
            return false;
        }
    },

    load(key, defaultValue = null) {
        try {
            const data = localStorage.getItem('math_' + key);
            if (!data) return defaultValue;
            const parsed = JSON.parse(data);
            return parsed.value || defaultValue;
        } catch (error) {
            console.error('Storage load error:', error);
            return defaultValue;
        }
    },

    remove(key) {
        try {
            localStorage.removeItem('math_' + key);
            return true;
        } catch (error) {
            return false;
        }
    },

    clearAll() {
        try {
            const keys = Object.keys(localStorage);
            keys.forEach(key => {
                if (key.startsWith('math_')) {
                    localStorage.removeItem(key);
                }
            });
            return true;
        } catch (error) {
            return false;
        }
    }
};

const MathUtils = {
    notify(message, type = 'success') {
        const container = $('mathNotificationContainer');
        if (!container) return;
        
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;
        container.appendChild(notification);
        
        setTimeout(() => {
            notification.style.animation = 'slideOutRight 0.4s ease';
            setTimeout(() => notification.remove(), 400);
        }, 4000);
    },

    log(user, action, type = 'info') {
        const logs = MathStorage.load('logs', []);
        logs.push({
            user: user || 'unknown',
            action: action,
            type: type,
            timestamp: new Date().toISOString(),
            time: new Date().toLocaleString('uz-UZ', {
                year: 'numeric',
                month: '2-digit',
                day: '2-digit',
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit'
            })
        });

        if (logs.length > 2000) logs.shift();
        MathStorage.save('logs', logs);
    },

    showPage(pageId) {
        const pages = ['loginPage', 'mathApp', 'mathAdminPanel'];
        pages.forEach(page => {
            const element = $(page);
            if (element) element.classList.add('hidden');
        });
        const targetPage = $(pageId);
        if (targetPage) targetPage.classList.remove('hidden');
    },

    showLoading(show = true, text = 'Yuklanmoqda...') {
        const overlay = $('mathLoadingOverlay');
        const loadingText = $('mathLoadingText');
        if (overlay) {
            if (show) {
                overlay.classList.remove('hidden');
                if (loadingText) loadingText.textContent = text;
            } else {
                overlay.classList.add('hidden');
            }
        }
    },

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
};

const MathAuth = {
    currentUser: null,
    isAdmin: false,
    loginAttempts: {},

    init() {
        console.log('🧮 Math Solver Authentication System initializing...');
        this.initMathParticles();
        this.checkRememberedUser();
        this.setupEventListeners();
        this.cleanupOldAttempts();
        console.log('✅ Math Auth ready');
    },

    setupEventListeners() {
        const loginBtn = $('loginBtn');
        const passwordInput = $('passwordInput');
        const usernameInput = $('usernameInput');
        
        if (loginBtn) {
            loginBtn.addEventListener('click', () => this.login());
        }
        
        if (passwordInput) {
            passwordInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') this.login();
            });
        }
        
        if (usernameInput) {
            usernameInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    const pwdInput = $('passwordInput');
                    if (pwdInput) pwdInput.focus();
                }
            });
        }

        console.log('✅ Event listeners configured');
    },

    checkRememberedUser() {
        const remembered = MathStorage.load('rememberedUser');
        if (remembered) {
            const usernameInput = $('usernameInput');
            const rememberMe = $('rememberMe');
            if (usernameInput) usernameInput.value = remembered;
            if (rememberMe) rememberMe.checked = true;
        }
    },

    cleanupOldAttempts() {
        const now = Date.now();
        for (const username in this.loginAttempts) {
            if (now - this.loginAttempts[username].time > MATH_CONFIG.LOCKOUT_TIME) {
                delete this.loginAttempts[username];
            }
        }
    },

    checkLockout(username) {
        if (!this.loginAttempts[username]) return false;
        
        const attempt = this.loginAttempts[username];
        const now = Date.now();
        
        if (attempt.count >= MATH_CONFIG.MAX_LOGIN_ATTEMPTS) {
            const timeLeft = MATH_CONFIG.LOCKOUT_TIME - (now - attempt.time);
            if (timeLeft > 0) {
                const minutes = Math.ceil(timeLeft / 60000);
                MathUtils.notify(`⚠️ Bloklangan! ${minutes} daqiqadan keyin urinib ko'ring.`, 'error');
                return true;
            } else {
                delete this.loginAttempts[username];
                return false;
            }
        }
        return false;
    },

    recordAttempt(username, success = false) {
        if (success) {
            delete this.loginAttempts[username];
            return;
        }

        if (!this.loginAttempts[username]) {
            this.loginAttempts[username] = { count: 0, time: Date.now() };
        }
        
        this.loginAttempts[username].count++;
        this.loginAttempts[username].time = Date.now();
        
        const remaining = MATH_CONFIG.MAX_LOGIN_ATTEMPTS - this.loginAttempts[username].count;
        if (remaining > 0) {
            MathUtils.notify(`❌ Noto'g'ri parol! ${remaining} urinish qoldi.`, 'warning');
        }
    },

    async login() {
        const usernameInput = $('usernameInput');
        const passwordInput = $('passwordInput');
        
        if (!usernameInput || !passwordInput) return;
        
        const username = usernameInput.value.trim();
        const password = passwordInput.value;

        if (!username || !password) {
            MathUtils.notify('⚠️ Ism va parol kiriting!', 'error');
            return;
        }

        if (this.checkLockout(username)) {
            return;
        }

        MathUtils.showLoading(true, 'Kirish...');
        
        // Simulate async
        await new Promise(resolve => setTimeout(resolve, 500));

        // Admin login
        if (username === MATH_CONFIG.ADMIN_USER && password === MATH_CONFIG.ADMIN_PASS) {
            this.currentUser = username;
            this.isAdmin = true;
            this.recordAttempt(username, true);
            this.loginAdmin();
            MathUtils.showLoading(false);
            return;
        }

        // Check if blocked
        const users = MathStorage.load('users', {});
        if (users[username]?.blocked) {
            MathUtils.showLoading(false);
            MathUtils.notify('🚫 Siz bloklangansiz! Admin bilan bog\'laning.', 'error');
            MathUtils.log(username, 'Bloklangan user login urinishi', 'error');
            return;
        }

        // Regular user (any password)
        if (username !== MATH_CONFIG.ADMIN_USER) {
            this.currentUser = username;
            this.isAdmin = false;
            
            if (!users[username]) {
                users[username] = {
                    created: new Date().toISOString(),
                    lastLogin: new Date().toISOString(),
                    blocked: false,
                    totalLogins: 1,
                    problemsSolved: 0,
                    imagesProcessed: 0
                };
            } else {
                users[username].lastLogin = new Date().toISOString();
                users[username].totalLogins = (users[username].totalLogins || 0) + 1;
            }
            MathStorage.save('users', users);

            const rememberMe = $('rememberMe');
            if (rememberMe && rememberMe.checked) {
                MathStorage.save('rememberedUser', username);
            }

            this.recordAttempt(username, true);
            MathUtils.log(username, 'Math Solver ga kirdi', 'login');
            this.showMathApp();
            MathUtils.showLoading(false);
        } else {
            // Wrong admin password
            this.recordAttempt(username, false);
            MathUtils.showLoading(false);
        }
    },

    loginAdmin() {
        MathUtils.log(this.currentUser, 'Admin panelga kirdi', 'admin');
        MathUtils.notify('🛡️ Admin panelga xush kelibsiz!', 'success');
        MathUtils.showPage('mathAdminPanel');
        
        if (typeof MathAdmin !== 'undefined') {
            MathAdmin.init();
        }
    },

    showMathApp() {
        MathUtils.showPage('mathApp');
        
        const usernameDisplay = $('mathCurrentUsername');
        if (usernameDisplay) {
            usernameDisplay.textContent = this.currentUser;
        }

        // Load stats
        if (typeof MathSolver !== 'undefined') {
            MathSolver.loadUserStats(this.currentUser);
        }

        MathUtils.notify(`✅ Xush kelibsiz, ${this.currentUser}!`, 'success');
        
        // Check unread messages
        if (typeof MathChatWithAdmin !== 'undefined') {
            MathChatWithAdmin.checkUnreadMessages();
        }

        console.log('✅ Math app shown for user:', this.currentUser);
    },

    logout() {
        if (!confirm('❓ Tizimdan chiqmoqchimisiz?')) return;

        MathUtils.log(this.currentUser, 'Tizimdan chiqdi', 'logout');

        this.currentUser = null;
        this.isAdmin = false;

        const passwordInput = $('passwordInput');
        if (passwordInput) passwordInput.value = '';
        
        MathUtils.showPage('loginPage');
        MathUtils.notify('👋 Xayr! Yana ko\'rishguncha', 'success');
        
        console.log('✅ User logged out');
    },

    initMathParticles() {
        const canvas = $('mathParticles');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;

        const particles = [];
        const particleCount = Math.min(80, Math.floor(window.innerWidth / 12));

        // Math symbols
        const mathSymbols = ['∑', '∫', '∞', 'π', '√', 'α', 'β', 'θ', 'λ', 'μ', 'Δ', '∂'];

        class MathParticle {
            constructor() {
                this.x = Math.random() * canvas.width;
                this.y = Math.random() * canvas.height;
                this.vx = (Math.random() - 0.5) * 0.3;
                this.vy = (Math.random() - 0.5) * 0.3;
                this.radius = Math.random() * 2 + 1;
                this.symbol = mathSymbols[Math.floor(Math.random() * mathSymbols.length)];
                this.opacity = Math.random() * 0.5 + 0.2;
            }

            update() {
                this.x += this.vx;
                this.y += this.vy;
                if (this.x < 0 || this.x > canvas.width) this.vx *= -1;
                if (this.y < 0 || this.y > canvas.height) this.vy *= -1;
            }

            draw() {
                // Draw dot
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(102, 126, 234, ${this.opacity})`;
                ctx.fill();
                
                // Occasionally draw symbol
                if (Math.random() < 0.01) {
                    ctx.font = '16px Arial';
                    ctx.fillStyle = `rgba(102, 126, 234, ${this.opacity * 0.5})`;
                    ctx.fillText(this.symbol, this.x, this.y);
                }
            }
        }

        for (let i = 0; i < particleCount; i++) {
            particles.push(new MathParticle());
        }

        function animate() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            // Draw connections
            for (let i = 0; i < particles.length; i++) {
                for (let j = i + 1; j < particles.length; j++) {
                    const dx = particles[i].x - particles[j].x;
                    const dy = particles[i].y - particles[j].y;
                    const distance = Math.sqrt(dx * dx + dy * dy);

                    if (distance < 120) {
                        ctx.beginPath();
                        ctx.moveTo(particles[i].x, particles[i].y);
                        ctx.lineTo(particles[j].x, particles[j].y);
                        ctx.strokeStyle = `rgba(102, 126, 234, ${(1 - distance / 120) * 0.3})`;
                        ctx.lineWidth = 0.5;
                        ctx.stroke();
                    }
                }
            }

            particles.forEach(particle => {
                particle.update();
                particle.draw();
            });

            requestAnimationFrame(animate);
        }

        animate();

        window.addEventListener('resize', () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        });

        console.log('✅ Math particles initialized');
    }
};

// Auto-initialize on page load
window.addEventListener('DOMContentLoaded', () => {
    console.log('🧮 Math Solver Loading...');
    MathAuth.init();
    console.log('✅ Math Solver Ready!');
});