import { Storage } from './storage.js';

export class StateManager {
    constructor(storage) {
        this.storage = storage;
        this.state = {
            sectors: [],
            courses: [],
            completedCourses: new Set(), // Set of Course Codes
            ongoingCourses: new Set(),   // Set of Course Codes (current semester)
            settings: {
                theme: 'dark'
            }
        };

        this.loadFromStorage();
    }

    loadFromStorage() {
        const sectors = this.storage.load('sectors');
        const courses = this.storage.load('courses');
        const completed = this.storage.load('completed');
        const ongoing = this.storage.load('ongoing');

        if (sectors) this.state.sectors = sectors;
        if (courses) {
            // Normalise categories + deduplicate by code (fixes stale storage data)
            const seen = new Set();
            this.state.courses = courses
                .map(c => ({ ...c, category: this.normalizeCategory(c.category || ''), code: String(c.code || '').trim() }))
                .filter(c => {
                    const key = c.code.toUpperCase();
                    if (seen.has(key)) return false;
                    seen.add(key);
                    return true;
                });
        }
        if (completed) this.state.completedCourses = new Set(completed);
        if (ongoing) this.state.ongoingCourses = new Set(ongoing);
    }

    saveToStorage() {
        this.storage.save('sectors', this.state.sectors);
        this.storage.save('courses', this.state.courses);
        this.storage.save('completed', Array.from(this.state.completedCourses));
        this.storage.save('ongoing', Array.from(this.state.ongoingCourses));
    }

    /** Collapse "PE (Honours - Vertical N)" and similar variants → "PE" */
    normalizeCategory(raw) {
        const s = String(raw).trim();
        if (/^PE\s*\(/i.test(s)) return 'PE';
        return s;
    }

    addCustomCourse(course) {
        // Check if course already exists
        const exists = this.state.courses.find(c => c.code === course.code);
        if (exists) {
            // Update existing or throw? Let's update.
            Object.assign(exists, course);
        } else {
            this.state.courses.push(course);
        }
        this.saveToStorage();
    }

    exportBackup() {
        return JSON.stringify(this.state);
    }

    importBackup(jsonString) {
        try {
            const data = JSON.parse(jsonString);
            if (data.sectors && data.courses && data.completedCourses) {
                this.state = {
                    ...data,
                    completedCourses: new Set(data.completedCourses)
                };
                this.saveToStorage();
                return true;
            }
            return false;
        } catch (e) {
            console.error('Import failed', e);
            return false;
        }
    }

    importData(data) {
        if (!data || !data.courses) { console.error('Invalid data format'); return false; }

        // Update Sectors — normalise category names
        if (data.sectors && data.sectors.length > 0) {
            this.state.sectors = data.sectors.map(s => ({
                ...s,
                category: this.normalizeCategory(s.category)
            }));
        }

        // Update Courses — normalise category + strict dedup by trimmed code
        const seen = new Set();
        this.state.courses = data.courses
            .map(c => ({ ...c, category: this.normalizeCategory(c.category), code: String(c.code).trim() }))
            .filter(c => {
                const key = c.code.toUpperCase();
                if (seen.has(key)) return false;
                seen.add(key);
                return true;
            });

        // We do NOT clear completed courses by default to allow curriculum updates 
        // without losing progress, UNLESS it's a fresh start. 
        // But if the user is uploading a new file, they might expect a reset or merge.
        // For this app, let's keep completed courses that still exist in the new curriculum.
        // The simple way is to do nothing to completedCourses, but we should probably 
        // filter out codes that no longer exist.

        const newCourseCodes = new Set(this.state.courses.map(c => c.code));
        // Remove completed courses that are not in the new curriculum
        for (const code of this.state.completedCourses) {
            if (!newCourseCodes.has(code)) {
                this.state.completedCourses.delete(code);
            }
        }

        this.saveToStorage();
        return true;
    }

    hasData() {
        return this.state.sectors.length > 0 && this.state.courses.length > 0;
    }

    toggleCourseCompletion(courseCode, isCompleted) {
        if (isCompleted) {
            this.state.completedCourses.add(courseCode);
        } else {
            this.state.completedCourses.delete(courseCode);
        }
        this.saveToStorage();
    }

    isCourseCompleted(courseCode) {
        return this.state.completedCourses.has(courseCode);
    }

    toggleCourseOngoing(courseCode, isOngoing) {
        if (isOngoing) {
            this.state.ongoingCourses.add(courseCode);
        } else {
            this.state.ongoingCourses.delete(courseCode);
        }
        this.saveToStorage();
    }

    isCourseOngoing(courseCode) {
        return this.state.ongoingCourses.has(courseCode);
    }

    getStats() {
        const stats = {
            totalEarned: 0,
            totalRequired: 0,
            categories: {}
        };

        // Initialize Category Stats — exclude 'TOTAL' aggregate row
        this.state.sectors
            .filter(sector => sector.category && sector.category.toUpperCase() !== 'TOTAL')
            .forEach(sector => {
                stats.categories[sector.category] = {
                    required: sector.requiredCredits,
                    earned: 0,
                    remaining: sector.requiredCredits,
                    completedCourses: 0,
                    progress: 0
                };
                stats.totalRequired += sector.requiredCredits;
            });

        // Calculate Earned Credits
        this.state.courses.forEach(course => {
            if (this.isCourseCompleted(course.code)) {
                stats.totalEarned += course.credits;

                if (stats.categories[course.category]) {
                    stats.categories[course.category].earned += course.credits;
                    stats.categories[course.category].completedCourses++;
                }
            }
        });

        // Calculate Remaining
        Object.keys(stats.categories).forEach(cat => {
            const catStats = stats.categories[cat];
            catStats.remaining = Math.max(0, catStats.required - catStats.earned);
            catStats.progress = Math.min(100, (catStats.earned / catStats.required) * 100);
        });

        stats.progress = (stats.totalEarned / stats.totalRequired) * 100;

        return stats;
    }

    getCoursesByCategory() {
        const grouped = {};
        this.state.sectors
            .filter(sector => sector.category && sector.category.toUpperCase() !== 'TOTAL')
            .forEach(sector => {
                grouped[sector.category] = [];
            });

        this.state.courses.forEach(course => {
            if (!grouped[course.category]) {
                grouped[course.category] = [];
            }
            grouped[course.category].push(course);
        });

        return grouped;
    }

    resetProgress() {
        this.state.completedCourses.clear();
        this.saveToStorage();
    }
}
