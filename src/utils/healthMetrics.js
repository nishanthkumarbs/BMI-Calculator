const KG_TO_LBS = 2.20462262;
const INCH_TO_CM = 2.54;

export const ACTIVITY_LEVELS = [
    { value: '1.2', label: 'Sedentary (Desk job, little exercise)' },
    { value: '1.375', label: 'Lightly Active (1–3 days/week)' },
    { value: '1.55', label: 'Moderately Active (3–5 days/week)' },
    { value: '1.725', label: 'Very Active (6–7 days/week)' },
    { value: '1.9', label: 'Extra Active (Physical job / athlete)' },
];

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
        label: 'Athletic / Endurance (25P / 55C / 20F)',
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

export function getBMICategory(bmi) {
    if (bmi < 16) {
        return {
            label: 'Underweight',
            detailedLabel: 'Severe Thinness',
            slug: 'underweight',
            tip: 'Your BMI is significantly below the healthy range. Consider consulting a healthcare professional or registered dietitian for a structured nutrition plan.',
        };
    }
    if (bmi < 18.5) {
        return {
            label: 'Underweight',
            detailedLabel: bmi < 17 ? 'Moderate Thinness' : 'Mild Thinness',
            slug: 'underweight',
            tip: 'Add calorie-dense, nutritious foods like nuts, avocados, whole grains, and pair them with progressive resistance training.',
        };
    }
    if (bmi < 25) {
        return {
            label: 'Normal',
            detailedLabel: 'Healthy Weight',
            slug: 'normal',
            tip: 'Great baseline! Maintain a balanced diet rich in whole foods and aim for at least 150 minutes of moderate aerobic activity weekly.',
        };
    }
    if (bmi < 30) {
        return {
            label: 'Overweight',
            detailedLabel: 'Pre-Obese',
            slug: 'overweight',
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

export function calculateGoalProjection(currentWeightKg, targetWeightKg, tdee, unit, goalMode = 'auto') {
    if (!tdee) return null;

    if (targetWeightKg) {
        const diffKg = currentWeightKg - targetWeightKg;
        if (Math.abs(diffKg) <= 0.2) {
            return {
                action: 'Maintain',
                days: 0,
                weeks: 0,
                diffDisplay: '0',
                unitLabel: unit === 'metric' ? 'kg' : 'lbs',
                targetCalories: tdee,
            };
        }

        const isLoss = diffKg > 0;
        const dailyDelta = isLoss ? -500 : 400;
        const totalKcal = Math.abs(diffKg) * 7700;
        const days = Math.ceil(totalKcal / Math.abs(dailyDelta));
        const targetCalories = Math.max(1200, tdee + dailyDelta);

        return {
            action: isLoss ? 'Lose' : 'Gain',
            days,
            weeks: Math.ceil(days / 7),
            diffDisplay: fromMetricWeight(Math.abs(diffKg), unit).toFixed(1),
            unitLabel: unit === 'metric' ? 'kg' : 'lbs',
            targetCalories,
        };
    }

    if (goalMode === 'lose') {
        return {
            action: 'Lose',
            days: null,
            weeks: null,
            diffDisplay: null,
            unitLabel: unit === 'metric' ? 'kg' : 'lbs',
            targetCalories: Math.max(1200, tdee - 500),
        };
    }

    if (goalMode === 'gain') {
        return {
            action: 'Gain',
            days: null,
            weeks: null,
            diffDisplay: null,
            unitLabel: unit === 'metric' ? 'kg' : 'lbs',
            targetCalories: tdee + 350,
        };
    }

    return {
        action: 'Maintain',
        days: 0,
        weeks: 0,
        diffDisplay: null,
        unitLabel: unit === 'metric' ? 'kg' : 'lbs',
        targetCalories: tdee,
    };
}

export function calculateMacros(dailyCalories, presetKey = 'balanced') {
    if (!dailyCalories) return null;
    const preset = MACRO_PRESETS[presetKey] || MACRO_PRESETS.balanced;
    const protein = Math.round((dailyCalories * preset.proteinPct) / 4);
    const carbs = Math.round((dailyCalories * preset.carbsPct) / 4);
    const fats = Math.round((dailyCalories * preset.fatsPct) / 9);

    return {
        dailyCalories,
        protein,
        carbs,
        fats,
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

export function calculateBodyComposition({ gender, unit, heightCm, weightKg, neck, waist, hip }) {
    const n = parseFloat(neck);
    const w = parseFloat(waist);
    const h = parseFloat(hip);

    if (!Number.isFinite(n) || !Number.isFinite(w) || n <= 0 || w <= 0) {
        return null;
    }

    const neckCm = unit === 'metric' ? n : n * INCH_TO_CM;
    const waistCm = unit === 'metric' ? w : w * INCH_TO_CM;
    const hipCm = unit === 'metric' ? h : h * INCH_TO_CM;

    let bf = null;

    if (gender === 'male') {
        if (waistCm <= neckCm) {
            return { error: 'Waist measurement must be larger than neck measurement.' };
        }
        bf = 495 / (1.0324 - 0.19077 * Math.log10(waistCm - neckCm) + 0.15456 * Math.log10(heightCm)) - 450;
    } else {
        if (!Number.isFinite(h) || h <= 0) {
            return null;
        }
        if (waistCm + hipCm <= neckCm) {
            return { error: 'Waist + hip measurements must be larger than neck measurement.' };
        }
        bf = 495 / (1.29579 - 0.35004 * Math.log10(waistCm + hipCm - neckCm) + 0.221 * Math.log10(heightCm)) - 450;
    }

    if (!Number.isFinite(bf) || bf <= 2 || bf >= 75) {
        return { error: 'Body measurements produced an out-of-range estimate. Double-check units.' };
    }

    const bodyFatPct = Number(bf.toFixed(1));
    const fatMassKg = (weightKg * bodyFatPct) / 100;
    const leanMassKg = weightKg - fatMassKg;
    const whtr = Number((waistCm / heightCm).toFixed(2));

    let whtrStatus = 'Healthy';
    if (whtr < 0.4) whtrStatus = 'Underweight Risk';
    else if (whtr >= 0.6) whtrStatus = 'High Risk';
    else if (whtr >= 0.5) whtrStatus = 'Increased Risk';

    return {
        bodyFatPct,
        category: getBodyFatCategory(bodyFatPct, gender),
        fatMass: fromMetricWeight(fatMassKg, unit).toFixed(1),
        leanMass: fromMetricWeight(leanMassKg, unit).toFixed(1),
        unitLabel: unit === 'metric' ? 'kg' : 'lbs',
        waistToHeightRatio: whtr,
        whtrStatus,
    };
}
