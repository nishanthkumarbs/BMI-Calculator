import { describe, expect, it } from 'vitest';
import { sanitizeCsvCell, buildHistoryCsv } from './csvExport';

describe('csvExport', () => {
    it('neutralizes CSV formula injection prefixes', () => {
        expect(sanitizeCsvCell('=CMD("calc")')).toBe(`"'=CMD(""calc"")"`);
        expect(sanitizeCsvCell('+1+1')).toBe(`"'+1+1"`);
        expect(sanitizeCsvCell('-2+3')).toBe(`"'-2+3"`);
        expect(sanitizeCsvCell('@SUM(A1:A2)')).toBe(`"'@SUM(A1:A2)"`);
        expect(sanitizeCsvCell('Personal')).toBe(`"Personal"`);
    });

    it('builds valid CSV output with sanitized profile name', () => {
        const csv = buildHistoryCsv('=evil', [
            {
                fullDate: '2026-12-23 12:00',
                bmi: 22.1,
                category: 'Normal',
                weightDisplay: '70.0 kg',
                tdee: 2400,
                bodyFatPct: 16.5,
            },
        ]);
        const lines = csv.split('\n');
        expect(lines).toHaveLength(2);
        expect(lines[1].startsWith(`"'=evil"`)).toBe(true);
    });
});
