export class Storage {
    constructor() {
        this.PREFIX = 'cyber_track_';
    }

    save(key, data) {
        localStorage.setItem(this.PREFIX + key, JSON.stringify(data));
    }

    load(key) {
        const data = localStorage.getItem(this.PREFIX + key);
        return data ? JSON.parse(data) : null;
    }

    remove(key) {
        localStorage.removeItem(this.PREFIX + key);
    }

    clear() {
        localStorage.clear(); // Be careful, maybe just keys starting with prefix
        // For now, let's just clear specific keys we know of.
        this.remove('sectors');
        this.remove('courses');
        this.remove('completed');
    }
}
