/* ========================================
   NovaDash — Dashboard JavaScript
   Charts, Animations & Interactivity
   ======================================== */

document.addEventListener('DOMContentLoaded', () => {
    initSparklines();
    initRevenueChart();
    initDonutChart();
    initNavigation();
    initChartTabs();
    initSidebarToggle();
    initAnimatedCounters();
});

/* ---------- Sparkline Charts ---------- */
function initSparklines() {
    const sparklineData = {
        'sparkline-revenue': [30, 45, 35, 55, 48, 62, 58, 70, 65, 80, 75, 85],
        'sparkline-users': [20, 35, 28, 42, 38, 50, 45, 55, 60, 58, 65, 72],
        'sparkline-orders': [50, 42, 48, 38, 44, 35, 40, 32, 38, 30, 34, 28],
        'sparkline-conversion': [15, 22, 18, 28, 24, 32, 30, 38, 35, 40, 42, 48],
    };

    const colors = {
        'sparkline-revenue': '#7c3aed',
        'sparkline-users': '#06b6d4',
        'sparkline-orders': '#f59e0b',
        'sparkline-conversion': '#10b981',
    };

    for (const [id, data] of Object.entries(sparklineData)) {
        const container = document.getElementById(id);
        if (!container) continue;

        const canvas = document.createElement('canvas');
        canvas.style.width = '100%';
        canvas.style.height = '100%';
        container.appendChild(canvas);

        const ctx = canvas.getContext('2d');
        const rect = container.getBoundingClientRect();
        const dpr = window.devicePixelRatio || 1;
        canvas.width = rect.width * dpr;
        canvas.height = rect.height * dpr;
        ctx.scale(dpr, dpr);

        const w = rect.width;
        const h = rect.height;
        const max = Math.max(...data);
        const min = Math.min(...data);
        const range = max - min || 1;
        const padding = 4;

        const points = data.map((val, i) => ({
            x: padding + (i / (data.length - 1)) * (w - padding * 2),
            y: padding + (1 - (val - min) / range) * (h - padding * 2),
        }));

        // Draw gradient fill
        const gradient = ctx.createLinearGradient(0, 0, 0, h);
        gradient.addColorStop(0, colors[id] + '30');
        gradient.addColorStop(1, colors[id] + '00');

        ctx.beginPath();
        ctx.moveTo(points[0].x, h);
        points.forEach(p => ctx.lineTo(p.x, p.y));
        ctx.lineTo(points[points.length - 1].x, h);
        ctx.closePath();
        ctx.fillStyle = gradient;
        ctx.fill();

        // Draw line
        ctx.beginPath();
        ctx.moveTo(points[0].x, points[0].y);
        for (let i = 1; i < points.length; i++) {
            const prev = points[i - 1];
            const curr = points[i];
            const cpx = (prev.x + curr.x) / 2;
            ctx.bezierCurveTo(cpx, prev.y, cpx, curr.y, curr.x, curr.y);
        }
        ctx.strokeStyle = colors[id];
        ctx.lineWidth = 2;
        ctx.stroke();

        // Draw end dot
        const last = points[points.length - 1];
        ctx.beginPath();
        ctx.arc(last.x, last.y, 3, 0, Math.PI * 2);
        ctx.fillStyle = colors[id];
        ctx.fill();
        ctx.beginPath();
        ctx.arc(last.x, last.y, 5, 0, Math.PI * 2);
        ctx.strokeStyle = colors[id] + '40';
        ctx.lineWidth = 2;
        ctx.stroke();
    }
}

/* ---------- Revenue Chart ---------- */
function initRevenueChart() {
    const canvas = document.getElementById('revenueCanvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const container = canvas.parentElement;
    const dpr = window.devicePixelRatio || 1;

    function resizeCanvas() {
        const rect = container.getBoundingClientRect();
        canvas.width = rect.width * dpr;
        canvas.height = rect.height * dpr;
        canvas.style.width = rect.width + 'px';
        canvas.style.height = rect.height + 'px';
        ctx.scale(dpr, dpr);
        drawChart(rect.width, rect.height);
    }

    function drawChart(w, h) {
        ctx.clearRect(0, 0, w, h);

        const labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
        const data1 = [4200, 5800, 4800, 7200, 6400, 8200, 7600];
        const data2 = [2800, 3600, 3200, 4800, 4200, 5400, 4800];

        const paddingLeft = 56;
        const paddingRight = 20;
        const paddingTop = 20;
        const paddingBottom = 40;
        const chartW = w - paddingLeft - paddingRight;
        const chartH = h - paddingTop - paddingBottom;

        const maxVal = Math.max(...data1) * 1.15;
        const gridLines = 5;

        // Grid lines and Y-axis labels
        ctx.textAlign = 'right';
        ctx.font = '11px Inter, sans-serif';

        for (let i = 0; i <= gridLines; i++) {
            const y = paddingTop + (chartH / gridLines) * i;
            const val = Math.round(maxVal - (maxVal / gridLines) * i);

            ctx.fillStyle = '#44445a';
            ctx.fillText('$' + (val / 1000).toFixed(1) + 'k', paddingLeft - 10, y + 4);

            ctx.beginPath();
            ctx.moveTo(paddingLeft, y);
            ctx.lineTo(w - paddingRight, y);
            ctx.strokeStyle = 'rgba(255,255,255,0.04)';
            ctx.lineWidth = 1;
            ctx.stroke();
        }

        // X-axis labels
        ctx.textAlign = 'center';
        ctx.fillStyle = '#44445a';
        labels.forEach((label, i) => {
            const x = paddingLeft + (chartW / (labels.length - 1)) * i;
            ctx.fillText(label, x, h - 10);
        });

        // Helper: draw smooth line
        function drawLine(data, color, fillColor) {
            const points = data.map((val, i) => ({
                x: paddingLeft + (chartW / (data.length - 1)) * i,
                y: paddingTop + chartH - (val / maxVal) * chartH,
            }));

            // Fill
            if (fillColor) {
                const gradient = ctx.createLinearGradient(0, paddingTop, 0, paddingTop + chartH);
                gradient.addColorStop(0, fillColor);
                gradient.addColorStop(1, 'rgba(0,0,0,0)');

                ctx.beginPath();
                ctx.moveTo(points[0].x, paddingTop + chartH);
                ctx.lineTo(points[0].x, points[0].y);
                for (let i = 1; i < points.length; i++) {
                    const prev = points[i - 1];
                    const curr = points[i];
                    const cpx = (prev.x + curr.x) / 2;
                    ctx.bezierCurveTo(cpx, prev.y, cpx, curr.y, curr.x, curr.y);
                }
                ctx.lineTo(points[points.length - 1].x, paddingTop + chartH);
                ctx.closePath();
                ctx.fillStyle = gradient;
                ctx.fill();
            }

            // Line
            ctx.beginPath();
            ctx.moveTo(points[0].x, points[0].y);
            for (let i = 1; i < points.length; i++) {
                const prev = points[i - 1];
                const curr = points[i];
                const cpx = (prev.x + curr.x) / 2;
                ctx.bezierCurveTo(cpx, prev.y, cpx, curr.y, curr.x, curr.y);
            }
            ctx.strokeStyle = color;
            ctx.lineWidth = 2.5;
            ctx.stroke();

            // Dots
            points.forEach(p => {
                ctx.beginPath();
                ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
                ctx.fillStyle = '#0a0a0f';
                ctx.fill();
                ctx.beginPath();
                ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
                ctx.strokeStyle = color;
                ctx.lineWidth = 2;
                ctx.stroke();
            });
        }

        drawLine(data2, '#06b6d4', 'rgba(6, 182, 212, 0.08)');
        drawLine(data1, '#7c3aed', 'rgba(124, 58, 237, 0.12)');
    }

    resizeCanvas();
    window.addEventListener('resize', () => {
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        resizeCanvas();
    });
}

/* ---------- Donut Chart ---------- */
function initDonutChart() {
    const canvas = document.getElementById('donutCanvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    const size = 220;
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    canvas.style.width = size + 'px';
    canvas.style.height = size + 'px';
    ctx.scale(dpr, dpr);

    const data = [
        { value: 42, color: '#7c3aed' },
        { value: 28, color: '#06b6d4' },
        { value: 18, color: '#f59e0b' },
        { value: 12, color: '#10b981' },
    ];

    const cx = size / 2;
    const cy = size / 2;
    const radius = 90;
    const lineWidth = 28;
    const gap = 0.04;
    const total = data.reduce((sum, d) => sum + d.value, 0);

    let currentAngle = -Math.PI / 2;

    // Animate in
    let progress = 0;
    function animate() {
        progress += 0.025;
        if (progress > 1) progress = 1;

        const eased = 1 - Math.pow(1 - progress, 3);
        ctx.clearRect(0, 0, size, size);

        // Background ring
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(255,255,255,0.04)';
        ctx.lineWidth = lineWidth;
        ctx.stroke();

        let angle = -Math.PI / 2;
        data.forEach(d => {
            const sliceAngle = ((d.value / total) * Math.PI * 2 - gap) * eased;

            ctx.beginPath();
            ctx.arc(cx, cy, radius, angle, angle + sliceAngle);
            ctx.strokeStyle = d.color;
            ctx.lineWidth = lineWidth;
            ctx.lineCap = 'round';
            ctx.stroke();

            angle += sliceAngle + gap;
        });

        if (progress < 1) {
            requestAnimationFrame(animate);
        }
    }

    // IntersectionObserver for scroll-triggered animation
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                animate();
                observer.disconnect();
            }
        });
    }, { threshold: 0.3 });

    observer.observe(canvas);
}

/* ---------- Navigation ---------- */
function initNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            navItems.forEach(n => n.classList.remove('active'));
            item.classList.add('active');
        });
    });
}

/* ---------- Chart Tabs ---------- */
function initChartTabs() {
    const tabs = document.querySelectorAll('.chart-tab');
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
        });
    });
}

/* ---------- Sidebar Toggle (Mobile) ---------- */
function initSidebarToggle() {
    const toggle = document.getElementById('menu-toggle');
    const sidebar = document.getElementById('sidebar');

    if (toggle && sidebar) {
        toggle.addEventListener('click', () => {
            sidebar.classList.toggle('open');
        });

        // Close sidebar on click outside on mobile
        document.addEventListener('click', (e) => {
            if (window.innerWidth <= 768 &&
                sidebar.classList.contains('open') &&
                !sidebar.contains(e.target) &&
                !toggle.contains(e.target)) {
                sidebar.classList.remove('open');
            }
        });
    }
}

/* ---------- Animated Counters ---------- */
function initAnimatedCounters() {
    const counters = [
        { el: null, target: '$48,592', selector: '#stat-revenue .stat-value' },
        { el: null, target: '12,847', selector: '#stat-users .stat-value' },
        { el: null, target: '1,284', selector: '#stat-orders .stat-value' },
        { el: null, target: '3.24%', selector: '#stat-conversion .stat-value' },
    ];

    counters.forEach(counter => {
        counter.el = document.querySelector(counter.selector);
        if (!counter.el) return;

        const finalText = counter.target;
        counter.el.textContent = '';

        // Parse numeric value
        const numStr = finalText.replace(/[^0-9.]/g, '');
        const num = parseFloat(numStr);
        const prefix = finalText.match(/^[^0-9]*/)[0];
        const suffix = finalText.match(/[^0-9]*$/)[0];
        const hasCommas = finalText.includes(',');
        const decimals = numStr.includes('.') ? numStr.split('.')[1].length : 0;

        let start = 0;
        const duration = 1200;
        const startTime = performance.now();

        function formatNum(n) {
            let str = n.toFixed(decimals);
            if (hasCommas) {
                const parts = str.split('.');
                parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
                str = parts.join('.');
            }
            return prefix + str + suffix;
        }

        function tick(now) {
            const elapsed = now - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            const current = eased * num;

            counter.el.textContent = formatNum(current);

            if (progress < 1) {
                requestAnimationFrame(tick);
            } else {
                counter.el.textContent = finalText;
            }
        }

        // IntersectionObserver to trigger on visibility
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    requestAnimationFrame(tick);
                    observer.disconnect();
                }
            });
        }, { threshold: 0.3 });

        observer.observe(counter.el);
    });
}
