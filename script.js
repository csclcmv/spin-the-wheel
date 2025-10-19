class SpinWheel {
    constructor() {
        this.canvas = document.getElementById('wheel');
        this.ctx = this.canvas.getContext('2d');
        this.spinBtn = document.getElementById('spin-btn');
        this.resultText = document.getElementById('result-text');
        this.customInput = document.getElementById('custom-input');
        this.addBtn = document.getElementById('add-btn');
        this.clearBtn = document.getElementById('clear-btn');
        this.resetBtn = document.getElementById('reset-game');
        this.optionsList = document.getElementById('options-list');
        this.remainingOptions = document.getElementById('remaining-options');
        this.eliminatedOptions = document.getElementById('eliminated-options');
        this.remainingCount = document.getElementById('remaining-count');
        this.eliminatedCount = document.getElementById('eliminated-count');
        
        // Popup elements
        this.popup = document.getElementById('popup');
        this.popupTitle = document.getElementById('popup-title');
        this.popupMessage = document.getElementById('popup-message');
        this.popupClose = document.getElementById('popup-close');
        
        this.options = [];
        this.eliminated = [];
        this.isSpinning = false;
        this.rotation = 0;
        
        this.presets = {
            'days-week': ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
            'months': ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
            'numbers': ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10'],
            'yes-no': ['Yes', 'No', 'Maybe', 'Try Again', 'Absolutely!', 'Not Now'],
            'colors': ['Red', 'Blue', 'Green', 'Yellow', 'Purple', 'Orange', 'Pink', 'Brown'],
            'year-days': this.generateYearDays()
        };
        
        this.colors = [
            '#FF6B6B', '#4ECDC4', '#45B7AF', '#96CEB4', '#FFEAA7',
            '#DDA0DD', '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E9',
            '#F8C471', '#82E0AA', '#F1948A', '#85C1E9', '#D7BDE2'
        ];
        
        this.init();
    }
    
    generateYearDays() {
        const days = [];
        for (let month = 1; month <= 12; month++) {
            const daysInMonth = new Date(2024, month, 0).getDate();
            for (let day = 1; day <= daysInMonth; day++) {
                const date = new Date(2024, month - 1, day);
                days.push(date.toLocaleDateString('en-US', { month: 'long', day: 'numeric' }));
            }
        }
        return days;
    }
    
    init() {
        this.setupEventListeners();
        this.loadDefaultOptions();
        this.drawWheel();
        this.updateGameInfo();
    }
    
    setupEventListeners() {
        this.spinBtn.addEventListener('click', () => this.spinWheel());
        this.addBtn.addEventListener('click', () => this.addCustomOption());
        this.clearBtn.addEventListener('click', () => this.clearAllOptions());
        this.resetBtn.addEventListener('click', () => this.resetGame());
        this.popupClose.addEventListener('click', () => this.hidePopup());
        
        this.customInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.addCustomOption();
            }
        });
        
        document.querySelectorAll('.preset-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const preset = e.target.dataset.preset;
                this.loadPreset(preset);
            });
        });
        
        // Close popup when clicking outside
        this.popup.addEventListener('click', (e) => {
            if (e.target === this.popup) {
                this.hidePopup();
            }
        });
        
        // Close popup with Escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && !this.popup.classList.contains('hidden')) {
                this.hidePopup();
            }
        });
    }
    
    showPopup(title, message) {
        this.popupTitle.textContent = title;
        this.popupMessage.textContent = message;
        this.popup.classList.remove('hidden');
        
        // Add celebration effect for winning option
        if (title.includes('Selected')) {
            this.popupContent = this.popup.querySelector('.popup-content');
            this.popupContent.style.animation = 'none';
            setTimeout(() => {
                this.popupContent.style.animation = 'slideIn 0.3s ease';
            }, 10);
        }
    }
    
    hidePopup() {
        this.popup.classList.add('hidden');
    }
    
    addCustomOption() {
        const option = this.customInput.value.trim();
        if (option && !this.options.includes(option) && !this.eliminated.includes(option)) {
            this.options.push(option);
            this.updateOptionsList();
            this.drawWheel();
            this.updateGameInfo();
            this.customInput.value = '';
            
            // Show success message
            this.showPopup('Option Added!', `"${option}" has been added to the wheel!`);
        }
    }
    
    removeOption(index) {
        const option = this.options[index];
        this.options.splice(index, 1);
        this.updateOptionsList();
        this.drawWheel();
        this.updateGameInfo();
        
        // Show removal message
        this.showPopup('Option Removed!', `"${option}" has been removed from the wheel!`);
    }
    
    updateOptionsList() {
        this.optionsList.innerHTML = '';
        this.options.forEach((option, index) => {
            const div = document.createElement('div');
            div.className = 'option-item';
            div.innerHTML = `
                <span>${option}</span>
                <button class="remove-option" onclick="wheel.removeOption(${index})">×</button>
            `;
            this.optionsList.appendChild(div);
        });
    }
    
    updateGameInfo() {
        // Update counts
        this.remainingCount.textContent = this.options.length;
        this.eliminatedCount.textContent = this.eliminated.length;
        
        // Update remaining options
        this.remainingOptions.innerHTML = '';
        this.options.forEach(option => {
            const span = document.createElement('span');
            span.className = 'option-tag';
            span.textContent = option;
            this.remainingOptions.appendChild(span);
        });
        
        // Update eliminated options
        this.eliminatedOptions.innerHTML = '';
        this.eliminated.forEach(option => {
            const span = document.createElement('span');
            span.className = 'option-tag';
            span.textContent = option;
            this.eliminatedOptions.appendChild(span);
        });
    }
    
    loadDefaultOptions() {
        this.options = ['Option 1', 'Option 2', 'Option 3', 'Option 4', 'Option 5', 'Option 6'];
        this.eliminated = [];
        this.updateOptionsList();
        this.updateGameInfo();
    }
    
    loadPreset(presetName) {
        if (this.presets[presetName]) {
            this.options = [...this.presets[presetName]];
            this.eliminated = [];
            this.updateOptionsList();
            this.drawWheel();
            this.updateGameInfo();
            
            // Show preset loaded message
            this.showPopup('Preset Loaded!', `${this.options.length} options loaded from "${presetName.replace('-', ' ')}" preset!`);
        }
    }
    
    clearAllOptions() {
        this.options = [];
        this.eliminated = [];
        this.updateOptionsList();
        this.drawWheel();
        this.updateGameInfo();
        
        // Show clear message
        this.showPopup('All Cleared!', 'All options have been removed from the wheel!');
    }
    
    resetGame() {
        const totalOptions = this.options.length + this.eliminated.length;
        this.options = [...this.options, ...this.eliminated];
        this.eliminated = [];
        this.updateOptionsList();
        this.drawWheel();
        this.updateGameInfo();
        this.resultText.textContent = 'Game reset! Spin to start again!';
        
        // Show reset message
        this.showPopup('Game Reset!', `${totalOptions} options are back in the game!`);
    }
    
    drawWheel() {
        const { width, height } = this.canvas;
        const centerX = width / 2;
        const centerY = height / 2;
        const radius = Math.min(width, height) / 2 - 10;
        
        this.ctx.clearRect(0, 0, width, height);
        
        if (this.options.length === 0) {
            this.ctx.fillStyle = '#f0f0f0';
            this.ctx.beginPath();
            this.ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
            this.ctx.fill();
            
            this.ctx.fillStyle = '#666';
            this.ctx.font = '16px Arial';
            this.ctx.textAlign = 'center';
            this.ctx.fillText('Add options to spin!', centerX, centerY);
            return;
        }
        
        const sliceAngle = (2 * Math.PI) / this.options.length;
        
        this.options.forEach((option, index) => {
            const startAngle = index * sliceAngle;
            const endAngle = (index + 1) * sliceAngle;
            
            // Draw slice
            this.ctx.beginPath();
            this.ctx.moveTo(centerX, centerY);
            this.ctx.arc(centerX, centerY, radius, startAngle, endAngle);
            this.ctx.closePath();
            
            this.ctx.fillStyle = this.colors[index % this.colors.length];
            this.ctx.fill();
            this.ctx.stroke();
            
            // Draw text
            this.ctx.save();
            this.ctx.translate(centerX, centerY);
            this.ctx.rotate(startAngle + sliceAngle / 2);
            this.ctx.textAlign = 'right';
            this.ctx.fillStyle = 'white';
            this.ctx.font = '14px Arial';
            
            // Truncate long text
            const maxTextLength = 15;
            const displayText = option.length > maxTextLength 
                ? option.substring(0, maxTextLength - 3) + '...' 
                : option;
                
            this.ctx.fillText(displayText, radius - 20, 5);
            this.ctx.restore();
        });
        
        // Draw center circle
        this.ctx.fillStyle = 'white';
        this.ctx.beginPath();
        this.ctx.arc(centerX, centerY, 20, 0, 2 * Math.PI);
        this.ctx.fill();
        this.ctx.stroke();
    }
    
    spinWheel() {
        if (this.isSpinning || this.options.length === 0) return;
        
        this.isSpinning = true;
        this.spinBtn.disabled = true;
        this.resultText.textContent = 'Spinning...';
        
        const spins = 5 + Math.random() * 5; // 5-10 full spins
        const extraRotation = Math.random() * 2 * Math.PI; // Random final position
        const totalRotation = spins * 2 * Math.PI + extraRotation;
        
        const startTime = Date.now();
        const duration = 4000; // 4 seconds
        
        const animate = () => {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            // Easing function for smooth deceleration
            const easeOut = 1 - Math.pow(1 - progress, 3);
            
            this.rotation = easeOut * totalRotation;
            this.drawRotatedWheel();
            
            if (progress < 1) {
                requestAnimationFrame(animate);
            } else {
                this.finishSpin();
            }
        };
        
        animate();
    }
    
    drawRotatedWheel() {
        const { width, height } = this.canvas;
        this.ctx.clearRect(0, 0, width, height);
        
        this.ctx.save();
        this.ctx.translate(width / 2, height / 2);
        this.ctx.rotate(this.rotation);
        this.ctx.translate(-width / 2, -height / 2);
        
        this.drawWheel();
        
        this.ctx.restore();
    }
    
    finishSpin() {
        this.isSpinning = false;
        this.spinBtn.disabled = false;
        
        const normalizedRotation = this.rotation % (2 * Math.PI);
        const sliceAngle = (2 * Math.PI) / this.options.length;
        
        // Calculate winning slice (reverse because wheel rotates clockwise but canvas coordinates are counter-clockwise)
        let winningIndex = this.options.length - 1 - Math.floor(normalizedRotation / sliceAngle);
        winningIndex = winningIndex % this.options.length;
        if (winningIndex < 0) winningIndex += this.options.length;
        
        const winningOption = this.options[winningIndex];
        
        // Remove winning option and add to eliminated
        this.options.splice(winningIndex, 1);
        this.eliminated.push(winningOption);
        
        this.resultText.textContent = `🎉 ${winningOption} 🎉`;
        this.updateOptionsList();
        this.updateGameInfo();
        
        // Show popup notification
        const messages = [
            `"${winningOption}" has been selected and eliminated!`,
            `The wheel chose "${winningOption}"!`,
            `Congratulations! "${winningOption}" is the winner!`,
            `"${winningOption}" has been picked!`,
            `And the result is... "${winningOption}"!`
        ];
        const randomMessage = messages[Math.floor(Math.random() * messages.length)];
        this.showPopup('Option Selected!', randomMessage);
        
        // Celebration effect
        this.resultText.style.transform = 'scale(1.1)';
        this.resultText.style.color = '#FF6B6B';
        setTimeout(() => {
            this.resultText.style.transform = 'scale(1)';
            this.resultText.style.color = '#333';
        }, 500);
        
        // Check if game is over
        if (this.options.length === 0) {
            setTimeout(() => {
                this.resultText.textContent = '🎊 All options eliminated! Game Over! 🎊';
                this.showPopup('Game Over!', 'All options have been eliminated! Click "Reset Game" to play again!');
            }, 1000);
        }
        
        // Redraw wheel with remaining options
        this.drawWheel();
    }
}

// Initialize the wheel when the page loads
const wheel = new SpinWheel();