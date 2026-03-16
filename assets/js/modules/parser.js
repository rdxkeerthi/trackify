export class ExcelParser {
    constructor() {
        this.courseSheets = ['Course_Master', 'R2019-CSE(CS)', 'Sheet1'];
        this.sectorSheets = ['Sector_Summary', 'Sheet1'];
    }

    async parse(file) {
        return new Promise((resolve, reject) => {
            file.arrayBuffer().then(data => {
                try {
                    const workbook = XLSX.read(data, { type: 'array' });
                    const sheetNames = workbook.SheetNames;

                    const courseSheetName = this.courseSheets.find(s => sheetNames.includes(s))
                        || sheetNames.find(s => s.includes('CSE'));
                    if (!courseSheetName) {
                        throw new Error(`Could not find a valid Course Sheet (e.g., R2019-CSE(CS))`);
                    }

                    const sectorSheetName = this.sectorSheets.find(s => sheetNames.includes(s)) || courseSheetName;

                    const sectorSheet = workbook.Sheets[sectorSheetName];
                    const sectorData = XLSX.utils.sheet_to_json(sectorSheet);

                    const courseSheet = workbook.Sheets[courseSheetName];
                    const courseData = XLSX.utils.sheet_to_json(courseSheet);

                    resolve({
                        sectors: this.normalizeSectors(sectorData),
                        courses: this.normalizeCourses(courseData)
                    });

                } catch (error) {
                    reject(error);
                }
            }).catch(error => reject(error));
        });
    }

    normalizeSectors(data) {
        const sectors = data.map(row => {
            const category = row['Category'] || 'Unknown';
            const credits = row['Credits_to_be_Earned']
                || row['Credits to be Earned (Regular)']
                || row['Credits to be Earned'] || 0;
            return {
                category: this.normalizeCategory(String(category)),
                requiredCredits: Number.parseFloat(credits) || 0
            };
        }).filter(s => s.category !== 'Unknown' && s.requiredCredits > 0);

        return sectors;
    }

    normalizeCourses(data) {
        const seen = new Set();
        return data.map(row => {
            // R2019 code is primary — R2024 only as last fallback if truly no R2019 code
            const code = row['Course_Code_R2019'] || row['Course Code R2019']
                || row['Course_Code_R2024'] || row['Course Code R2024']
                || row['Code'];

            const title = row['Course_Title'] || row['Course Title'] || row['Title'];
            const credits = row['Total_Credits'] || row['Total Credits'] || row['Credits'];
            const rawCategory = row['Category'] || 'OE';
            const category = this.normalizeCategory(String(rawCategory));

            return {
                category,
                code: code ? String(code).trim() : `UNKNOWN-${Math.random().toString(36).slice(2, 7)}`,
                title: title || 'Unknown Course',
                credits: Number.parseFloat(credits) || 0,
                prerequisite: row['Prerequisite'] || '',
                isCore: ['PC', 'BS', 'HS', 'ES', 'MC'].includes(category)
            };
        })
            .filter(c => c.credits > 0)       // Drop header / empty rows
            .filter(c => {                     // Strict dedup by R2019 code
                const key = c.code.trim().toUpperCase();
                if (seen.has(key)) return false;
                seen.add(key);
                return true;
            });
    }

    /**
     * Normalise category strings coming from Excel:
     * "PE (Honours - Vertical 2)\n" → "PE"
     * "PE (Honours - Vertical 1)" → "PE"
     * "HS", "BS" etc remain unchanged.
     */
    normalizeCategory(raw) {
        const cleaned = raw.trim();
        // Collapse all PE honour vertical variants → "PE"
        if (/^PE\s*\(/i.test(cleaned)) return 'PE';
        return cleaned;
    }
}
