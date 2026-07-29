/* ============================================
   CONCERT INVITATION - INTERACTIVE SCRIPTS
   ============================================ */

// === DOM Elements ===
const envelopeSection = document.getElementById('envelope');
const mainContent = document.getElementById('mainContent');
const openEnvelopeBtn = document.getElementById('openEnvelope');
const envelopeEl = document.querySelector('.envelope');
const musicToggle = document.getElementById('musicToggle');

// === Concert Date ===
const CONCERT_DATE = new Date('2026-07-31T18:00:00');

// =============================================
// 1. PARTICLE SYSTEM (Background Hearts/Stars)
// =============================================
class ParticleSystem {
    constructor() {
        this.canvas = document.getElementById('particleCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.particles = [];
        this.mouseX = 0;
        this.mouseY = 0;
        this.resize();
        this.init();
        this.bindEvents();
        this.animate();
    }

    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }

    init() {
        const count = Math.min(window.innerWidth / 15, 60);
        for (let i = 0; i < count; i++) {
            this.particles.push(this.createParticle());
        }
    }

    createParticle() {
        const types = ['circle', 'heart', 'star'];
        return {
            x: Math.random() * this.canvas.width,
            y: Math.random() * this.canvas.height,
            size: Math.random() * 4 + 1,
            speedX: (Math.random() - 0.5) * 0.5,
            speedY: Math.random() * -0.8 - 0.2,
            opacity: Math.random() * 0.5 + 0.1,
            type: types[Math.floor(Math.random() * types.length)],
            hue: Math.random() * 40 + 330, // Pink-ish range
            pulse: Math.random() * Math.PI * 2,
            pulseSpeed: Math.random() * 0.02 + 0.01,
        };
    }

    drawHeart(x, y, size) {
        this.ctx.beginPath();
        const topY = y - size / 2;
        this.ctx.moveTo(x, topY + size / 4);
        this.ctx.bezierCurveTo(x, topY, x - size / 2, topY, x - size / 2, topY + size / 4);
        this.ctx.bezierCurveTo(x - size / 2, topY + size / 2, x, topY + size * 0.6, x, topY + size * 0.8);
        this.ctx.bezierCurveTo(x, topY + size * 0.6, x + size / 2, topY + size / 2, x + size / 2, topY + size / 4);
        this.ctx.bezierCurveTo(x + size / 2, topY, x, topY, x, topY + size / 4);
        this.ctx.fill();
    }

    drawStar(x, y, size) {
        this.ctx.beginPath();
        for (let i = 0; i < 5; i++) {
            const angle = (i * 4 * Math.PI) / 5 - Math.PI / 2;
            const px = x + Math.cos(angle) * size;
            const py = y + Math.sin(angle) * size;
            if (i === 0) this.ctx.moveTo(px, py);
            else this.ctx.lineTo(px, py);
        }
        this.ctx.closePath();
        this.ctx.fill();
    }

    animate() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        this.particles.forEach((p) => {
            p.x += p.speedX;
            p.y += p.speedY;
            p.pulse += p.pulseSpeed;

            // Mouse interaction
            const dx = this.mouseX - p.x;
            const dy = this.mouseY - p.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < 120) {
                p.x -= dx * 0.01;
                p.y -= dy * 0.01;
            }

            // Reset particle if off screen
            if (p.y < -10) {
                p.y = this.canvas.height + 10;
                p.x = Math.random() * this.canvas.width;
            }
            if (p.x < -10) p.x = this.canvas.width + 10;
            if (p.x > this.canvas.width + 10) p.x = -10;

            const opacity = p.opacity * (0.7 + 0.3 * Math.sin(p.pulse));
            this.ctx.fillStyle = `hsla(${p.hue}, 80%, 70%, ${opacity})`;

            if (p.type === 'heart') {
                this.drawHeart(p.x, p.y, p.size * 3);
            } else if (p.type === 'star') {
                this.drawStar(p.x, p.y, p.size * 1.5);
            } else {
                this.ctx.beginPath();
                this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                this.ctx.fill();
            }
        });

        requestAnimationFrame(() => this.animate());
    }

    bindEvents() {
        window.addEventListener('resize', () => this.resize());
        window.addEventListener('mousemove', (e) => {
            this.mouseX = e.clientX;
            this.mouseY = e.clientY;
        });
    }
}

// =============================================
// 2. CONFETTI SYSTEM
// =============================================
class ConfettiSystem {
    constructor() {
        this.canvas = document.getElementById('confettiCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.confetti = [];
        this.running = false;
        this.resize();
        window.addEventListener('resize', () => this.resize());
    }

    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }

    launch(count = 150) {
        this.confetti = [];
        const colors = ['#FF3D7F', '#FF6B9D', '#FFD700', '#FF6B6B', '#C084FC', '#4D96FF', '#6BCB77', '#FFD93D'];
        
        for (let i = 0; i < count; i++) {
            this.confetti.push({
                x: Math.random() * this.canvas.width,
                y: -20 - Math.random() * 200,
                w: Math.random() * 10 + 5,
                h: Math.random() * 6 + 3,
                color: colors[Math.floor(Math.random() * colors.length)],
                rotation: Math.random() * 360,
                rotSpeed: (Math.random() - 0.5) * 10,
                speedX: (Math.random() - 0.5) * 6,
                speedY: Math.random() * 4 + 2,
                gravity: 0.05,
                opacity: 1,
                shape: Math.random() > 0.5 ? 'rect' : 'circle',
            });
        }

        if (!this.running) {
            this.running = true;
            this.animate();
        }
    }

    animate() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        let alive = 0;

        this.confetti.forEach((c) => {
            c.x += c.speedX;
            c.y += c.speedY;
            c.speedY += c.gravity;
            c.rotation += c.rotSpeed;

            if (c.y > this.canvas.height - 50) {
                c.opacity -= 0.02;
            }

            if (c.opacity > 0) {
                alive++;
                this.ctx.save();
                this.ctx.translate(c.x, c.y);
                this.ctx.rotate((c.rotation * Math.PI) / 180);
                this.ctx.globalAlpha = Math.max(0, c.opacity);
                this.ctx.fillStyle = c.color;

                if (c.shape === 'rect') {
                    this.ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
                } else {
                    this.ctx.beginPath();
                    this.ctx.arc(0, 0, c.w / 2, 0, Math.PI * 2);
                    this.ctx.fill();
                }

                this.ctx.restore();
            }
        });

        if (alive > 0) {
            requestAnimationFrame(() => this.animate());
        } else {
            this.running = false;
            this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        }
    }
}

// =============================================
// 3. ENVELOPE OPEN
// =============================================
function openEnvelope() {
    envelopeEl.classList.add('open');

    setTimeout(() => {
        envelopeSection.classList.add('opened');
        
        setTimeout(() => {
            envelopeSection.style.display = 'none';
            mainContent.classList.remove('hidden');
            mainContent.classList.add('visible');
            document.body.style.overflow = 'auto';
            
            // Trigger scroll animations
            setTimeout(initScrollAnimations, 200);
        }, 800);
    }, 600);
}

openEnvelopeBtn.addEventListener('click', openEnvelope);
envelopeEl.addEventListener('click', openEnvelope);

// =============================================
// 4. COUNTDOWN TIMER
// =============================================
function updateCountdown() {
    const now = new Date();
    const diff = CONCERT_DATE - now;

    const days = Math.max(0, Math.floor(diff / (1000 * 60 * 60 * 24)));
    const hours = Math.max(0, Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)));
    const minutes = Math.max(0, Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60)));
    const seconds = Math.max(0, Math.floor((diff % (1000 * 60)) / 1000));

    const daysEl = document.querySelector('#cd-days .cd-value');
    const hoursEl = document.querySelector('#cd-hours .cd-value');
    const minutesEl = document.querySelector('#cd-minutes .cd-value');
    const secondsEl = document.querySelector('#cd-seconds .cd-value');

    animateNumber(daysEl, days);
    animateNumber(hoursEl, hours);
    animateNumber(minutesEl, minutes);
    animateNumber(secondsEl, seconds);

    // Update message based on days left
    const msgEl = document.getElementById('countdownMsg');
    if (diff <= 0) {
        msgEl.textContent = '🎉 HARI INI! Saatnya kita bersenang-senang! 🎶';
    } else if (days === 0) {
        msgEl.textContent = '😆 BESOK! Sudah siap belum?! 🎤';
    } else if (days <= 3) {
        msgEl.textContent = '🤩 Tinggal ' + days + ' hari lagi! Excited banget! 💃';
    } else if (days <= 7) {
        msgEl.textContent = '😍 Kurang dari seminggu! Siap-siap ya! ✨';
    } else {
        msgEl.textContent = '🥰 Bersiap-siap ya! Nggak sabar! 🎉';
    }
}

function animateNumber(el, newVal) {
    const formatted = String(newVal).padStart(2, '0');
    if (el.textContent !== formatted) {
        el.style.transform = 'translateY(-5px)';
        el.style.opacity = '0.5';
        setTimeout(() => {
            el.textContent = formatted;
            el.style.transform = 'translateY(0)';
            el.style.opacity = '1';
        }, 150);
    }
}

setInterval(updateCountdown, 1000);
updateCountdown();

// =============================================
// 5. COLOR PALETTE INTERACTION
// =============================================
const colorSwatches = document.querySelectorAll('.color-swatch');
const colorNameEl = document.getElementById('colorName');

colorSwatches.forEach((swatch) => {
    swatch.addEventListener('click', () => {
        colorSwatches.forEach((s) => s.classList.remove('active'));
        swatch.classList.add('active');
        colorNameEl.textContent = `${swatch.dataset.color} ✨`;
        colorNameEl.style.color = swatch.style.background;
    });

    swatch.addEventListener('mouseenter', () => {
        colorNameEl.textContent = swatch.dataset.color;
        colorNameEl.style.color = swatch.style.background;
    });

    swatch.addEventListener('mouseleave', () => {
        const active = document.querySelector('.color-swatch.active');
        if (active) {
            colorNameEl.textContent = `${active.dataset.color} ✨`;
            colorNameEl.style.color = active.style.background;
        } else {
            colorNameEl.textContent = 'Pilih warna favoritmu! ✨';
            colorNameEl.style.color = '';
        }
    });
});

// =============================================
// 6. CHECKLIST INTERACTION
// =============================================
const checklistCards = document.querySelectorAll('.checklist-card');
const progressFill = document.getElementById('progressFill');
const progressText = document.getElementById('progressText');
const checklistComplete = document.getElementById('checklistComplete');
let checkedCount = 0;

checklistCards.forEach((card) => {
    card.addEventListener('click', () => {
        card.classList.toggle('checked');

        // Haptic-like feedback animation
        card.style.transform = 'scale(0.95)';
        setTimeout(() => {
            card.style.transform = '';
        }, 150);

        updateProgress();
    });
});

function updateProgress() {
    checkedCount = document.querySelectorAll('.checklist-card.checked').length;
    const total = checklistCards.length;
    const percent = (checkedCount / total) * 100;

    progressFill.style.width = `${percent}%`;
    progressText.textContent = `${checkedCount} / ${total} item siap`;

    if (checkedCount === total) {
        checklistComplete.classList.remove('hidden');
        // Small confetti burst
        confettiSystem.launch(80);
    } else {
        checklistComplete.classList.add('hidden');
    }
}

// =============================================
// 7. RSVP BUTTON (Only "Mau Banget!")
// =============================================
const btnYes = document.getElementById('btnYes');
const rsvpResponse = document.getElementById('rsvpResponse');
const rsvpButtons = document.querySelector('.rsvp-buttons');

btnYes.addEventListener('click', () => {
    rsvpButtons.style.display = 'none';
    rsvpResponse.classList.remove('hidden');
    rsvpResponse.classList.add('response-yes');
    rsvpResponse.innerHTML = `
        <span class="response-emoji">🥳💖🎉</span>
        <h3>YEAYY!! AKU SENENG BANGET! 🥰</h3>
        <p>
            Aku tau kamu bakal bilang iya! 💕<br>
            Kita pasti bakal have the best time ever di<br>
            <strong style="color: #C084FC; font-size: 1.1em;">SOCIAL CHIC JAKARTA 2026!</strong> 🎶<br><br>
            Siap-siap ya sayangku, this is gonna be EPIC! ✨<br>
            See you di Stadion Madyo GBK, Jakarta! 📍
        </p>
    `;
    
    // BIG confetti!
    confettiSystem.launch(250);
    setTimeout(() => confettiSystem.launch(150), 800);
    setTimeout(() => confettiSystem.launch(100), 1600);
});

// =============================================
// 8. SCROLL ANIMATIONS
// =============================================
function initScrollAnimations() {
    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                }
            });
        },
        { threshold: 0.15, rootMargin: '0px 0px -50px 0px' }
    );

    document.querySelectorAll('.animate-on-scroll').forEach((el) => {
        observer.observe(el);
    });
}

// =============================================
// 9. TIP CARD TILT EFFECT
// =============================================
const tipCards = document.querySelectorAll('.tip-card');
tipCards.forEach((card) => {
    card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        const rotateX = (y - centerY) / 10;
        const rotateY = (centerX - x) / 10;

        card.style.transform = `perspective(500px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-8px)`;
    });

    card.addEventListener('mouseleave', () => {
        card.style.transform = '';
    });
});

// =============================================
// 10. MUSIC TOGGLE (YouTube Background Music)
// =============================================
const YOUTUBE_VIDEO_ID = 'kL2-QNLQvqs';
let isMusicPlaying = false;
let youtubePlayer = null;
let youtubePlayerReady = false;
let pendingPlayRequest = false;

function onYouTubeIframeAPIReady() {
    youtubePlayer = new YT.Player('youtubePlayer', {
        videoId: YOUTUBE_VIDEO_ID,
        playerVars: {
            autoplay: 0,
            controls: 0,
            disablekb: 1,
            loop: 1,
            playlist: YOUTUBE_VIDEO_ID,
        },
        events: {
            onReady: () => {
                youtubePlayerReady = true;
                if (pendingPlayRequest) {
                    youtubePlayer.playVideo();
                    pendingPlayRequest = false;
                }
            },
        },
    });
}
window.onYouTubeIframeAPIReady = onYouTubeIframeAPIReady;

musicToggle.addEventListener('click', () => {
    isMusicPlaying = !isMusicPlaying;
    musicToggle.classList.toggle('playing', isMusicPlaying);

    if (!youtubePlayerReady) {
        pendingPlayRequest = isMusicPlaying;
        return;
    }

    if (isMusicPlaying) {
        youtubePlayer.playVideo();
    } else {
        youtubePlayer.pauseVideo();
    }
});

// =============================================
// 11. SMOOTH SCROLL FOR ANCHOR LINKS
// =============================================
document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    });
});

// =============================================
// 12. CURSOR TRAIL EFFECT
// =============================================
class CursorTrail {
    constructor() {
        this.dots = [];
        this.maxDots = 12;
        this.mouseX = 0;
        this.mouseY = 0;
        this.init();
    }

    init() {
        for (let i = 0; i < this.maxDots; i++) {
            const dot = document.createElement('div');
            dot.style.cssText = `
                position: fixed;
                width: ${8 - i * 0.5}px;
                height: ${8 - i * 0.5}px;
                border-radius: 50%;
                background: rgba(255, 61, 127, ${0.6 - i * 0.04});
                pointer-events: none;
                z-index: 9998;
                transition: transform 0.1s ease;
                transform: translate(-50%, -50%);
            `;
            document.body.appendChild(dot);
            this.dots.push({ el: dot, x: 0, y: 0 });
        }

        window.addEventListener('mousemove', (e) => {
            this.mouseX = e.clientX;
            this.mouseY = e.clientY;
        });

        this.animate();
    }

    animate() {
        let x = this.mouseX;
        let y = this.mouseY;

        this.dots.forEach((dot, i) => {
            const next = i === 0 ? { x: this.mouseX, y: this.mouseY } : this.dots[i - 1];
            dot.x += (next.x - dot.x) * 0.35;
            dot.y += (next.y - dot.y) * 0.35;
            dot.el.style.left = dot.x + 'px';
            dot.el.style.top = dot.y + 'px';
        });

        requestAnimationFrame(() => this.animate());
    }
}

// =============================================
// INITIALIZE
// =============================================
document.body.style.overflow = 'hidden';
const particleSystem = new ParticleSystem();
const confettiSystem = new ConfettiSystem();

// Only enable cursor trail on non-touch devices
if (window.matchMedia('(hover: hover)').matches) {
    new CursorTrail();
}
