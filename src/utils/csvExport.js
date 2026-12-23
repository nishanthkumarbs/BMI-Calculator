const FORMULA_PREFIX_RE = /^[\s\t\r]*[=+\-@]/;

/**
 * Neutralize spreadsheet formula injection and wrap cell cleanly for CSV.
 */
export function sanitizeCsvCell(value) {
    const str = value === null || value === undefined ? '' : String(value);
    const safe = FORMULA_PREFIX_RE.test(str) ? `'${str}` : str;
    return `"${safe.replace(/"/g, '""')}"`;
}

/**
 * Build CSV string for a profile's check-in history.
 */
export function buildHistoryCsv(profileName, history) {
    const headers = [
        'Profile',
        'Timestamp',
        'BMI',
        'Category',
        'Weight',
        'TDEE (kcal)',
        'Body Fat (%)',
    ];
    const rows = history.map((item) => [
        sanitizeCsvCell(profileName),
        sanitizeCsvCell(item.fullDate),
        sanitizeCsvCell(item.bmi),
        sanitizeCsvCell(item.category),
        sanitizeCsvCell(item.weightDisplay || '-'),
        sanitizeCsvCell(item.tdee || '-'),
        sanitizeCsvCell(item.bodyFatPct ?? '-'),
    ]);
    return [headers.map(sanitizeCsvCell).join(','), ...rows.map((r) => r.join(','))].join('\n');
}
