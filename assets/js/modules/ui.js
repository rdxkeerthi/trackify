import { Analytics } from './analytics.js';

export class UIManager {
    constructor(stateManager) {
        this.state = stateManager;
        this.analytics = new Analytics();
        this.root = document.getElementById('app-root');
        this.currentView = 'dashboard';
    }

    renderInitialState() {
        this.updateHeaderStats();
    }

    navigateTo(view) {
        this.currentView = view;

        // Update Sidebar Active State
        document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));
        const activeNav = document.querySelector(`.nav-item[data-view="${view}"]`);
        if (activeNav) activeNav.classList.add('active');

        this.renderCurrentView();
    }

    renderCurrentView() {
        this.root.innerHTML = ''; // Clear Content

        switch (this.currentView) {
            case 'dashboard':
                this.renderDashboard();
                break;
            case 'courses':
                this.renderCourses();
                break;
            case 'remaining':
                this.renderRemaining();
                break;
            case 'semester':
                this.renderSemester();
                break;
            case 'upload':
                this.renderUpload();
                break;
            case 'settings':
                this.renderSettings();
                break;
            default:
                this.renderDashboard();
        }
    }

    updateHeaderStats() {
        const stats = this.state.getStats();
        const earnedEl = document.getElementById('total-credits-value');
        const requiredEl = document.getElementById('total-required-value');

        if (earnedEl) earnedEl.textContent = stats.totalEarned;
        if (requiredEl) requiredEl.textContent = stats.totalRequired;
    }

    renderDashboard() {
        document.getElementById('page-title').textContent = 'Dashboard';
        document.getElementById('page-subtitle').textContent = 'Overview of your academic progress';

        if (!this.state.hasData()) {
            this.root.innerHTML = `<div class="card" style="text-align:center;padding:3rem;"><i class="fa-solid fa-database" style="font-size:3rem;color:var(--text-muted);display:block;margin-bottom:1rem;"></i><p style="color:var(--text-muted);">No data loaded. Go to <strong>Upload Data</strong> to import your curriculum.</p></div>`;
            return;
        }

        const stats = this.state.getStats();
        const totalCourses = this.state.state.courses.length;
        const completedCount = this.state.state.completedCourses.size;
        const remainingCredits = stats.totalRequired - stats.totalEarned;

        // ── Hero stats strip ──
        const hero = document.createElement('div');
        hero.className = 'dashboard-grid';
        hero.style.marginBottom = '2rem';
        hero.innerHTML = `
            <div class="card val-card" style="border-top:3px solid var(--primary);">
                <div class="val-label">Overall Progress</div>
                <div class="val-value" style="color:var(--primary);">${stats.progress.toFixed(1)}%</div>
                <div class="progress-bar-bg" style="height:6px;margin-top:0.75rem;">
                    <div class="progress-bar-fill" style="width:${Math.min(100, stats.progress)}%;"></div>
                </div>
            </div>
            <div class="card val-card" style="border-top:3px solid var(--secondary);">
                <div class="val-label">Credits Earned</div>
                <div class="val-value" style="color:var(--secondary);">${stats.totalEarned}
                    <span style="font-size:0.45em;color:var(--text-muted);"> / ${stats.totalRequired}</span>
                </div>
                <div style="font-size:0.78rem;color:var(--text-muted);margin-top:0.5rem;">${remainingCredits} credits remaining</div>
            </div>
            <div class="card val-card" style="border-top:3px solid #f97316;">
                <div class="val-label">Courses Done</div>
                <div class="val-value" style="color:#f97316;">${completedCount}
                    <span style="font-size:0.45em;color:var(--text-muted);"> / ${totalCourses}</span>
                </div>
                <div style="font-size:0.78rem;color:var(--text-muted);margin-top:0.5rem;">${totalCourses - completedCount} courses pending</div>
            </div>
        `;
        this.root.appendChild(hero);

        // ── Sector summary table ──
        const tableCard = document.createElement('div');
        tableCard.className = 'card';
        tableCard.style.overflowX = 'auto';

        const rows = Object.entries(stats.categories).map(([cat, d]) => {
            const color = d.remaining === 0 ? 'var(--secondary)' : d.progress > 50 ? '#f59e0b' : 'var(--primary)';
            const badge = d.remaining === 0
                ? `<span style="background:var(--secondary)18;color:var(--secondary);padding:0.15rem 0.55rem;border-radius:999px;font-size:0.72rem;font-weight:600;">✓ Done</span>`
                : `<span style="background:var(--primary)18;color:${color};padding:0.15rem 0.55rem;border-radius:999px;font-size:0.72rem;font-weight:600;">${d.remaining} left</span>`;
            return `
            <tr>
                <td style="padding:0.6rem 1rem;white-space:nowrap;">
                    <span style="font-family:var(--font-code);color:var(--primary);font-size:0.85rem;font-weight:700;">${cat}</span>
                    <div style="font-size:0.72rem;color:var(--text-muted);">${this.getCategoryFullName(cat)}</div>
                </td>
                <td style="padding:0.6rem 1rem;text-align:center;">
                    <div style="font-weight:600;">${d.earned}</div>
                    <div style="font-size:0.72rem;color:var(--text-muted);">/ ${d.required}</div>
                </td>
                <td style="padding:0.6rem 1rem;text-align:center;font-weight:600;color:${d.remaining > 0 ? 'var(--accent)' : 'var(--secondary)'}">
                    ${d.remaining}
                </td>
                <td style="padding:0.6rem 1rem;min-width:130px;">
                    <div style="display:flex;align-items:center;gap:0.5rem;">
                        <div class="progress-bar-bg" style="flex:1;height:6px;">
                            <div class="progress-bar-fill" style="width:${d.progress}%;background:${color};"></div>
                        </div>
                        <span style="font-size:0.72rem;color:var(--text-muted);white-space:nowrap;">${d.progress.toFixed(0)}%</span>
                    </div>
                </td>
                <td style="padding:0.6rem 1rem;text-align:center;">${badge}</td>
                <td style="padding:0.6rem 1rem;text-align:center;">
                    <details>
                        <summary style="cursor:pointer;font-size:0.75rem;color:var(--text-muted);list-style:none;">
                            <i class="fa-solid fa-chevron-down" style="font-size:0.65rem;"></i> ${d.completedCourses} done
                        </summary>
                        <div style="padding:0.5rem 0;min-width:260px;">
                            ${this.state.state.courses
                    .filter(c => c.category === cat && this.state.isCourseCompleted(c.code))
                    .map(c => `<div style="font-size:0.75rem;padding:0.2rem 0;display:flex;justify-content:space-between;gap:1rem;border-bottom:1px solid rgba(255,255,255,0.04);">
                                    <span style="font-family:var(--font-code);color:var(--primary);">${c.code}</span>
                                    <span style="flex:1;">${c.title}</span>
                                    <span style="color:var(--secondary);">${c.credits}cr</span>
                                </div>`).join('') || '<div style="font-size:0.75rem;color:var(--text-muted);padding:0.3rem 0;">None completed yet</div>'}
                        </div>
                    </details>
                </td>
            </tr>`;
        }).join('');

        tableCard.innerHTML = `
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:1rem;">
                <span style="font-weight:600;font-size:1rem;">Sector-wise Progress</span>
                <span style="font-size:0.8rem;color:var(--text-muted);">R2019 Curriculum</span>
            </div>
            <table style="width:100%;border-collapse:collapse;">
                <thead>
                    <tr style="border-bottom:1px solid var(--border);font-size:0.75rem;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.05em;">
                        <th style="padding:0.5rem 1rem;text-align:left;">Sector</th>
                        <th style="padding:0.5rem 1rem;text-align:center;">Earned</th>
                        <th style="padding:0.5rem 1rem;text-align:center;">Remaining</th>
                        <th style="padding:0.5rem 1rem;text-align:left;">Progress</th>
                        <th style="padding:0.5rem 1rem;text-align:center;">Status</th>
                        <th style="padding:0.5rem 1rem;text-align:center;">Completed</th>
                    </tr>
                </thead>
                <tbody>${rows}</tbody>
            </table>
        `;
        this.root.appendChild(tableCard);
    }

    renderCourses() {
        document.getElementById('page-title').textContent = 'Course List';
        document.getElementById('page-subtitle').textContent = 'Manage your completed courses';

        if (!this.state.hasData()) {
            this.root.innerHTML = `<div class="card"><p>No data loaded. Please upload the curriculum file first.</p></div>`;
            return;
        }

        // Search & Add Control
        const controlsContainer = document.createElement('div');
        controlsContainer.style.marginBottom = '1.5rem';
        controlsContainer.style.display = 'flex';
        controlsContainer.style.gap = '1rem';
        controlsContainer.innerHTML = `
            <div style="position:relative; flex:1;">
                <i class="fa-solid fa-magnifying-glass" style="position:absolute; left:1rem; top:50%; transform:translateY(-50%); color:var(--text-muted);"></i>
                <input type="text" id="course-search" placeholder="Search by code or title..."
                style="width:100%; padding:0.75rem 1rem 0.75rem 2.5rem; background:rgba(30,41,59,0.7); border:1px solid var(--border); border-radius:var(--radius-md); color:var(--text-main); font-family:var(--font-main);">
            </div>
            <button id="add-course-btn" class="btn btn-primary">
                <i class="fa-solid fa-plus"></i> Add Course
            </button>
            `;
        this.root.appendChild(controlsContainer);

        // Add Course Modal (Hidden by default)
        const modal = document.createElement('div');
        modal.id = 'add-course-modal';
        modal.style.display = 'none';
        modal.style.position = 'fixed';
        modal.style.top = '0';
        modal.style.left = '0';
        modal.style.width = '100%';
        modal.style.height = '100%';
        modal.style.background = 'rgba(0,0,0,0.7)';
        modal.style.zIndex = '1000';
        modal.style.justifyContent = 'center';
        modal.style.alignItems = 'center';
        modal.innerHTML = `
            <div class="card" style="width:400px; padding:2rem;">
                <h3 id="modal-title" style="margin-bottom:1.5rem;">Add / Edit Course</h3>
                <form id="add-course-form" style="display:flex; flex-direction:column; gap:1rem;">
                    <div>
                        <label style="display:block; margin-bottom:0.5rem; font-size:0.9rem;">Course Code</label>
                        <input type="text" name="code" required style="width:100%; padding:0.5rem; background:var(--bg-dark); border:1px solid var(--border); color:white; border-radius:4px;">
                    </div>
                    <div>
                        <label style="display:block; margin-bottom:0.5rem; font-size:0.9rem;">Course Title</label>
                        <input type="text" name="title" required style="width:100%; padding:0.5rem; background:var(--bg-dark); border:1px solid var(--border); color:white; border-radius:4px;">
                    </div>
                    <div>
                        <label style="display:block; margin-bottom:0.5rem; font-size:0.9rem;">Credits</label>
                        <input type="number" name="credits" step="0.5" required style="width:100%; padding:0.5rem; background:var(--bg-dark); border:1px solid var(--border); color:white; border-radius:4px;">
                    </div>
                    <div>
                        <label style="display:block; margin-bottom:0.5rem; font-size:0.9rem;">Category</label>
                        <select name="category" style="width:100%; padding:0.5rem; background:var(--bg-dark); border:1px solid var(--border); color:white; border-radius:4px;">
                            ${this.state.state.sectors
                .filter(s => s.category && s.category.toUpperCase() !== 'TOTAL')
                .map(s => `<option value="${s.category}">${s.category} - ${this.getCategoryFullName(s.category)}</option>`).join('') || '<option value="OE">OE</option><option value="PE">PE</option>'}
                        </select>
                    </div>
                    <div style="display:flex; gap:1rem; margin-top:1rem;">
                        <button type="submit" class="btn btn-primary" style="flex:1;">Save</button>
                        <button type="button" id="close-modal-btn" class="btn btn-danger" style="flex:1;">Cancel</button>
                    </div>
                </form>
            </div>
        `;
        document.body.appendChild(modal);

        // Modal Logic
        const toggleModal = (show) => {
            modal.style.display = show ? 'flex' : 'none';
        }

        // Open modal for Add
        document.getElementById('add-course-btn').addEventListener('click', () => {
            const form = document.getElementById('add-course-form');
            form.reset();
            form.elements['code'].readOnly = false;
            document.getElementById('modal-title').textContent = 'Add New Course';
            toggleModal(true);
        });
        document.getElementById('close-modal-btn').addEventListener('click', () => toggleModal(false));

        document.getElementById('add-course-form').addEventListener('submit', (e) => {
            e.preventDefault();
            const formData = new FormData(e.target);
            const newCourse = {
                code: formData.get('code'),
                title: formData.get('title'),
                credits: parseFloat(formData.get('credits')),
                category: formData.get('category'),
                prerequisite: '',
                isCore: false
            };

            this.state.addCustomCourse(newCourse);
            // Auto-mark as completed? Maybe. User said "update it manually and make it complete".
            this.state.toggleCourseCompletion(newCourse.code, true);
            this.showToast('Course added and marked completed!', 'success');
            toggleModal(false);
            this.renderCourses(); // Re-render
            this.updateHeaderStats();
        });


        const container = document.createElement('div');
        container.className = 'course-list';
        this.root.appendChild(container);

        const renderFilteredCourses = (query = '') => {
            container.innerHTML = '';
            const groupedCourses = this.state.getCoursesByCategory();
            const lowerQuery = query.toLowerCase();
            let hasResults = false;

            Object.keys(groupedCourses).forEach(cat => {
                const courses = groupedCourses[cat].filter(c =>
                    c.code.toLowerCase().includes(lowerQuery) ||
                    c.title.toLowerCase().includes(lowerQuery)
                );

                if (courses.length > 0) {
                    hasResults = true;
                    // ... existing render logic ...
                    const groupHeader = document.createElement('h3');
                    groupHeader.textContent = `${cat} - ${this.getCategoryFullName(cat)} `;
                    groupHeader.style.marginTop = '1.5rem';
                    groupHeader.style.marginBottom = '0.75rem';
                    groupHeader.style.color = 'var(--primary)';
                    container.appendChild(groupHeader);

                    courses.forEach(course => {
                        const isChecked = this.state.isCourseCompleted(course.code);
                        const el = document.createElement('div');
                        el.className = 'course-item';
                        el.style.animation = 'fadeIn 0.3s ease-out';
                        el.innerHTML = `
                            <div class="course-info">
                                <label class="checkbox-wrapper">
                                    <input type="checkbox" class="course-checkbox" data-code="${course.code}" ${isChecked ? 'checked' : ''}>
                                    <div class="checkmark"></div>
                                </label>
                                <div>
                                    <div style="display:flex; align-items:center; gap:0.5rem;">
                                        <span class="course-code">${course.code}</span>
                                        <span class="course-title">${course.title}</span>
                                    </div>
                                    <div style="font-size:0.8rem; color:var(--text-muted); margin-top:0.25rem;">
                                        ${course.prerequisite ? 'Prereq: ' + course.prerequisite : 'No Prerequisites'}
                                    </div>
                                </div>
                            </div>
                            <div style="display:flex; flex-direction:column; align-items:flex-end; gap:0.5rem;">
                                <span class="course-credits">${course.credits} Credits</span>
                                <div style="display:flex; gap:0.5rem;">
                                    <button class="toggle-ongoing-btn" data-code="${course.code}" title="${this.state.isCourseOngoing(course.code) ? 'Remove from semester' : 'Mark as ongoing this semester'}"
                                        style="font-size:0.8rem; background:none; border:none; cursor:pointer;
                                               color:${this.state.isCourseOngoing(course.code) ? '#f97316' : 'var(--text-muted)'};
                                               padding:0.1rem 0.3rem;">
                                        <i class="fa-solid fa-fire"></i>
                                    </button>
                                    <button class="btn-icon edit-course-btn" data-code="${course.code}" style="font-size:0.8rem; color:var(--text-muted); background:none; border:none; cursor:pointer;">
                                        <i class="fa-solid fa-pen-to-square"></i> Edit
                                    </button>
                                </div>
                            </div>
                        `;
                        container.appendChild(el);
                    });
                }
            });

            if (!hasResults) {
                container.innerHTML = `<p style="text-align:center; color:var(--text-muted); margin-top:2rem;">No courses found matching "${query}"</p>`;
            }
        };

        // Initial Render
        renderFilteredCourses();

        // Event Listener for Search
        document.getElementById('course-search').addEventListener('input', (e) => {
            renderFilteredCourses(e.target.value);
        });

        // Event Delegation for Edit + Ongoing Toggle Buttons
        container.addEventListener('click', (e) => {
            // -- Edit button --
            const editBtn = e.target.closest('.edit-course-btn');
            if (editBtn) {
                const code = editBtn.dataset.code;
                const course = this.state.state.courses.find(c => c.code === code);
                if (course) {
                    const form = document.getElementById('add-course-form');
                    form.elements['code'].value = course.code;
                    form.elements['code'].readOnly = true;
                    form.elements['title'].value = course.title;
                    form.elements['credits'].value = course.credits;
                    form.elements['category'].value = course.category;
                    document.getElementById('modal-title').textContent = 'Edit Course';
                    toggleModal(true);
                }
            }

            // -- Ongoing toggle button --
            const ongoingBtn = e.target.closest('.toggle-ongoing-btn');
            if (ongoingBtn) {
                const code = ongoingBtn.dataset.code;
                const isNowOngoing = !this.state.isCourseOngoing(code);
                this.state.toggleCourseOngoing(code, isNowOngoing);
                // Update button appearance in-place without full re-render
                ongoingBtn.style.color = isNowOngoing ? '#f97316' : 'var(--text-muted)';
                ongoingBtn.title = isNowOngoing ? 'Remove from semester' : 'Mark as ongoing this semester';
                this.showToast(
                    isNowOngoing ? 'Added to this semester 🔥' : 'Removed from semester',
                    isNowOngoing ? 'success' : 'info'
                );
            }
        });

        // Add button opens empty form for new course
        document.getElementById('add-course-btn').addEventListener('click', () => {
            const form = document.getElementById('add-course-form');
            form.reset();
            form.elements['code'].readOnly = false;
            document.getElementById('modal-title').textContent = 'Add Manual Course';
            toggleModal(true);
        });
    }

    renderRemaining() {
        document.getElementById('page-title').textContent = 'Remaining Courses';
        document.getElementById('page-subtitle').textContent = 'Sector-wise pending courses and credits needed to graduate';

        if (!this.state.hasData()) {
            this.root.innerHTML = `<div class="card"><p>No data loaded. Please upload the curriculum file first.</p></div>`;
            return;
        }

        const stats = this.state.getStats();
        const groupedCourses = this.state.getCoursesByCategory();
        const totalRemaining = this.state.state.courses.filter(c => !this.state.isCourseCompleted(c.code)).length;
        const totalRemainingCredits = Object.values(stats.categories).reduce((s, c) => s + c.remaining, 0);
        const totalRequired = stats.totalRequired;

        // ── Hero banner ──
        const bannerEl = document.createElement('div');
        bannerEl.className = 'card';
        bannerEl.style.cssText = 'margin-bottom:1.5rem;background:linear-gradient(135deg,rgba(99,102,241,0.15),rgba(16,185,129,0.08));border:1px solid rgba(99,102,241,0.25);';
        bannerEl.innerHTML = `
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:1.5rem;">
                <div>
                    <div style="font-size:0.8rem;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.07em;margin-bottom:0.4rem;">Credits Required to Graduate</div>
                    <div style="font-size:2.4rem;font-weight:800;color:var(--primary);line-height:1;">${totalRemainingCredits}
                        <span style="font-size:1rem;color:var(--text-muted);font-weight:400;"> / ${totalRequired} total</span>
                    </div>
                    <div style="margin-top:0.75rem;">
                        <div class="progress-bar-bg" style="height:8px;width:260px;max-width:100%;">
                            <div class="progress-bar-fill" style="width:${Math.min(100, stats.progress)}%;"></div>
                        </div>
                        <div style="font-size:0.75rem;color:var(--text-muted);margin-top:0.3rem;">${stats.progress.toFixed(1)}% complete</div>
                    </div>
                </div>
                <div style="display:flex;gap:2rem;flex-wrap:wrap;">
                    <div style="text-align:center;">
                        <div style="font-size:1.8rem;font-weight:700;color:#f97316;">${totalRemaining}</div>
                        <div style="font-size:0.72rem;color:var(--text-muted);text-transform:uppercase;">Courses Left</div>
                    </div>
                    <div style="text-align:center;">
                        <div style="font-size:1.8rem;font-weight:700;color:var(--secondary);">${this.state.state.completedCourses.size}</div>
                        <div style="font-size:0.72rem;color:var(--text-muted);text-transform:uppercase;">Completed</div>
                    </div>
                    <div style="text-align:center;">
                        <div style="font-size:1.8rem;font-weight:700;">${this.state.state.courses.length}</div>
                        <div style="font-size:0.72rem;color:var(--text-muted);text-transform:uppercase;">Total</div>
                    </div>
                </div>
            </div>
        `;
        this.root.appendChild(bannerEl);

        // ── Sector summary table card ──
        const summaryCard = document.createElement('div');
        summaryCard.className = 'card';
        summaryCard.style.overflowX = 'auto';
        summaryCard.style.marginBottom = '1.5rem';

        const summaryRows = Object.entries(stats.categories).map(([cat, d]) => {
            const pendingCount = (groupedCourses[cat] || []).filter(c => !this.state.isCourseCompleted(c.code)).length;
            const color = d.remaining === 0 ? 'var(--secondary)' : d.progress > 50 ? '#f59e0b' : 'var(--primary)';
            return `
            <tr style="border-bottom:1px solid rgba(255,255,255,0.05);">
                <td style="padding:0.7rem 1rem;white-space:nowrap;">
                    <span style="font-family:var(--font-code);font-size:0.85rem;font-weight:700;background:var(--bg-hover);padding:0.2rem 0.5rem;border-radius:4px;color:var(--primary);">${cat}</span>
                    <span style="font-size:0.8rem;color:var(--text-muted);margin-left:0.5rem;">${this.getCategoryFullName(cat)}</span>
                </td>
                <td style="padding:0.7rem 1rem;text-align:center;font-size:0.9rem;">${d.required}</td>
                <td style="padding:0.7rem 1rem;text-align:center;font-size:0.9rem;color:var(--secondary);font-weight:600;">${d.earned}</td>
                <td style="padding:0.7rem 1rem;text-align:center;font-size:0.9rem;font-weight:700;color:${d.remaining > 0 ? 'var(--accent)' : 'var(--secondary)'}">${d.remaining}</td>
                <td style="padding:0.7rem 1rem;min-width:140px;">
                    <div style="display:flex;align-items:center;gap:0.5rem;">
                        <div class="progress-bar-bg" style="flex:1;height:7px;">
                            <div class="progress-bar-fill" style="width:${d.progress}%;background:${color};"></div>
                        </div>
                        <span style="font-size:0.73rem;color:var(--text-muted);white-space:nowrap;">${d.progress.toFixed(0)}%</span>
                    </div>
                </td>
                <td style="padding:0.7rem 1rem;text-align:center;">
                    <span style="font-size:0.78rem;font-weight:600;color:${color};">${pendingCount} course${pendingCount !== 1 ? 's' : ''}</span>
                </td>
            </tr>`;
        }).join('');

        summaryCard.innerHTML = `
            <div style="font-weight:600;font-size:0.95rem;margin-bottom:1rem;display:flex;align-items:center;gap:0.5rem;">
                <i class="fa-solid fa-table-list" style="color:var(--primary);"></i> Sector Summary
            </div>
            <table style="width:100%;border-collapse:collapse;font-size:0.88rem;">
                <thead>
                    <tr style="font-size:0.72rem;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.06em;">
                        <th style="padding:0.5rem 1rem;text-align:left;">Sector</th>
                        <th style="padding:0.5rem 1rem;text-align:center;">Required</th>
                        <th style="padding:0.5rem 1rem;text-align:center;">Earned</th>
                        <th style="padding:0.5rem 1rem;text-align:center;">Remaining</th>
                        <th style="padding:0.5rem 1rem;text-align:left;">Progress</th>
                        <th style="padding:0.5rem 1rem;text-align:center;">Pending Courses</th>
                    </tr>
                </thead>
                <tbody>${summaryRows}</tbody>
            </table>
        `;
        this.root.appendChild(summaryCard);

        // ── Per-sector collapsible course lists ──
        const sectorsWrap = document.createElement('div');
        sectorsWrap.style.cssText = 'display:flex;flex-direction:column;gap:1rem;';

        Object.keys(groupedCourses).forEach(cat => {
            const allInSector = groupedCourses[cat];
            const pending = allInSector.filter(c => !this.state.isCourseCompleted(c.code));
            const catStats = stats.categories[cat] || { required: 0, earned: 0, remaining: 0, progress: 0 };
            const isComplete = catStats.remaining === 0;
            const statusColor = isComplete ? 'var(--secondary)' : catStats.progress > 50 ? '#f59e0b' : 'var(--primary)';

            if (pending.length === 0 && isComplete) {
                // Render a compact done-row for completed sectors
                const doneCard = document.createElement('div');
                doneCard.className = 'card';
                doneCard.style.cssText = 'display:flex;justify-content:space-between;align-items:center;padding:0.75rem 1.25rem;opacity:0.6;';
                doneCard.innerHTML = `
                    <div style="display:flex;align-items:center;gap:0.75rem;">
                        <i class="fa-solid fa-circle-check" style="color:var(--secondary);"></i>
                        <span style="font-family:var(--font-code);color:var(--secondary);font-weight:600;">${cat}</span>
                        <span style="font-size:0.85rem;color:var(--text-muted);">${this.getCategoryFullName(cat)}</span>
                    </div>
                    <span style="font-size:0.8rem;color:var(--secondary);font-weight:600;">All ${allInSector.length} courses completed · ${catStats.earned} credits</span>
                `;
                sectorsWrap.appendChild(doneCard);
                return;
            }

            const card = document.createElement('div');
            card.className = 'card';

            const courseTable = pending.map(c => `
                <tr style="border-bottom:1px solid rgba(255,255,255,0.04);">
                    <td style="padding:0.45rem 0.75rem;">
                        <span style="font-family:var(--font-code);font-size:0.78rem;font-weight:600;color:var(--primary);
                               background:var(--bg-hover);padding:0.1rem 0.4rem;border-radius:3px;">${c.code}</span>
                    </td>
                    <td style="padding:0.45rem 0.75rem;font-size:0.85rem;">${c.title}</td>
                    <td style="padding:0.45rem 0.75rem;font-size:0.78rem;color:var(--text-muted);">${c.prerequisite && c.prerequisite !== '-' ? 'Pre: ' + c.prerequisite : ''}</td>
                    <td style="padding:0.45rem 0.75rem;text-align:right;font-size:0.82rem;font-weight:600;color:var(--text-muted);white-space:nowrap;">${c.credits} cr</td>
                </tr>`).join('');

            card.innerHTML = `
                <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.5rem;margin-bottom:0.75rem;">
                    <div style="display:flex;align-items:center;gap:0.75rem;">
                        <span style="font-family:var(--font-code);font-size:1rem;font-weight:800;color:var(--primary);
                               background:var(--primary)15;padding:0.2rem 0.6rem;border-radius:6px;">${cat}</span>
                        <div>
                            <div style="font-weight:600;font-size:0.9rem;">${this.getCategoryFullName(cat)}</div>
                            <div style="font-size:0.75rem;color:var(--text-muted);">${allInSector.length} total · ${pending.length} pending</div>
                        </div>
                    </div>
                    <span style="padding:0.25rem 0.8rem;border-radius:999px;font-size:0.8rem;font-weight:700;
                           color:${statusColor};border:1px solid ${statusColor}40;background:${statusColor}10;white-space:nowrap;">
                        ${catStats.remaining} cr. needed
                    </span>
                </div>
                <div class="progress-bar-bg" style="height:5px;margin-bottom:0.75rem;">
                    <div class="progress-bar-fill" style="width:${catStats.progress}%;background:${statusColor};"></div>
                </div>
                <details ${pending.length <= 6 ? 'open' : ''}>
                    <summary style="cursor:pointer;font-size:0.82rem;color:var(--text-muted);user-select:none;list-style:none;display:flex;align-items:center;gap:0.4rem;margin-bottom:0.5rem;">
                        <i class="fa-solid fa-angle-right" style="font-size:0.65rem;"></i>
                        ${pending.length} pending course${pending.length !== 1 ? 's' : ''} &bull; ${catStats.earned} / ${catStats.required} credits earned
                    </summary>
                    <div style="overflow-x:auto;">
                        <table style="width:100%;border-collapse:collapse;">
                            <thead>
                                <tr style="font-size:0.7rem;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.05em;">
                                    <th style="padding:0.3rem 0.75rem;text-align:left;">Code</th>
                                    <th style="padding:0.3rem 0.75rem;text-align:left;">Course Title</th>
                                    <th style="padding:0.3rem 0.75rem;text-align:left;">Prerequisite</th>
                                    <th style="padding:0.3rem 0.75rem;text-align:right;">Credits</th>
                                </tr>
                            </thead>
                            <tbody>${courseTable}</tbody>
                        </table>
                    </div>
                </details>
            `;
            sectorsWrap.appendChild(card);
        });

        this.root.appendChild(sectorsWrap);
    }


    renderSemester() {
        document.getElementById('page-title').textContent = 'This Semester';
        document.getElementById('page-subtitle').textContent = 'Courses enrolled this semester with sector-wise progress overview';

        if (!this.state.hasData()) {
            this.root.innerHTML = `<div class="card"><p>No data loaded. Please upload the curriculum file first.</p></div>`;
            return;
        }

        const ongoingCourses = this.state.state.courses.filter(c => this.state.isCourseOngoing(c.code));
        const allCourses = this.state.state.courses;
        const stats = this.state.getStats();

        // Semester-level aggregates
        const semCredits = ongoingCourses.reduce((s, c) => s + c.credits, 0);
        const semDone = ongoingCourses.filter(c => this.state.isCourseCompleted(c.code)).length;
        const semPct = ongoingCourses.length > 0 ? ((semDone / ongoingCourses.length) * 100).toFixed(0) : 0;

        // Overall aggregates
        const totalCompleted = this.state.state.completedCourses.size;
        const totalRemaining = allCourses.filter(c => !this.state.isCourseCompleted(c.code)).length;
        const overallRemCredits = Object.values(stats.categories).reduce((s, c) => s + c.remaining, 0);

        // ── Info hint + Download button bar ──
        const topBar = document.createElement('div');
        topBar.style.cssText = 'display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.75rem;margin-bottom:1.25rem;';
        topBar.innerHTML = `
            <div style="font-size:0.82rem;color:var(--text-muted);display:flex;align-items:center;gap:0.5rem;">
                <i class="fa-solid fa-circle-info" style="color:var(--primary);"></i>
                Go to <strong style="color:var(--text-main);margin:0 0.2rem;">Courses</strong> and click
                <span style="color:#f97316;margin:0 0.2rem;">🔥</span> to add/remove semester courses.
            </div>
            <button id="download-report-btn" style="
                display:flex;align-items:center;gap:0.5rem;
                background:linear-gradient(135deg,var(--primary),#6366f1cc);
                color:#fff;border:none;border-radius:8px;cursor:pointer;
                padding:0.5rem 1.1rem;font-size:0.85rem;font-weight:600;
                box-shadow:0 2px 8px rgba(99,102,241,0.3);transition:opacity 0.2s;">
                <i class="fa-solid fa-file-arrow-down"></i> Download Report
            </button>`;
        this.root.appendChild(topBar);

        // ── Top stats strip ──
        const statsStrip = document.createElement('div');
        statsStrip.className = 'dashboard-grid';
        statsStrip.style.marginBottom = '1.5rem';
        statsStrip.innerHTML = `
        <div class="card val-card" style="border-top:3px solid #f97316;">
            <div class="val-label">Semester Credits</div>
            <div class="val-value" style="color:#f97316;">${semCredits}</div>
            <div style="font-size:0.75rem;color:var(--text-muted);margin-top:0.4rem;">${ongoingCourses.length} course${ongoingCourses.length !== 1 ? 's' : ''} enrolled</div>
        </div>
        <div class="card val-card" style="border-top:3px solid var(--secondary);">
            <div class="val-label">Done This Sem</div>
            <div class="val-value" style="color:var(--secondary);">${semDone}
                <span style="font-size:0.45em;color:var(--text-muted);"> / ${ongoingCourses.length}</span>
            </div>
            <div style="margin-top:0.5rem;">
                <div class="progress-bar-bg" style="height:5px;">
                    <div class="progress-bar-fill" style="width:${semPct}%;"></div>
                </div>
                <div style="font-size:0.72rem;color:var(--text-muted);margin-top:0.25rem;">${semPct}% of semester done</div>
            </div>
        </div>
        <div class="card val-card" style="border-top:3px solid var(--primary);">
            <div class="val-label">Overall Completed</div>
            <div class="val-value" style="color:var(--primary);">${totalCompleted}
                <span style="font-size:0.45em;color:var(--text-muted);"> / ${allCourses.length}</span>
            </div>
            <div style="font-size:0.75rem;color:var(--text-muted);margin-top:0.4rem;">${overallRemCredits} credits still needed</div>
        </div>
        <div class="card val-card" style="border-top:3px solid var(--accent);">
            <div class="val-label">Credits to Graduate</div>
            <div class="val-value" style="color:var(--accent);">${overallRemCredits}</div>
            <div style="font-size:0.75rem;color:var(--text-muted);margin-top:0.4rem;">${totalRemaining} courses pending</div>
        </div>`;
        this.root.appendChild(statsStrip);

        // ── Sector-wise progress table (Dashboard style) ──
        const tableCard = document.createElement('div');
        tableCard.className = 'card';
        tableCard.style.cssText = 'overflow-x:auto;margin-bottom:1.5rem;';

        const tableRows = Object.entries(stats.categories).map(([cat, d]) => {
            const allInSec = allCourses.filter(c => c.category === cat);
            const doneInSec = allInSec.filter(c => this.state.isCourseCompleted(c.code)).length;
            // Semester courses in this sector (not yet completed)
            const semInSec = ongoingCourses.filter(c => c.category === cat);
            const semSecCr = semInSec.reduce((s, c) => s + c.credits, 0);
            const semNotDone = semInSec.filter(c => !this.state.isCourseCompleted(c.code));
            const semNewCr = semNotDone.reduce((s, c) => s + c.credits, 0);
            // Projected values after completing this semester
            const projEarned = d.earned + semNewCr;
            const projRemain = Math.max(0, d.required - projEarned);
            const projPct = d.required > 0 ? Math.min(100, (projEarned / d.required) * 100) : 100;
            const curPct = d.progress;

            const projDone = projRemain === 0;
            const color = projDone ? 'var(--secondary)' : projPct > 50 ? '#f59e0b' : 'var(--primary)';
            const curColor = d.remaining === 0 ? 'var(--secondary)' : d.progress > 50 ? '#f59e0b' : 'var(--primary)';

            // Status badge — projected
            const badge = projDone
                ? `<span style="background:var(--secondary)18;color:var(--secondary);padding:0.15rem 0.55rem;border-radius:999px;font-size:0.72rem;font-weight:600;">✓ Will Complete</span>`
                : d.remaining === 0
                    ? `<span style="background:var(--secondary)18;color:var(--secondary);padding:0.15rem 0.55rem;border-radius:999px;font-size:0.72rem;font-weight:600;">✓ Done</span>`
                    : `<span style="background:${color}18;color:${color};padding:0.15rem 0.55rem;border-radius:999px;font-size:0.72rem;font-weight:600;">${projRemain} cr left</span>`;

            return `
            <tr style="border-bottom:1px solid var(--border);">
                <td style="padding:0.6rem 1rem;white-space:nowrap;">
                    <span style="font-family:var(--font-code);color:var(--primary);font-size:0.85rem;font-weight:700;">${cat}</span>
                    <div style="font-size:0.72rem;color:var(--text-muted);">${this.getCategoryFullName(cat)}</div>
                </td>
                <td style="padding:0.6rem 1rem;text-align:center;">
                    <div style="font-weight:600;">${d.earned}</div>
                    <div style="font-size:0.72rem;color:var(--text-muted);">/ ${d.required}</div>
                </td>
                <td style="padding:0.6rem 1rem;text-align:center;font-weight:700;color:#f97316;">
                    ${semSecCr > 0 ? '+' + semSecCr : '<span style="color:var(--text-muted);font-weight:400;">—</span>'}
                    ${semInSec.length > 0 ? '<div style="font-size:0.68rem;color:var(--text-muted);font-weight:400;">' + semInSec.length + ' course' + (semInSec.length > 1 ? 's' : '') + '</div>' : ''}
                </td>
                <td style="padding:0.6rem 1rem;text-align:center;">
                    <div style="font-weight:700;color:var(--secondary);">${projEarned}</div>
                    <div style="font-size:0.68rem;color:var(--text-muted);">/ ${d.required}</div>
                </td>
                <td style="padding:0.6rem 1rem;text-align:center;font-weight:600;color:${projRemain > 0 ? 'var(--accent)' : 'var(--secondary)'};">
                    ${projRemain}
                </td>
                <td style="padding:0.6rem 1rem;min-width:150px;">
                    <div style="position:relative;">
                        <div class="progress-bar-bg" style="height:8px;">
                            <div style="position:absolute;height:100%;width:${projPct}%;background:${color};opacity:0.25;border-radius:inherit;top:0;left:0;"></div>
                            <div class="progress-bar-fill" style="width:${curPct}%;background:${curColor};position:relative;z-index:1;"></div>
                        </div>
                        <div style="display:flex;justify-content:space-between;margin-top:0.2rem;">
                            <span style="font-size:0.68rem;color:var(--text-muted);">${curPct.toFixed(0)}% now</span>
                            <span style="font-size:0.68rem;color:${color};font-weight:600;">${projPct.toFixed(0)}% after</span>
                        </div>
                    </div>
                </td>
                <td style="padding:0.6rem 1rem;text-align:center;">${badge}</td>
                <td style="padding:0.6rem 1rem;text-align:center;font-size:0.82rem;">
                    <div>${doneInSec} done</div>
                    <div style="font-size:0.72rem;color:#f97316;font-weight:600;">+${semNotDone.length} this sem</div>
                </td>
            </tr>`;
        }).join('');

        tableCard.innerHTML = `
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:1rem;flex-wrap:wrap;gap:0.5rem;">
                <div>
                    <span style="font-weight:600;font-size:1rem;">Sector-wise Progress</span>
                    <span style="font-size:0.75rem;color:#f97316;margin-left:0.5rem;font-weight:600;">+ Semester Projection</span>
                </div>
                <span style="font-size:0.8rem;color:var(--text-muted);">R2019 Curriculum</span>
            </div>
            <table style="width:100%;border-collapse:collapse;">
                <thead>
                    <tr style="border-bottom:2px solid var(--border);font-size:0.72rem;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.05em;">
                        <th style="padding:0.5rem 1rem;text-align:left;">Sector</th>
                        <th style="padding:0.5rem 1rem;text-align:center;">Earned</th>
                        <th style="padding:0.5rem 1rem;text-align:center;color:#f97316;">This Sem</th>
                        <th style="padding:0.5rem 1rem;text-align:center;color:var(--secondary);">After Sem</th>
                        <th style="padding:0.5rem 1rem;text-align:center;">Will Remain</th>
                        <th style="padding:0.5rem 1rem;text-align:left;">Progress</th>
                        <th style="padding:0.5rem 1rem;text-align:center;">Status</th>
                        <th style="padding:0.5rem 1rem;text-align:center;">Completed</th>
                    </tr>
                </thead>
                <tbody>${tableRows}</tbody>
            </table>`;
        this.root.appendChild(tableCard);

        if (ongoingCourses.length === 0) {
            const empty = document.createElement('div');
            empty.className = 'card';
            empty.style.cssText = 'text-align:center;padding:3rem 2rem;';
            empty.innerHTML = `
                <i class="fa-solid fa-calendar-xmark" style="font-size:3rem;color:var(--text-muted);margin-bottom:1rem;display:block;"></i>
                <h3 style="margin:0 0 0.5rem;color:var(--text-main);">No semester courses added yet</h3>
                <p style="color:var(--text-muted);margin:0;">Head over to <strong>Courses</strong> and click the
                <span style="color:#f97316;">🔥</span> icon on courses you're taking this semester.</p>`;
            this.root.appendChild(empty);
        }

        // ── Group semester courses by sector ──
        const bySector = {};
        ongoingCourses.forEach(c => {
            if (!bySector[c.category]) bySector[c.category] = [];
            bySector[c.category].push(c);
        });

        const sectorsWrap = document.createElement('div');
        sectorsWrap.style.cssText = 'display:flex;flex-direction:column;gap:1.25rem;';

        Object.keys(bySector).forEach(cat => {
            const semCourses = bySector[cat];
            const semCatCreds = semCourses.reduce((s, c) => s + c.credits, 0);
            const catStats = stats.categories[cat] || { required: 0, earned: 0, remaining: 0, progress: 0 };
            const allInSector = allCourses.filter(c => c.category === cat);
            const doneInSec = allInSector.filter(c => this.state.isCourseCompleted(c.code)).length;
            const pendingTotal = allInSector.length - doneInSec;
            const sColor = catStats.remaining === 0 ? 'var(--secondary)' : catStats.progress > 50 ? '#f59e0b' : 'var(--primary)';

            const rowsHTML = semCourses.map(c => {
                const done = this.state.isCourseCompleted(c.code);
                return `
                <tr style="border-bottom:1px solid rgba(255,255,255,0.04);">
                    <td style="padding:0.5rem 0.75rem;">
                        <i class="fa-solid ${done ? 'fa-circle-check' : 'fa-circle-dot'}"
                           style="color:${done ? 'var(--secondary)' : '#f97316'};font-size:0.85rem;margin-right:0.4rem;"></i>
                        <span style="font-family:var(--font-code);font-size:0.78rem;font-weight:600;color:var(--primary);
                               background:var(--bg-hover);padding:0.1rem 0.4rem;border-radius:3px;">${c.code}</span>
                    </td>
                    <td style="padding:0.5rem 0.75rem;font-size:0.85rem;opacity:${done ? '0.6' : '1'};">${c.title}
                        ${done ? '<span style="font-size:0.7rem;background:var(--secondary)20;color:var(--secondary);padding:0.1rem 0.4rem;border-radius:4px;margin-left:0.4rem;">Done</span>' : ''}
                    </td>
                    <td style="padding:0.5rem 0.75rem;font-size:0.78rem;color:var(--text-muted);">${c.prerequisite && c.prerequisite !== '-' ? 'Pre: ' + c.prerequisite : ''}</td>
                    <td style="padding:0.5rem 0.75rem;text-align:right;font-size:0.82rem;font-weight:600;color:var(--text-muted);white-space:nowrap;">${c.credits} cr</td>
                    <td style="padding:0.5rem 0.75rem;text-align:center;">
                        <button class="remove-ongoing-btn" data-code="${c.code}" title="Remove from semester"
                            style="background:none;border:none;color:var(--text-muted);cursor:pointer;font-size:0.75rem;
                                   padding:0.2rem 0.45rem;border-radius:4px;transition:color 0.2s;">
                            <i class="fa-solid fa-xmark"></i>
                        </button>
                    </td>
                </tr>`;
            }).join('');

            const card = document.createElement('div');
            card.className = 'card';
            card.innerHTML = `
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.5rem;margin-bottom:0.75rem;">
                <div style="display:flex;align-items:center;gap:0.75rem;">
                    <span style="font-family:var(--font-code);font-size:1rem;font-weight:800;color:var(--primary);
                           background:var(--primary)15;padding:0.2rem 0.6rem;border-radius:6px;">${cat}</span>
                    <div>
                        <div style="font-weight:600;font-size:0.9rem;">${this.getCategoryFullName(cat)}</div>
                        <div style="font-size:0.72rem;color:var(--text-muted);">${semCourses.length} this semester · ${semCatCreds} credits</div>
                    </div>
                </div>
                <span style="font-size:0.78rem;font-weight:600;padding:0.2rem 0.7rem;border-radius:999px;
                       color:${sColor};border:1px solid ${sColor}40;background:${sColor}10;white-space:nowrap;">
                    ${catStats.remaining > 0 ? catStats.remaining + ' cr. still needed' : '✓ Sector done'}
                </span>
            </div>

            <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:0.5rem;margin-bottom:0.9rem;
                        background:var(--bg-hover);border-radius:var(--radius-sm);padding:0.6rem 0.75rem;font-size:0.8rem;">
                <div style="text-align:center;">
                    <div style="font-weight:700;color:var(--secondary);">${catStats.earned}</div>
                    <div style="color:var(--text-muted);font-size:0.68rem;text-transform:uppercase;letter-spacing:0.04em;">Earned</div>
                </div>
                <div style="text-align:center;">
                    <div style="font-weight:700;">${catStats.required}</div>
                    <div style="color:var(--text-muted);font-size:0.68rem;text-transform:uppercase;letter-spacing:0.04em;">Required</div>
                </div>
                <div style="text-align:center;">
                    <div style="font-weight:700;color:${catStats.remaining > 0 ? 'var(--accent)' : 'var(--secondary)'};">${catStats.remaining}</div>
                    <div style="color:var(--text-muted);font-size:0.68rem;text-transform:uppercase;letter-spacing:0.04em;">Cr. Left</div>
                </div>
                <div style="text-align:center;">
                    <div style="font-weight:700;">${doneInSec} / ${allInSector.length}</div>
                    <div style="color:var(--text-muted);font-size:0.68rem;text-transform:uppercase;letter-spacing:0.04em;">Courses Done</div>
                </div>
            </div>
            <div class="progress-bar-bg" style="height:5px;margin-bottom:0.9rem;">
                <div class="progress-bar-fill" style="width:${catStats.progress}%;background:${sColor};"></div>
            </div>

            <div style="overflow-x:auto;">
                <table style="width:100%;border-collapse:collapse;">
                    <thead>
                        <tr style="font-size:0.7rem;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.05em;">
                            <th style="padding:0.3rem 0.75rem;text-align:left;">Code</th>
                            <th style="padding:0.3rem 0.75rem;text-align:left;">Course Title</th>
                            <th style="padding:0.3rem 0.75rem;text-align:left;">Prerequisite</th>
                            <th style="padding:0.3rem 0.75rem;text-align:right;">Credits</th>
                            <th style="padding:0.3rem 0.75rem;"></th>
                        </tr>
                    </thead>
                    <tbody>${rowsHTML}</tbody>
                </table>
            </div>

            ${pendingTotal > 0 ? `
            <div style="margin-top:0.75rem;padding:0.5rem 0.75rem;border-radius:var(--radius-sm);
                        background:rgba(255,255,255,0.03);font-size:0.78rem;color:var(--text-muted);display:flex;align-items:center;gap:0.4rem;">
                <i class="fa-solid fa-hourglass-half" style="color:var(--primary);font-size:0.7rem;"></i>
                <span>${pendingTotal} course${pendingTotal !== 1 ? 's' : ''} still pending in this sector overall (${catStats.remaining} credits to go)</span>
            </div>` : `
            <div style="margin-top:0.75rem;padding:0.5rem 0.75rem;border-radius:var(--radius-sm);
                        background:var(--secondary)10;font-size:0.78rem;color:var(--secondary);display:flex;align-items:center;gap:0.4rem;">
                <i class="fa-solid fa-circle-check"></i> All courses in this sector are completed!
            </div>`}`;

            card.querySelectorAll('.remove-ongoing-btn').forEach(btn => {
                btn.addEventListener('click', () => {
                    this.state.toggleCourseOngoing(btn.dataset.code, false);
                    this.renderSemester();
                });
            });

            sectorsWrap.appendChild(card);
        });

        this.root.appendChild(sectorsWrap);

        // ── Wire up Download Report button ──
        setTimeout(() => {
            const dlBtn = document.getElementById('download-report-btn');
            if (dlBtn) dlBtn.addEventListener('click', () => this.downloadProgressReport());
        }, 0);
    }

    downloadProgressReport() {
        if (typeof XLSX === 'undefined') {
            this.showToast('XLSX library not loaded — please use the Upload page first.', 'error');
            return;
        }
        const allCourses = this.state.state.courses;
        const stats = this.state.getStats();
        const ongoingCodes = new Set(this.state.state.ongoingCourses);

        // Sheet 1 — Sector Summary
        const sectorSheet = Object.entries(stats.categories).map(([cat, d]) => {
            const allInSec = allCourses.filter(c => c.category === cat);
            const doneInSec = allInSec.filter(c => this.state.isCourseCompleted(c.code)).length;
            const semInSec = allInSec.filter(c => ongoingCodes.has(c.code));
            return {
                'Sector Code': cat,
                'Sector Name': this.getCategoryFullName(cat),
                'Credits Required': d.required,
                'Credits Earned': d.earned,
                'Credits Remaining': d.remaining,
                'Progress (%)': d.progress.toFixed(1),
                'Status': d.remaining === 0 ? 'Complete' : 'In Progress',
                'Total Courses': allInSec.length,
                'Courses Completed': doneInSec,
                'Courses Pending': allInSec.length - doneInSec,
                'Sem Credits': semInSec.reduce((s, c) => s + c.credits, 0),
                'Sem Courses': semInSec.length,
            };
        });

        // Sheet 2 — Completed Courses
        const completedSheet = allCourses
            .filter(c => this.state.isCourseCompleted(c.code))
            .map(c => ({
                'Sector': c.category,
                'Course Code': c.code,
                'Course Title': c.title,
                'Credits': c.credits,
                'Prerequisite': c.prerequisite || '-',
                'This Semester': ongoingCodes.has(c.code) ? 'Yes' : 'No',
            }));

        // Sheet 3 — Pending Courses
        const pendingSheet = allCourses
            .filter(c => !this.state.isCourseCompleted(c.code))
            .map(c => ({
                'Sector': c.category,
                'Course Code': c.code,
                'Course Title': c.title,
                'Credits': c.credits,
                'Prerequisite': c.prerequisite || '-',
                'This Semester': ongoingCodes.has(c.code) ? 'Yes (Ongoing)' : 'No',
            }));

        // Sheet 4 — This Semester
        const semSheet = allCourses
            .filter(c => ongoingCodes.has(c.code))
            .map(c => ({
                'Sector': c.category,
                'Course Code': c.code,
                'Course Title': c.title,
                'Credits': c.credits,
                'Prerequisite': c.prerequisite || '-',
                'Status': this.state.isCourseCompleted(c.code) ? 'Completed' : 'Ongoing',
            }));

        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(sectorSheet), 'Sector Summary');
        XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(completedSheet), 'Completed Courses');
        XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(pendingSheet), 'Pending Courses');
        XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(semSheet), 'This Semester');

        const date = new Date().toISOString().slice(0, 10);
        XLSX.writeFile(wb, `Trackify_Progress_Report_${date}.xlsx`);
        this.showToast('Report downloaded!', 'success');
    }

    renderUpload() {
        document.getElementById('page-title').textContent = 'Upload Data';
        document.getElementById('page-subtitle').textContent = 'Import your curriculum (Excel)';

        this.root.innerHTML = `
            <div class="upload-container">
                <i class="fa-solid fa-cloud-arrow-up upload-icon"></i>
                <h3>Drag & Drop your Excel file here</h3>
                <p style="color:var(--text-muted); margin-bottom:1.5rem;">Supports .xlsx format only</p>
                <div style="display:flex; gap:1rem; justify-content:center;">
                    <button class="btn btn-primary" onclick="document.getElementById('file-upload-input').click()">Browse File</button>
                    <button id="load-default-btn" class="btn btn-primary" style="background:var(--bg-card); border:1px solid var(--secondary); color:var(--secondary);">
                        <i class="fa-solid fa-list-check"></i> Load Default
                    </button>
                    <button id="download-sample-btn" class="btn btn-primary" style="background:var(--bg-card); border:1px solid var(--primary); color:var(--primary);">
                        <i class="fa-solid fa-file-excel"></i> Get Template
                    </button>
                </div>
                <input type="file" id="file-upload-input" accept=".xlsx" style="display:none;">
            </div>

            <div class="card" style="margin-top:2rem;">
                <div class="card-header"><span class="card-title">Instructions</span></div>
                <ul style="list-style:inside; color:var(--text-muted); line-height:1.6;">
                    <li>Ensure your Excel file has two sheets: <strong>Sector_Summary</strong> and <strong>Course_Master</strong>.</li>
                    <li><strong>Sector_Summary</strong> should have columns: <em>Category</em>, <em>Credits_to_be_Earned</em>.</li>
                    <li><strong>Course_Master</strong> should have columns: <em>Category</em>, <em>Course_Code_R2019</em>, <em>Course_Title</em>, <em>Total_Credits</em>.</li>
                </ul>
            </div>
        `;

        setTimeout(() => {
            document.getElementById('download-sample-btn').addEventListener('click', () => this.generateSampleFile());
            document.getElementById('load-default-btn').addEventListener('click', () => {
                if (window.app && window.app.state) {
                    import('./defaultData.js').then(module => {
                        window.app.state.importData(module.defaultData);
                        this.showToast('Default curriculum loaded!', 'success');
                        this.navigateTo('dashboard');
                        this.updateHeaderStats();
                    }).catch(err => {
                        console.error(err);
                        this.showToast('Failed to load default data', 'error');
                    });
                }
            });
        }, 0);
    }

    generateSampleFile() {
        // Create Sample Data based on user's new requirement
        const sectorData = [
            { "Category": "HS", "Credits to be Earned (Regular)": 14 },
            { "Category": "BS", "Credits to be Earned (Regular)": 25 },
            { "Category": "ES", "Credits to be Earned (Regular)": 28 },
            { "Category": "PC", "Credits to be Earned (Regular)": 54 },
            { "Category": "PE", "Credits to be Earned (Regular)": 17 },
            { "Category": "OE", "Credits to be Earned (Regular)": 12 },
            { "Category": "EEC", "Credits to be Earned (Regular)": 16 },
            { "Category": "MC", "Credits to be Earned (Regular)": 3 }
        ];

        const courseData = [
            { "S.No": 1, "Category": "HS", "Course Code R2024": "SH1104", "Course Code R2019": "19EN104", "Course Title": "Technical Writing", "Prerequisite": "-", "Theory Credits": 3, "Practical Credits": 0, "Total Credits": 3, "CGPA / Non - CGPA": "CGPA", "Course Type": "Theory" },
            { "S.No": 9, "Category": "BS", "Course Code R2024": "SH2222", "Course Code R2019": "19MA222", "Course Title": "Probability and Queueing Models", "Prerequisite": "-", "Theory Credits": 3, "Practical Credits": 1, "Total Credits": 4, "CGPA / Non - CGPA": "CGPA", "Course Type": "TIP (6 Expts)" },
            { "S.No": 16, "Category": "ES", "Course Code R2024": "CS3301", "Course Code R2019": "19AI301", "Course Title": "Python Programming", "Prerequisite": "-", "Theory Credits": 2, "Practical Credits": 1, "Total Credits": 3, "CGPA / Non - CGPA": "CGPA", "Course Type": "TIP (6 Expts)" },
            { "S.No": 27, "Category": "PC", "Course Code R2024": "CS3414", "Course Code R2019": "19AI414", "Course Title": "Fundamentals of Web Application Development", "Prerequisite": "-", "Theory Credits": 3, "Practical Credits": 2, "Total Credits": 5, "CGPA / Non - CGPA": "CGPA", "Course Type": "TIP (10 Expts)" }
        ];

        // Create Workbook
        const wb = XLSX.utils.book_new();
        const sectorSheet = XLSX.utils.json_to_sheet(sectorData);
        const courseSheet = XLSX.utils.json_to_sheet(courseData);

        XLSX.utils.book_append_sheet(wb, sectorSheet, "Sector_Summary");
        XLSX.utils.book_append_sheet(wb, courseSheet, "Course_Master");

        // Download
        XLSX.writeFile(wb, "Cyber_Track_Template.xlsx");
    }

    renderSettings() {
        document.getElementById('page-title').textContent = 'Settings';
        document.getElementById('page-subtitle').textContent = 'System preferences';

        this.root.innerHTML = `
            <div style="display:flex; flex-direction:column; gap:1.5rem;">
                <div class="card">
                    <div class="card-header"><span class="card-title">Data Backup</span></div>
                    <p style="color:var(--text-muted); margin-bottom:1rem;">Download a copy of your current progress or restore from a previous backup.</p>
                    <div style="display:flex; gap:1rem;">
                        <button id="backup-btn" class="btn btn-primary">
                            <i class="fa-solid fa-download"></i> Backup Data
                        </button>
                        <button id="restore-btn" class="btn btn-primary" style="background:var(--bg-hover); border:1px solid var(--border);">
                            <i class="fa-solid fa-upload"></i> Restore Data
                        </button>
                        <input type="file" id="restore-input" accept=".json" style="display:none;">
                    </div>
                </div>

                <div class="card">
                    <div class="card-header"><span class="card-title" style="color:var(--accent);">Danger Zone</span></div>
                    <p style="color:var(--text-muted); margin-bottom:1rem;">Resetting will clear all your progress and the uploaded course data.</p>
                    <button id="reset-btn" class="btn btn-danger">
                        <i class="fa-solid fa-trash"></i> Reset All Data
                    </button>
                </div>
            </div>
        `;

        // Event Listeners for Settings are handled globally or need to be attached here if not bubbling
        // Since app.js handles global clicks, I need to ensure these IDs are caught or attach here.
        // Attaching here is safer for dynamic content if app.js doesn't catch specific IDs yet.

        setTimeout(() => {
            document.getElementById('backup-btn').addEventListener('click', () => this.handleBackup());
            document.getElementById('restore-btn').addEventListener('click', () => document.getElementById('restore-input').click());
            document.getElementById('restore-input').addEventListener('change', (e) => this.handleRestore(e));
        }, 0);
    }

    handleBackup() {
        const data = this.state.exportBackup();
        const blob = new Blob([data], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `cyber_track_backup_${new Date().toISOString().slice(0, 10)}.json`;
        a.click();
        URL.revokeObjectURL(url);
        this.showToast('Backup downloaded successfully', 'success');
    }

    handleRestore(e) {
        const file = e.target.files[0];
        if (!file) return;

        file.text().then(text => {
            const success = this.state.importBackup(text);
            if (success) {
                this.showToast('Data restored successfully', 'success');
                setTimeout(() => location.reload(), 1000);
            } else {
                this.showToast('Invalid backup file', 'error');
            }
        }).catch(err => {
            console.error(err);
            this.showToast('Error reading file', 'error');
        });
    }

    updateDashboardStats() {
        if (this.currentView === 'dashboard') {
            // Re-render dashboard logic or partial update. For simplicity, re-render.
            // But if we are just ticking a box elsewhere, we need valid logic.
            // If we are ON dashboard, we re-render.
            this.renderDashboard();
        }
        this.updateHeaderStats();
    }

    showToast(message, type = 'info') {
        // Simple alert for now, or a custom toast implementation
        // Let's create a temp div
        const toast = document.createElement('div');
        toast.textContent = message;
        toast.style.position = 'fixed';
        toast.style.bottom = '2rem';
        toast.style.right = '2rem';
        toast.style.background = type === 'success' ? 'var(--secondary)' : 'var(--primary)';
        toast.style.color = 'white';
        toast.style.padding = '0.75rem 1.5rem';
        toast.style.borderRadius = '8px';
        toast.style.boxShadow = '0 10px 15px -3px rgba(0,0,0,0.1)';
        toast.style.zIndex = '1000';
        toast.style.animation = 'fadeIn 0.3s ease-out';

        document.body.appendChild(toast);

        setTimeout(() => {
            toast.style.opacity = '0';
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }

    getCategoryFullName(abbr) {
        const map = {
            'HS': 'Humanities & Social Sciences',
            'BS': 'Basic Sciences',
            'ES': 'Engineering Sciences',
            'PC': 'Professional Core',
            'PE': 'Professional Elective',
            'OE': 'Open Elective',
            'EEC': 'Employability Enhancement',
            'MC': 'Mandatory Course'
        };
        return map[abbr] || abbr;
    }
}
