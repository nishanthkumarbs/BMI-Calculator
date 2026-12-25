const KG_TO_LBS = 2.20462262;
const INCH_TO_CM = 2.54;

export const ACTIVITY_LEVELS = [
    { value: '1.2', label: 'Sedentary (Desk job, little exercise)' },
    { value: '1.375', label: 'Lightly Active (1–3 days/week)' },
    { value: '1.55', label: 'Moderately Active (3–5 days/week)' },
    { value: '1.725', label: 'Very Active (6–7 days/week)' },
    { value: '1.9', label: 'Extra Active (Physical job / athlete)' },
];

export const GOAL_MODES = {
    cut: {
        label: 'Cut (Fat Loss)',
        calorieDelta: -500,
        defaultPreset: 'highProtein',
    },
    maintain: {
        label: 'Maintain',
        calorieDelta: 0,
        defaultPreset: 'balanced',
    },
    bulk: {
        label: 'Bulk (Muscle Gain)',
        calorieDelta: 350,
        defaultPreset: 'endurance',
    },
};

export const MACRO_PRESETS = {
    balanced: {
        label: 'Balanced (30P / 40C / 30F)',
        proteinPct: 0.30,
        carbsPct: 0.40,
        fatsPct: 0.30,
    },
    highProtein: {
        label: 'High Protein (40P / 35C / 25F)',
        proteinPct: 0.40,
        carbsPct: 0.35,
        fatsPct: 0.25,
    },
    lowCarb: {
        label: 'Low Carb (35P / 15C / 50F)',
        proteinPct: 0.35,
        carbsPct: 0.15,
        fatsPct: 0.50,
    },
    endurance: {
        label: 'Athletic / Bulk (25P / 55C / 20F)',
        proteinPct: 0.25,
        carbsPct: 0.55,
        fatsPct: 0.20,
    },
};

export function toMetricHeightCm(unit, heightCm, feet, inches) {
    if (unit === 'metric') {
        const cm = parseFloat(heightCm);
        return Number.isFinite(cm) && cm > 0 ? cm : null;
    }
    const ft = parseFloat(feet || 0);
    const inc = parseFloat(inches || 0);
    const totalInches = ft * 12 + inc;
    return Number.isFinite(totalInches) && totalInches > 0 ? totalInches * INCH_TO_CM : null;
}

export function toMetricWeightKg(unit, weight) {
    const val = parseFloat(weight);
    if (!Number.isFinite(val) || val <= 0) return null;
    return unit === 'metric' ? val : val / KG_TO_LBS;
}

export function fromMetricWeight(kg, unit) {
    if (!Number.isFinite(kg)) return 0;
    return unit === 'metric' ? kg : kg * KG_TO_LBS;
}

export function calculateBMI(weightKg, heightCm) {
    if (!weightKg || !heightCm) return null;
    const heightM = heightCm / 100;
    return Number((weightKg / (heightM * heightM)).toFixed(2));
}

export function isChildOrTeen(age) {
    const parsed = parseInt(age, 10);
    return Number.isFinite(parsed) && parsed >= 2 && parsed <= 19;
}

export function getBMICategory(bmi, age = 25) {
    if (isChildOrTeen(age)) {
        return {
            label: 'Child/Teen (Percentile)',
            detailedLabel: 'BMI-for-Age Percentile Applies (Ages 2–19)',
            slug: 'youth',
            isChildTeen: true,
            tip: 'For ages 2–19, adult BMI categories do not apply. Growth is evaluated using CDC/WHO age- and sex-specific BMI-for-age percentiles (<5th Underweight, 5th–<85th Healthy Weight, 85th–<95th Overweight, ≥95th Obesity). Consult a pediatrician for accurate growth tracking.',
        };
    }

    if (bmi < 16) {
        return {
            label: 'Underweight',
            detailedLabel: 'Severe Thinness',
            slug: 'underweight',
            isChildTeen: false,
            tip: 'Your BMI is significantly below the healthy range. Consider consulting a healthcare professional or registered dietitian for a structured nutrition plan.',
        };
    }
    if (bmi < 18.5) {
        return {
            label: 'Underweight',
            detailedLabel: bmi < 17 ? 'Moderate Thinness' : 'Mild Thinness',
            slug: 'underweight',
            isChildTeen: false,
            tip: 'Add calorie-dense, nutritious foods like nuts, avocados, whole grains, and pair them with progressive resistance training.',
        };
    }
    if (bmi < 25) {
        return {
            label: 'Normal',
            detailedLabel: 'Healthy Weight',
            slug: 'normal',
            isChildTeen: false,
            tip: 'Great baseline! Maintain a balanced diet rich in whole foods and aim for at least 150 minutes of moderate aerobic activity weekly.',
        };
    }
    if (bmi < 30) {
        return {
            label: 'Overweight',
            detailedLabel: 'Pre-Obese',
            slug: 'overweight',
            isChildTeen: false,
            tip: 'A gentle 300–500 kcal daily deficit paired with daily walking and strength training can steadily bring you into the optimal range.',
        };
    }
    let detailedLabel = 'Obese Class I';
    if (bmi >= 40) detailedLabel = 'Obese Class III';
    else if (bmi >= 35) detailedLabel = 'Obese Class II';

    return {
        label: 'Obesity',
        detailedLabel,
        slug: 'obesity',
        isChildTeen: false,
        tip: 'Prioritize sustainable habits—higher protein and fiber intake, regular low-impact movement, and guidance from a healthcare provider.',
    };
}

export function getHealthyWeightRange(heightCm, unit) {
    const heightM = heightCm / 100;
    const minKg = 18.5 * heightM * heightM;
    const maxKg = 24.9 * heightM * heightM;
    return {
        min: fromMetricWeight(minKg, unit).toFixed(1),
        max: fromMetricWeight(maxKg, unit).toFixed(1),
        unitLabel: unit === 'metric' ? 'kg' : 'lbs',
    };
}

export function calculateIdealBodyWeight(heightCm, gender, unit) {
    // Devine, Robinson, and Miller formulas are calibrated for heights >= 5 ft (152.4 cm)
    if (!heightCm || heightCm < 152.4) return null;
    const totalInches = heightCm / INCH_TO_CM;
    const inchesOver60 = totalInches - 60;

    const devineKg = gender === 'male' ? 50 + 2.3 * inchesOver60 : 45.5 + 2.3 * inchesOver60;
    const robinsonKg = gender === 'male' ? 52 + 1.9 * inchesOver60 : 49 + 1.7 * inchesOver60;
    const millerKg = gender === 'male' ? 56.2 + 1.41 * inchesOver60 : 53.1 + 1.36 * inchesOver60;
    const averageKg = (devineKg + robinsonKg + millerKg) / 3;

    if (averageKg <= 20) return null;

    const unitLabel = unit === 'metric' ? 'kg' : 'lbs';
    return {
        devine: fromMetricWeight(devineKg, unit).toFixed(1),
        robinson: fromMetricWeight(robinsonKg, unit).toFixed(1),
        miller: fromMetricWeight(millerKg, unit).toFixed(1),
        average: fromMetricWeight(averageKg, unit).toFixed(1),
        unitLabel,
    };
}

export function getBMIGaugePercent(bmi) {
    const minScale = 15;
    const maxScale = 40;
    const clamped = Math.min(Math.max(bmi, minScale), maxScale);
    return ((clamped - minScale) / (maxScale - minScale)) * 100;
}

export function calculateBMR(weightKg, heightCm, age, gender) {
    const parsedAge = parseInt(age, 10);
    if (!weightKg || !heightCm || !Number.isFinite(parsedAge) || parsedAge <= 0) return null;
    const base = 10 * weightKg + 6.25 * heightCm - 5 * parsedAge;
    return Math.round(base + (gender === 'male' ? 5 : -161));
}

export function calculateTDEE(bmr, activityMultiplier) {
    if (!bmr) return null;
    return Math.round(bmr * parseFloat(activityMultiplier));
}

export function calculateGoalProjection(currentWeightKg, targetWeightKg, tdee, unit, goalMode = 'maintain') {
    if (!tdee) return null;

    if (targetWeightKg) {
        const diffKg = currentWeightKg - targetWeightKg;
        if (Math.abs(diffKg) <= 0.2) {
            return {
                action: 'Maintain',
                goalKey: 'maintain',
                days: 0,
                weeks: 0,
                diffDisplay: '0',
                unitLabel: unit === 'metric' ? 'kg' : 'lbs',
                targetCalories: tdee,
            };
        }

        const isLoss = diffKg > 0;
        const dailyDelta = isLoss ? -500 : 350;
        const totalKcal = Math.abs(diffKg) * 7700;
        const days = Math.ceil(totalKcal / Math.abs(dailyDelta));
        const targetCalories = Math.max(1200, tdee + dailyDelta);

        return {
            action: isLoss ? 'Cut' : 'Bulk',
            goalKey: isLoss ? 'cut' : 'bulk',
            days,
            weeks: Math.ceil(days / 7),
            diffDisplay: fromMetricWeight(Math.abs(diffKg), unit).toFixed(1),
            unitLabel: unit === 'metric' ? 'kg' : 'lbs',
            targetCalories,
        };
    }

    const mode = GOAL_MODES[goalMode] || GOAL_MODES.maintain;
    return {
        action: mode.label,
        goalKey: goalMode,
        days: goalMode === 'maintain' ? 0 : null,
        weeks: goalMode === 'maintain' ? 0 : null,
        diffDisplay: null,
        unitLabel: unit === 'metric' ? 'kg' : 'lbs',
        targetCalories: Math.max(1200, tdee + mode.calorieDelta),
    };
}

export function calculateWhatIfProjection({
    currentWeightKg,
    simWeightKg,
    heightCm,
    tdee,
    weeklyPaceKg,
    age,
    unit,
}) {
    if (!currentWeightKg || !simWeightKg || !heightCm || !tdee) return null;

    const projectedBmi = calculateBMI(simWeightKg, heightCm);
    const projectedCategory = getBMICategory(projectedBmi, age);
    const diffKg = simWeightKg - currentWeightKg; // negative = losing, positive = gaining
    const isMaintain = Math.abs(diffKg) < 0.2;

    if (isMaintain) {
        return {
            projectedBmi,
            projectedCategory,
            diffDisplay: '0.0',
            direction: 'maintain',
            dailyCalories: tdee,
            days: 0,
            weeks: 0,
            targetDateLabel: 'Current weight',
            unitLabel: unit === 'metric' ? 'kg' : 'lbs',
        };
    }

    const paceAbs = Math.max(0.15, Math.abs(weeklyPaceKg || 0.5));
    const dailyDeltaMag = Math.round((paceAbs * 7700) / 7);
    const isLoss = diffKg < 0;
    const dailyCalories = Math.max(1200, isLoss ? tdee - dailyDeltaMag : tdee + dailyDeltaMag);
    const days = Math.ceil((Math.abs(diffKg) * 7700) / dailyDeltaMag);
    const weeks = Math.ceil(days / 7);

    const targetDate = new Date();
    targetDate.setDate(targetDate.getDate() + days);

    return {
        projectedBmi,
        projectedCategory,
        diffDisplay: fromMetricWeight(Math.abs(diffKg), unit).toFixed(1),
        direction: isLoss ? 'lose' : 'gain',
        dailyCalories,
        days,
        weeks,
        targetDateLabel: targetDate.toLocaleDateString(undefined, {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        }),
        unitLabel: unit === 'metric' ? 'kg' : 'lbs',
    };
}

export function calculateMacros(tdee, goalMode = 'maintain', presetKey = 'balanced') {
    if (!tdee) return null;
    const mode = GOAL_MODES[goalMode] || GOAL_MODES.maintain;
    const dailyCalories = Math.max(1200, tdee + mode.calorieDelta);
    const preset = MACRO_PRESETS[presetKey] || MACRO_PRESETS.balanced;
    const protein = Math.round((dailyCalories * preset.proteinPct) / 4);
    const carbs = Math.round((dailyCalories * preset.carbsPct) / 4);
    const fats = Math.round((dailyCalories * preset.fatsPct) / 9);
    const fiber = Math.round((dailyCalories / 1000) * 14);

    return {
        dailyCalories,
        goalLabel: mode.label,
        protein,
        carbs,
        fats,
        fiber,
        presetLabel: preset.label,
        proteinPct: Math.round(preset.proteinPct * 100),
        carbsPct: Math.round(preset.carbsPct * 100),
        fatsPct: Math.round(preset.fatsPct * 100),
    };
}

export function calculateHydration(weightKg, activityMultiplier) {
    if (!weightKg) return null;
    const baseLiters = weightKg * 0.033;
    const activityBonus = Math.max(0, (parseFloat(activityMultiplier) - 1.2) * 1.2);
    const liters = Number((baseLiters + activityBonus).toFixed(1));
    const ounces = Math.round(liters * 33.814);
    const glasses = Math.round(liters / 0.25);
    return { liters, ounces, glasses };
}

export function calculateHeartRateZones(age) {
    const parsedAge = parseInt(age, 10);
    if (!Number.isFinite(parsedAge) || parsedAge < 2 || parsedAge > 120) return null;
    const maxHr = Math.round(208 - 0.7 * parsedAge); // Tanaka equation
    const zones = [
        { zone: 'Zone 1', name: 'Recovery', pct: '50–60%', min: Math.round(maxHr * 0.5), max: Math.round(maxHr * 0.6), tone: 'z1' },
        { zone: 'Zone 2', name: 'Fat Burn / Aerobic', pct: '60–70%', min: Math.round(maxHr * 0.6), max: Math.round(maxHr * 0.7), tone: 'z2' },
        { zone: 'Zone 3', name: 'Cardio Tempo', pct: '70–80%', min: Math.round(maxHr * 0.7), max: Math.round(maxHr * 0.8), tone: 'z3' },
        { zone: 'Zone 4', name: 'Threshold', pct: '80–90%', min: Math.round(maxHr * 0.8), max: Math.round(maxHr * 0.9), tone: 'z4' },
        { zone: 'Zone 5', name: 'Peak Effort', pct: '90–100%', min: Math.round(maxHr * 0.9), max: maxHr, tone: 'z5' },
    ];
    return { maxHr, zones };
}

export function getBodyFatCategory(bf, gender) {
    if (gender === 'male') {
        if (bf < 6) return 'Essential Fat';
        if (bf < 14) return 'Athletes';
        if (bf < 18) return 'Fitness';
        if (bf < 25) return 'Average';
        return 'Obese';
    }
    if (bf < 14) return 'Essential Fat';
    if (bf < 21) return 'Athletes';
    if (bf < 25) return 'Fitness';
    if (bf < 32) return 'Average';
    return 'Obese';
}

export function calculateDeurenbergBodyFat(bmi, age, gender) {
    const parsedAge = parseInt(age, 10);
    if (!Number.isFinite(bmi) || !Number.isFinite(parsedAge)) return null;

    const sexFactor = gender === 'male' ? 1 : 0;
    const raw =
        parsedAge <= 15
            ? 1.51 * bmi - 0.7 * parsedAge - 3.6 * sexFactor + 1.4
            : 1.2 * bmi + 0.23 * parsedAge - 10.8 * sexFactor - 5.4;

    const clamped = Math.min(Math.max(raw, 3), 70);
    const bodyFatPct = Number(clamped.toFixed(1));

    return {
        bodyFatPct,
        category: getBodyFatCategory(bodyFatPct, gender),
        formula: parsedAge <= 15 ? 'Deurenberg Child/Teen Estimate' : 'Deurenberg Adult Estimate',
        isEstimate: true,
    };
}

export function calculateFatDistribution({ gender, unit, heightCm, waist, hip }) {
    const w = parseFloat(waist);
    const h = parseFloat(hip);

    const hasWaist = Number.isFinite(w) && w > 0;
    const hasHip = Number.isFinite(h) && h > 0;
    if (!hasWaist && !hasHip) return null;

    const waistCm = hasWaist ? (unit === 'metric' ? w : w * INCH_TO_CM) : null;
    const hipCm = hasHip ? (unit === 'metric' ? h : h * INCH_TO_CM) : null;

    let waistToHeightRatio = null;
    let whtrStatus = null;
    if (waistCm && heightCm) {
        waistToHeightRatio = Number((waistCm / heightCm).toFixed(2));
        if (waistToHeightRatio < 0.4) whtrStatus = 'Underweight Risk';
        else if (waistToHeightRatio < 0.5) whtrStatus = 'Healthy (<0.50)';
        else if (waistToHeightRatio < 0.6) whtrStatus = 'Increased Risk';
        else whtrStatus = 'High Risk';
    }

    let waistToHipRatio = null;
    let whrStatus = null;
    if (waistCm && hipCm) {
        waistToHipRatio = Number((waistCm / hipCm).toFixed(2));
        if (gender === 'male') {
            if (waistToHipRatio <= 0.9) whrStatus = 'Low Risk (≤0.90)';
            else if (waistToHipRatio < 1.0) whrStatus = 'Moderate Risk';
            else whrStatus = 'High Risk (≥1.00)';
        } else {
            if (waistToHipRatio <= 0.85) whrStatus = 'Low Risk (≤0.85)';
            else if (waistToHipRatio < 0.9) whrStatus = 'Moderate Risk';
            else whrStatus = 'High Risk (≥0.90)';
        }
    }

    return {
        waistToHeightRatio,
        whtrStatus,
        waistToHipRatio,
        whrStatus,
    };
}

export function calculateBodyComposition({ gender, unit, heightCm, weightKg, neck, waist, hip }) {
    const n = parseFloat(neck);
    const w = parseFloat(waist);
    const h = parseFloat(hip);

    if (!Number.isFinite(n) || !Number.isFinite(w) || n <= 0 || w <= 0) {
        return null;
    }

    const neckCm = unit === 'metric' ? n : n * INCH_TO_CM;
    const waistCm = unit === 'metric' ? w : w * INCH_TO_CM;
    const hipCm = Number.isFinite(h) && h > 0 ? (unit === 'metric' ? h : h * INCH_TO_CM) : null;

    let bf = null;

    if (gender === 'male') {
        if (waistCm <= neckCm) {
            return { error: 'Waist measurement must be larger than neck measurement for US Navy calculation.' };
        }
        bf = 495 / (1.0324 - 0.19077 * Math.log10(waistCm - neckCm) + 0.15456 * Math.log10(heightCm)) - 450;
    } else {
        if (!hipCm) {
            return null;
        }
        if (waistCm + hipCm <= neckCm) {
            return { error: 'Waist + hip measurements must be larger than neck measurement for US Navy calculation.' };
        }
        bf = 495 / (1.29579 - 0.35004 * Math.log10(waistCm + hipCm - neckCm) + 0.221 * Math.log10(heightCm)) - 450;
    }

    if (!Number.isFinite(bf) || bf <= 2 || bf >= 75) {
        return { error: 'Body measurements produced an out-of-range US Navy estimate. Double-check units.' };
    }

    const bodyFatPct = Number(bf.toFixed(1));
    const fatMassKg = (weightKg * bodyFatPct) / 100;
    const leanMassKg = weightKg - fatMassKg;

    return {
        bodyFatPct,
        category: getBodyFatCategory(bodyFatPct, gender),
        fatMass: fromMetricWeight(fatMassKg, unit).toFixed(1),
        leanMass: fromMetricWeight(leanMassKg, unit).toFixed(1),
        unitLabel: unit === 'metric' ? 'kg' : 'lbs',
    };
}

export const WORKOUT_ACTIVITIES = {
    walking: { label: 'Walking (Moderate, 3.5 mph)', met: 3.5 },
    briskWalk: { label: 'Brisk Walking / Hiking', met: 4.5 },
    strength: { label: 'Strength / Weight Training', met: 5.0 },
    cycling: { label: 'Cycling (Moderate)', met: 7.5 },
    swimming: { label: 'Swimming (Freestyle)', met: 7.0 },
    hiit: { label: 'HIIT / Circuit Training', met: 8.5 },
    running: { label: 'Running (6 mph / 10 km/h)', met: 9.8 },
    yoga: { label: 'Yoga / Mobility Flow', met: 3.0 },
};

/**
 * Estimate calories burned from exercise using Compendium of Physical Activities MET values.
 * Formula: kcal/min = (MET * 3.5 * weightKg) / 200
 */
export function calculateWorkoutBurn({
    weightKg,
    activityKey = 'briskWalk',
    durationMin = 30,
    sessionsPerWeek = 3,
}) {
    if (!weightKg || weightKg <= 0) return null;
    const activity = WORKOUT_ACTIVITIES[activityKey] || WORKOUT_ACTIVITIES.briskWalk;
    const safeMinutes = Math.min(Math.max(Number(durationMin) || 0, 5), 240);
    const safeSessions = Math.min(Math.max(Math.round(Number(sessionsPerWeek) || 1), 1), 7);

    const kcalPerMin = (activity.met * 3.5 * weightKg) / 200;
    const sessionKcal = Math.round(kcalPerMin * safeMinutes);
    const weeklyKcal = sessionKcal * safeSessions;
    const dailyAvgKcal = Math.round(weeklyKcal / 7);

    return {
        activityLabel: activity.label,
        met: activity.met,
        durationMin: safeMinutes,
        sessionsPerWeek: safeSessions,
        sessionKcal,
        weeklyKcal,
        dailyAvgKcal,
    };
}
