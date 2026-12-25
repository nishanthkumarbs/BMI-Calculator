import { describe, expect, it } from 'vitest';
import {
    toMetricHeightCm,
    toMetricWeightKg,
    calculateBMI,
    isChildOrTeen,
    getBMICategory,
    getHealthyWeightRange,
    calculateIdealBodyWeight,
    calculateBMR,
    calculateTDEE,
    calculateGoalProjection,
    calculateWhatIfProjection,
    calculateMacros,
    calculateHydration,
    calculateHeartRateZones,
    calculateDeurenbergBodyFat,
    calculateFatDistribution,
    calculateBodyComposition,
    calculateWorkoutBurn,
} from './healthMetrics';

describe('healthMetrics', () => {
    it('converts imperial height and weight accurately to metric', () => {
        const cm = toMetricHeightCm('imperial', '', '5', '10');
        const kg = toMetricWeightKg('imperial', '170');
        expect(cm).toBeCloseTo(177.8, 1);
        expect(kg).toBeCloseTo(77.11, 2);
        expect(calculateBMI(kg, cm)).toBeCloseTo(24.39, 1);
    });

    it('identifies child/teen mode (ages 2-19) and applies percentile guidance', () => {
        expect(isChildOrTeen(2)).toBe(true);
        expect(isChildOrTeen(19)).toBe(true);
        expect(isChildOrTeen(20)).toBe(false);
        const cat = getBMICategory(22, 15);
        expect(cat.isChildTeen).toBe(true);
        expect(cat.slug).toBe('youth');
    });

    it('returns null for Ideal Body Weight when height < 152.4 cm (5 ft)', () => {
        expect(calculateIdealBodyWeight(145, 'female', 'metric')).toBeNull();
        const ibw = calculateIdealBodyWeight(178, 'male', 'metric');
        expect(ibw).not.toBeNull();
        expect(Number(ibw.devine)).toBeCloseTo(73.2, 1);
    });

    it('computes healthy weight range and Mifflin-St Jeor BMR/TDEE', () => {
        const range = getHealthyWeightRange(180, 'metric');
        expect(range.min).toBe('59.9');
        expect(range.max).toBe('80.7');

        const bmr = calculateBMR(80, 180, 30, 'male');
        expect(bmr).toBe(1780);
        expect(calculateTDEE(bmr, '1.55')).toBe(2759);
    });

    it('calculates Deurenberg body fat estimate for adults and youth', () => {
        const adult = calculateDeurenbergBodyFat(24.7, 30, 'male');
        expect(adult.isEstimate).toBe(true);
        expect(adult.bodyFatPct).toBeCloseTo(20.3, 1);

        const youth = calculateDeurenbergBodyFat(18.5, 12, 'female');
        expect(youth.formula).toContain('Child/Teen');
        expect(youth.bodyFatPct).toBeCloseTo(20.9, 1);
    });

    it('calculates WHtR, WHR, and US Navy body composition with validation', () => {
        const dist = calculateFatDistribution({
            gender: 'male',
            unit: 'metric',
            heightCm: 180,
            waist: '85',
            hip: '98',
        });
        expect(dist.waistToHeightRatio).toBe(0.47);
        expect(dist.waistToHipRatio).toBe(0.87);

        const navy = calculateBodyComposition({
            gender: 'male',
            unit: 'metric',
            heightCm: 180,
            weightKg: 80,
            neck: '40',
            waist: '85',
            hip: '',
        });
        expect(navy.bodyFatPct).toBeCloseTo(14.5, 1);

        const invalid = calculateBodyComposition({
            gender: 'male',
            unit: 'metric',
            heightCm: 180,
            weightKg: 80,
            neck: '45',
            waist: '40',
            hip: '',
        });
        expect(invalid.error).toBeTruthy();
    });

    it('calculates Cut/Maintain/Bulk macros, hydration, goal projection, simulator, and HR zones', () => {
        const cutMacros = calculateMacros(2600, 'cut', 'highProtein');
        expect(cutMacros.dailyCalories).toBe(2100);
        expect(cutMacros.protein).toBe(210);
        expect(cutMacros.fiber).toBe(29);

        const hydration = calculateHydration(80, '1.55');
        expect(hydration.liters).toBe(3.1);

        const goal = calculateGoalProjection(82, 75, 2600, 'metric', 'cut');
        expect(goal.action).toBe('Cut');
        expect(goal.days).toBe(108);

        const sim = calculateWhatIfProjection({
            currentWeightKg: 82,
            simWeightKg: 75,
            heightCm: 178,
            tdee: 2600,
            weeklyPaceKg: 0.5,
            age: 30,
            unit: 'metric',
        });
        expect(sim.projectedBmi).toBeCloseTo(23.67, 2);
        expect(sim.weeks).toBe(14);

        const hr = calculateHeartRateZones(30);
        expect(hr.maxHr).toBe(187);
        expect(hr.zones).toHaveLength(5);
    });

    it('calculates MET-based workout calorie burn per session, week, and daily average', () => {
        const burn = calculateWorkoutBurn({
            weightKg: 80,
            activityKey: 'running',
            durationMin: 30,
            sessionsPerWeek: 4,
        });
        expect(burn.met).toBe(9.8);
        expect(burn.sessionKcal).toBe(412);
        expect(burn.weeklyKcal).toBe(1648);
        expect(burn.dailyAvgKcal).toBe(235);
        expect(calculateWorkoutBurn({ weightKg: 0 })).toBeNull();
    });
});
