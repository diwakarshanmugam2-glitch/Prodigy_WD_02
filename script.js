class Stopwatch {
    constructor() {
        this.startTime = 0;
        this.elapsedTime = 0;
        this.intervalId = null;
        this.isRunning = false;
        this.laps = [];

        // DOM Elements
        this.displayMinutes = document.getElementById('display-minutes');
        this.displaySeconds = document.getElementById('display-seconds');
        this.displayMilliseconds = document.getElementById('display-milliseconds');
        this.btnStartPause = document.getElementById('btn-start-pause');
        this.btnReset = document.getElementById('btn-reset');
        this.btnLap = document.getElementById('btn-lap');
        this.lapsList = document.getElementById('laps-list');
        this.circle = document.querySelector('.progress-ring__circle');

        // Circle Properties
        this.radius = this.circle.r.baseVal.value;
        this.circumference = 2 * Math.PI * this.radius;

        this.init();
    }

    init() {
        // Setup Circle
        this.circle.style.strokeDasharray = `${this.circumference} ${this.circumference}`;
        this.circle.style.strokeDashoffset = this.circumference;

        // Event Listeners
        this.btnStartPause.addEventListener('click', () => this.toggleStartPause());
        this.btnReset.addEventListener('click', () => this.reset());
        this.btnLap.addEventListener('click', () => this.recordLap());

        // 3D Mouse Movement Effect
        this.watchContainer = document.querySelector('.watch-container');
        document.addEventListener('mousemove', (e) => this.handleMouseMove(e));
        document.addEventListener('mouseleave', () => this.resetTilt());
    }

    handleMouseMove(e) {
        if (!this.watchContainer) return;

        const { innerWidth, innerHeight } = window;
        const x = (e.clientX - innerWidth / 2) / (innerWidth / 2); // -1 to 1
        const y = (e.clientY - innerHeight / 2) / (innerHeight / 2); // -1 to 1

        // Max rotation degrees - Increased for more movement
        const maxRotation = 30;
        const maxTranslate = 20; // Pixels to move

        // RotateX is based on Y mouse movement (up/down)
        // RotateY is based on X mouse movement (left/right)
        // Invert Y to make it feel like looking at it
        const rotateX = -y * maxRotation;
        const rotateY = x * maxRotation;

        const translateX = x * maxTranslate;
        const translateY = y * maxTranslate;

        this.watchContainer.style.transform = `
            translate(${translateX}px, ${translateY}px)
            rotateX(${rotateX}deg) 
            rotateY(${rotateY}deg)
        `;
    }

    resetTilt() {
        if (this.watchContainer) {
            this.watchContainer.style.transform = `rotateX(0deg) rotateY(0deg)`;
        }
    }

    toggleStartPause() {
        if (this.isRunning) {
            this.pause();
        } else {
            this.start();
        }
    }

    start() {
        if (!this.isRunning) {
            this.startTime = Date.now() - this.elapsedTime;
            this.isRunning = true;
            this.btnStartPause.textContent = 'Pause';
            this.btnStartPause.classList.add('active'); // Example for style change if needed
            this.btnReset.disabled = false;
            this.btnLap.disabled = false;

            this.animate();
        }
    }

    pause() {
        if (this.isRunning) {
            this.isRunning = false;
            this.elapsedTime = Date.now() - this.startTime;
            this.btnStartPause.textContent = 'Resume';
            this.btnLap.disabled = true;
            cancelAnimationFrame(this.intervalId);
        }
    }

    reset() {
        this.pause();
        this.elapsedTime = 0;
        this.startTime = 0;
        this.laps = [];
        this.updateDisplay(0);
        this.btnStartPause.textContent = 'Start';
        this.btnReset.disabled = true;
        this.btnLap.disabled = true;
        this.lapsList.innerHTML = '';
        this.setProgress(0); // Reset circle
    }

    recordLap() {
        if (!this.isRunning) return;

        const currentTotalTime = Date.now() - this.startTime;
        const lastLapTotalTime = this.laps.length > 0 ? this.laps[this.laps.length - 1].total : 0;
        const lapTime = currentTotalTime - lastLapTotalTime;

        const lap = {
            index: this.laps.length + 1,
            time: lapTime,
            total: currentTotalTime
        };

        this.laps.push(lap);
        this.renderLap(lap);
    }

    renderLap(lap) {
        const li = document.createElement('li');
        li.className = 'lap-item';

        // Formatting
        const formattedTime = this.formatTime(lap.time);
        const formattedTotal = this.formatTime(lap.total);

        li.innerHTML = `
            <span>#${String(lap.index).padStart(2, '0')}</span>
            <span>${formattedTime}</span>
            <span>${formattedTotal}</span>
        `;

        // Prepend to show newest first
        this.lapsList.prepend(li);

        // Optional: Highlight fastest/slowest (simplified logic)
        // This would require re-evaluating all rows or tracking min/max in state
    }

    animate() {
        if (!this.isRunning) return;

        const currentTime = Date.now() - this.startTime;
        this.updateDisplay(currentTime);

        // Update Circle Progress (1 minute revolution)
        const seconds = (currentTime / 1000) % 60;
        const progress = seconds / 60;
        this.setProgress(progress);

        this.intervalId = requestAnimationFrame(() => this.animate());
    }

    updateDisplay(time) {
        const date = new Date(time);
        const minutes = String(Math.floor(time / 60000) % 60).padStart(2, '0');
        const seconds = String(Math.floor(time / 1000) % 60).padStart(2, '0');
        const milliseconds = String(Math.floor((time % 1000) / 10)).padStart(2, '0');

        this.displayMinutes.textContent = minutes;
        this.displaySeconds.textContent = seconds;
        this.displayMilliseconds.textContent = milliseconds;
    }

    formatTime(time) {
        const minutes = String(Math.floor(time / 60000) % 60).padStart(2, '0');
        const seconds = String(Math.floor(time / 1000) % 60).padStart(2, '0');
        const milliseconds = String(Math.floor((time % 1000) / 10)).padStart(2, '0');
        return `${minutes}:${seconds}.${milliseconds}`;
    }

    setProgress(percent) {
        // strokeDashoffset = circumference - (percent * circumference)
        // percent is 0 to 1
        // We want it to go from full offset (hidden) to 0 offset (full)
        // actually standard progress ring:
        // offset 0 = full circle
        // offset circumference = empty

        // We want accurate fill. If 1s passed (1/60), we show 1/60th of circle.
        const offset = this.circumference - (percent * this.circumference);
        this.circle.style.strokeDashoffset = offset;
    }
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    const stopwatch = new Stopwatch();
});
