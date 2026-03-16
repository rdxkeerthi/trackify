import { Storage } from './modules/storage.js';
import { UIManager } from './modules/ui.js';
import { StateManager } from './modules/state.js';
import { ExcelParser } from './modules/parser.js';
import { defaultData } from './modules/defaultData.js';

class App {
    constructor() {
        this.storage = new Storage();
        this.state = new StateManager(this.storage);
        this.ui = new UIManager(this.state);
        this.parser = new ExcelParser();

        this.init();
    }

    init() {
        this.bindEvents();

        // Check if data exists
        if (!this.state.hasData()) {
            // Auto-load default data
            if (defaultData && defaultData.courses && defaultData.courses.length > 0) {
                console.log('Loading default curriculum...');
                this.state.importData(defaultData);
                // No toast needed on initial load to keep it clean, or maybe a subtle one?
                // this.ui.showToast('Curriculum loaded', 'success'); 
            }
        }

        // Always go to dashboard or render initial state
        this.ui.renderInitialState();
        this.ui.navigateTo('dashboard');
    }

    bindEvents() {
        // Navigation
        document.querySelectorAll('.nav-item').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const view = e.currentTarget.dataset.view;
                this.ui.navigateTo(view);
            });
        });

        // Event delegation for dynamic content
        document.getElementById('app-root').addEventListener('click', this.handleGlobalClicks.bind(this));
        document.getElementById('app-root').addEventListener('change', this.handleGlobalChanges.bind(this)); // For checkboxes

        // Drag and Drop for Upload
        const appRoot = document.getElementById('app-root');

        appRoot.addEventListener('dragover', (e) => {
            if (e.target.closest('.upload-container')) {
                e.preventDefault();
                e.target.closest('.upload-container').classList.add('drag-active');
            }
        });

        appRoot.addEventListener('dragleave', (e) => {
            if (e.target.closest('.upload-container')) {
                e.target.closest('.upload-container').classList.remove('drag-active');
            }
        });

        appRoot.addEventListener('drop', (e) => {
            if (e.target.closest('.upload-container')) {
                e.preventDefault();
                const container = e.target.closest('.upload-container');
                container.classList.remove('drag-active');

                const file = e.dataTransfer.files[0];
                this.handleFileUpload(file);
            }
        });
    }

    async handleFileUpload(file) {
        if (!file || !file.name.endsWith('.xlsx')) {
            alert('Please upload a valid Excel (.xlsx) file.');
            return;
        }

        try {
            const data = await this.parser.parse(file);
            this.state.importData(data);
            this.ui.showToast('Data imported successfully!', 'success');
            this.ui.navigateTo('dashboard');
        } catch (error) {
            console.error(error);
            alert('Error parsing file: ' + error.message);
        }
    }

    handleGlobalClicks(e) {
        // Reset Data
        if (e.target.closest('#reset-btn')) {
            if (confirm('Are you sure you want to reset all progress?')) {
                this.state.resetProgress();
                this.ui.renderCurrentView();
            }
        }

        // Manual File Input trigger
        if (e.target.closest('.upload-container')) {
            const input = document.getElementById('file-upload-input');
            if (input) input.click();
        }
    }

    handleGlobalChanges(e) {
        // File Input Change
        if (e.target.id === 'file-upload-input') {
            const file = e.target.files[0];
            this.handleFileUpload(file);
        }

        // Course Checkbox
        if (e.target.classList.contains('course-checkbox')) {
            const courseCode = e.target.dataset.code;
            const isChecked = e.target.checked;
            this.state.toggleCourseCompletion(courseCode, isChecked);
            this.ui.updateDashboardStats(); // Optimistic update
        }
    }
}

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
    window.app = new App();
});
