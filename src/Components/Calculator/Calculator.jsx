import React, { useEffect, useRef, useState } from 'react';
import html2canvas from 'html2canvas';
import { motion as Motion, AnimatePresence } from 'framer-motion';
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    Tooltip as RechartsTooltip,
    ResponsiveContainer,
    CartesianGrid,
} from 'recharts';
import {
    FiDownload,
    FiFileText,
    FiRotateCcw,
    FiTrash2,
    FiChevronDown,
    FiChevronUp,
    FiDroplet,
    FiActivity,
    FiTarget,
    FiZap,
} from 'react-icons/fi';
import { useTheme } from '../../context/themeContext';
import chartPdf from '../../assets/BMI_Chart.pdf';
import {
    ACTIVITY_LEVELS,
    MACRO_PRESETS,
    toMetricHeightCm,
    toMetricWeightKg,
    calculateBMI,
    getBMICategory,
    getHealthyWeightRange,
    getBMIGaugePercent,
    calculateBMR,
    calculateTDEE,
    calculateGoalProjection,
    calculateMacros,
    calculateHydration,
    calculateBodyComposition,
} from '../../utils/healthMetrics';
import './Calculator.css';

const HISTORY_STORAGE_KEY = 'bmiHistory';

const Calculator = () => {
    const { theme } = useTheme();
    const resultRef = useRef(null);

    // Form State
    const [unit, setUnit] = useState('metric');
    const [age, setAge] = useState('');
    const [gender, setGender] = useState('male');
    const [height, setHeight] = useState('');
    const [heightFeet, setHeightFeet] = useState('');
    const [heightInches, setHeightInches] = useState('');
    const [weight, setWeight] = useState('');
    const [targetWeight, setTargetWeight] = useState('');
    const [activity, setActivity] = useState('1.55');
    const [goalMode, setGoalMode] = useState('auto');
    const [macroPreset, setMacroPreset] = useState('balanced');

    // Optional Body Composition State
    const [showBodyComp, setShowBodyComp] = useState(false);
    const [neck, setNeck] = useState('');
    const [waist, setWaist] = useState('');
    const [hip, setHip] = useState('');

    // Feedback & Results State
    const [formError, setFormError] = useState('');
    const [compWarning, setCompWarning] = useState('');
    const [report, setReport] = useState(null);

    const [history, setHistory] = useState(() => {
        try {
            const saved = localStorage.getItem(HISTORY_STORAGE_KEY);
            return saved ? JSON.parse(saved) : [];
        } catch {
            return [];
        }
    });

    useEffect(() => {
        try {
            localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
        } catch {
            // Ignore storage quota errors
        }
    }, [history]);

    const handleUnitSwitch = (nextUnit) => {
        if (nextUnit === unit) return;

        // Convert populated fields seamlessly between Metric and Imperial
        if (nextUnit === 'imperial') {
            if (height) {
                const totalIn = parseFloat(height) / 2.54;
                const ft = Math.floor(totalIn / 12);
                const inc = Math.round(totalIn % 12);
                setHeightFeet(String(ft));
                setHeightInches(String(inc));
                setHeight('');
            }
            if (weight) setWeight((parseFloat(weight) * 2.20462262).toFixed(1));
            if (targetWeight) setTargetWeight((parseFloat(targetWeight) * 2.20462262).toFixed(1));
            if (neck) setNeck((parseFloat(neck) / 2.54).toFixed(1));
            if (waist) setWaist((parseFloat(waist) / 2.54).toFixed(1));
            if (hip) setHip((parseFloat(hip) / 2.54).toFixed(1));
        } else {
            if (heightFeet || heightInches) {
                const totalIn = parseFloat(heightFeet || 0) * 12 + parseFloat(heightInches || 0);
                setHeight((totalIn * 2.54).toFixed(1));
                setHeightFeet('');
                setHeightInches('');
            }
            if (weight) setWeight((parseFloat(weight) / 2.20462262).toFixed(1));
            if (targetWeight) setTargetWeight((parseFloat(targetWeight) / 2.20462262).toFixed(1));
            if (neck) setNeck((parseFloat(neck) * 2.54).toFixed(1));
            if (waist) setWaist((parseFloat(waist) * 2.54).toFixed(1));
            if (hip) setHip((parseFloat(hip) * 2.54).toFixed(1));
        }

        setUnit(nextUnit);
        setFormError('');
        setCompWarning('');
    };

    const handleReset = () => {
        setAge('');
        setGender('male');
        setHeight('');
        setHeightFeet('');
        setHeightInches('');
        setWeight('');
        setTargetWeight('');
        setActivity('1.55');
        setGoalMode('auto');
        setNeck('');
        setWaist('');
        setHip('');
        setFormError('');
        setCompWarning('');
        setReport(null);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        setFormError('');
        setCompWarning('');

        const heightCm = toMetricHeightCm(unit, height, heightFeet, heightInches);
        const weightKg = toMetricWeightKg(unit, weight);
        const parsedAge = parseInt(age, 10);

        if (!Number.isFinite(parsedAge) || parsedAge < 10 || parsedAge > 120) {
            setFormError('Please enter a valid age between 10 and 120.');
            return;
        }
        if (!heightCm || heightCm < 80 || heightCm > 270) {
            setFormError('Please enter a realistic height.');
            return;
        }
        if (!weightKg || weightKg < 20 || weightKg > 400) {
            setFormError('Please enter a realistic weight.');
            return;
        }

        const targetKg = targetWeight ? toMetricWeightKg(unit, targetWeight) : null;
        if (targetWeight && (!targetKg || targetKg < 20 || targetKg > 400)) {
            setFormError('Please enter a valid target weight.');
            return;
        }

        const bmi = calculateBMI(weightKg, heightCm);
        const categoryInfo = getBMICategory(bmi);
        const bmiPrime = Number((bmi / 25).toFixed(2));
        const healthyRange = getHealthyWeightRange(heightCm, unit);
        const gaugePercent = getBMIGaugePercent(bmi);

        const bmr = calculateBMR(weightKg, heightCm, parsedAge, gender);
        const tdee = calculateTDEE(bmr, activity);
        const goalProjection = calculateGoalProjection(weightKg, targetKg, tdee, unit, goalMode);
        const hydration = calculateHydration(weightKg, activity);

        let bodyComposition = null;
        if (showBodyComp && (neck || waist || hip)) {
            const compResult = calculateBodyComposition({
                gender,
                unit,
                heightCm,
                weightKg,
                neck,
                waist,
                hip,
            });
            if (compResult?.error) {
                setCompWarning(compResult.error);
            } else {
                bodyComposition = compResult;
            }
        }

        const generatedReport = {
            unit,
            displayWeight: `${parseFloat(weight).toFixed(1)} ${unit === 'metric' ? 'kg' : 'lbs'}`,
            bmi,
            bmiPrime,
            categoryInfo,
            healthyRange,
            gaugePercent,
            bmr,
            tdee,
            goalProjection,
            hydration,
            bodyComposition,
        };

        setReport(generatedReport);

        const now = new Date();
        const newEntry = {
            id: now.getTime(),
            date: now.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
            fullDate:
                now.toLocaleDateString() +
                ' ' +
                now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            bmi,
            weightDisplay: generatedReport.displayWeight,
            tdee,
            bodyFatPct: bodyComposition?.bodyFatPct ?? null,
            category: categoryInfo.label,
            slug: categoryInfo.slug,
        };

        setHistory((prev) => [newEntry, ...prev].slice(0, 15));
    };

    const handleDeleteHistoryItem = (id) => {
        setHistory((prev) => prev.filter((item) => item.id !== id));
    };

    const handleClearHistory = () => {
        setHistory([]);
    };

    const handleExportPNG = async () => {
        if (!resultRef.current) return;
        const canvas = await html2canvas(resultRef.current, {
            backgroundColor: theme === 'dark' ? '#0f172a' : '#f1f5f9',
            scale: 2,
        });
        const link = document.createElement('a');
        link.download = `FitMetrics_Report_${new Date().toISOString().slice(0, 10)}.png`;
        link.href = canvas.toDataURL('image/png');
        link.click();
    };

    const handleExportCSV = () => {
        if (history.length === 0) return;
        const headers = ['Timestamp', 'BMI', 'Category', 'Weight', 'TDEE (kcal)', 'Body Fat (%)'];
        const rows = history.map((item) => [
            `"${item.fullDate}"`,
            item.bmi,
            `"${item.category}"`,
            `"${item.weightDisplay || '-'}"`,
            item.tdee || '-',
            item.bodyFatPct ?? '-',
        ]);
        const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `FitMetrics_History_${new Date().toISOString().slice(0, 10)}.csv`;
        link.click();
        URL.revokeObjectURL(url);
    };

    const activeMacros = report
        ? calculateMacros(report.goalProjection?.targetCalories || report.tdee, macroPreset)
        : null;

    const chartData = [...history].reverse();

    return (
        <section className="calculator-page">
            <div className="calc-page-header">
                <div>
                    <span className="calc-eyebrow">Body &amp; Metabolic Suite</span>
                    <h1>Health Metrics Calculator</h1>
                    <p>
                        Compute your BMI, healthy weight range, metabolic rate, daily macronutrients,
                        hydration needs, and body composition in one unified dashboard.
                    </p>
                </div>
                <a
                    href={chartPdf}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ref-pdf-link"
                >
                    <FiFileText /> WHO Chart (PDF)
                </a>
            </div>

            <div className="calculator-grid">
                {/* Left Column: Form */}
                <aside className="calc-panel form-panel">
                    <div className="panel-top">
                        <h2>Your Measurements</h2>
                        <div className="unit-switch" role="group" aria-label="Unit system">
                            <button
                                type="button"
                                className={unit === 'metric' ? 'active' : ''}
                                onClick={() => handleUnitSwitch('metric')}
                            >
                                Metric
                            </button>
                            <button
                                type="button"
                                className={unit === 'imperial' ? 'active' : ''}
                                onClick={() => handleUnitSwitch('imperial')}
                            >
                                Imperial
                            </button>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit} className="calc-form" noValidate>
                        <div className="form-row">
                            <div className="field">
                                <label htmlFor="age-input">Age</label>
                                <input
                                    id="age-input"
                                    type="number"
                                    min="10"
                                    max="120"
                                    placeholder="Years"
                                    value={age}
                                    onChange={(e) => setAge(e.target.value)}
                                    required
                                />
                            </div>
                            <div className="field">
                                <label htmlFor="gender-select">Sex</label>
                                <select
                                    id="gender-select"
                                    value={gender}
                                    onChange={(e) => setGender(e.target.value)}
                                >
                                    <option value="male">Male</option>
                                    <option value="female">Female</option>
                                </select>
                            </div>
                        </div>

                        <div className="field">
                            <label htmlFor="height-input">Height</label>
                            {unit === 'metric' ? (
                                <div className="input-unit-box">
                                    <input
                                        id="height-input"
                                        type="number"
                                        step="any"
                                        min="80"
                                        max="270"
                                        placeholder="e.g. 175"
                                        value={height}
                                        onChange={(e) => setHeight(e.target.value)}
                                        required
                                    />
                                    <span>cm</span>
                                </div>
                            ) : (
                                <div className="form-row">
                                    <div className="input-unit-box">
                                        <input
                                            id="height-input"
                                            type="number"
                                            min="2"
                                            max="8"
                                            placeholder="Feet"
                                            value={heightFeet}
                                            onChange={(e) => setHeightFeet(e.target.value)}
                                            required
                                        />
                                        <span>ft</span>
                                    </div>
                                    <div className="input-unit-box">
                                        <input
                                            type="number"
                                            min="0"
                                            max="11"
                                            step="any"
                                            placeholder="Inches"
                                            value={heightInches}
                                            onChange={(e) => setHeightInches(e.target.value)}
                                            required
                                        />
                                        <span>in</span>
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="form-row">
                            <div className="field">
                                <label htmlFor="weight-input">Current Weight</label>
                                <div className="input-unit-box">
                                    <input
                                        id="weight-input"
                                        type="number"
                                        step="any"
                                        min="20"
                                        placeholder={unit === 'metric' ? 'e.g. 72' : 'e.g. 158'}
                                        value={weight}
                                        onChange={(e) => setWeight(e.target.value)}
                                        required
                                    />
                                    <span>{unit === 'metric' ? 'kg' : 'lbs'}</span>
                                </div>
                            </div>

                            <div className="field">
                                <label htmlFor="target-weight-input">Target Weight (Opt)</label>
                                <div className="input-unit-box">
                                    <input
                                        id="target-weight-input"
                                        type="number"
                                        step="any"
                                        min="20"
                                        placeholder="Optional"
                                        value={targetWeight}
                                        onChange={(e) => setTargetWeight(e.target.value)}
                                    />
                                    <span>{unit === 'metric' ? 'kg' : 'lbs'}</span>
                                </div>
                            </div>
                        </div>

                        <div className="field">
                            <label htmlFor="activity-select">Activity Level</label>
                            <select
                                id="activity-select"
                                value={activity}
                                onChange={(e) => setActivity(e.target.value)}
                            >
                                {ACTIVITY_LEVELS.map((lvl) => (
                                    <option key={lvl.value} value={lvl.value}>
                                        {lvl.label}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {!targetWeight && (
                            <div className="field">
                                <label htmlFor="goal-mode-select">Calorie Goal</label>
                                <select
                                    id="goal-mode-select"
                                    value={goalMode}
                                    onChange={(e) => setGoalMode(e.target.value)}
                                >
                                    <option value="auto">Maintain Current Weight</option>
                                    <option value="lose">Fat Loss (−500 kcal/day)</option>
                                    <option value="gain">Lean Muscle Gain (+350 kcal/day)</option>
                                </select>
                            </div>
                        )}

                        {/* Optional Body Composition Accordion */}
                        <div className="accordion-box">
                            <button
                                type="button"
                                className="accordion-trigger"
                                onClick={() => setShowBodyComp((prev) => !prev)}
                                aria-expanded={showBodyComp}
                            >
                                <span>Body Composition (Optional — US Navy Method)</span>
                                {showBodyComp ? <FiChevronUp /> : <FiChevronDown />}
                            </button>

                            <AnimatePresence initial={false}>
                                {showBodyComp && (
                                    <Motion.div
                                        className="accordion-body"
                                        initial={{ height: 0, opacity: 0 }}
                                        animate={{ height: 'auto', opacity: 1 }}
                                        exit={{ height: 0, opacity: 0 }}
                                        transition={{ duration: 0.25 }}
                                    >
                                        <p className="accordion-hint">
                                            Add circumference measurements to estimate Body Fat %, Lean Mass,
                                            and Waist-to-Height Ratio.
                                        </p>
                                        <div className="form-row">
                                            <div className="field">
                                                <label htmlFor="neck-input">Neck</label>
                                                <div className="input-unit-box">
                                                    <input
                                                        id="neck-input"
                                                        type="number"
                                                        step="any"
                                                        min="1"
                                                        placeholder={unit === 'metric' ? '38' : '15'}
                                                        value={neck}
                                                        onChange={(e) => setNeck(e.target.value)}
                                                    />
                                                    <span>{unit === 'metric' ? 'cm' : 'in'}</span>
                                                </div>
                                            </div>
                                            <div className="field">
                                                <label htmlFor="waist-input">Waist</label>
                                                <div className="input-unit-box">
                                                    <input
                                                        id="waist-input"
                                                        type="number"
                                                        step="any"
                                                        min="1"
                                                        placeholder={unit === 'metric' ? '82' : '32'}
                                                        value={waist}
                                                        onChange={(e) => setWaist(e.target.value)}
                                                    />
                                                    <span>{unit === 'metric' ? 'cm' : 'in'}</span>
                                                </div>
                                            </div>
                                            {gender === 'female' && (
                                                <div className="field">
                                                    <label htmlFor="hip-input">Hip</label>
                                                    <div className="input-unit-box">
                                                        <input
                                                            id="hip-input"
                                                            type="number"
                                                            step="any"
                                                            min="1"
                                                            placeholder={unit === 'metric' ? '96' : '38'}
                                                            value={hip}
                                                            onChange={(e) => setHip(e.target.value)}
                                                        />
                                                        <span>{unit === 'metric' ? 'cm' : 'in'}</span>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </Motion.div>
                                )}
                            </AnimatePresence>
                        </div>

                        {formError && <p className="form-alert error">{formError}</p>}
                        {compWarning && <p className="form-alert warning">{compWarning}</p>}

                        <div className="form-actions">
                            <button type="submit" className="btn-calculate">
                                Calculate Report
                            </button>
                            <button
                                type="button"
                                className="btn-reset"
                                onClick={handleReset}
                                title="Reset form"
                            >
                                <FiRotateCcw /> Reset
                            </button>
                        </div>
                    </form>
                </aside>

                {/* Right Column: Dashboard Results & History */}
                <div className="results-column">
                    <AnimatePresence mode="wait">
                        {report ? (
                            <Motion.div
                                key="report-view"
                                initial={{ opacity: 0, y: 16 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -12 }}
                                transition={{ duration: 0.3 }}
                                className="report-stack"
                            >
                                <div ref={resultRef} className="report-capture-area">
                                    {/* Primary BMI Hero Card */}
                                    <div className="calc-panel bmi-hero-card">
                                        <div className="bmi-hero-top">
                                            <div>
                                                <span className="kpi-label">Body Mass Index</span>
                                                <div className="bmi-score-row">
                                                    <strong className="bmi-score">{report.bmi}</strong>
                                                    <span className={`category-pill ${report.categoryInfo.slug}`}>
                                                        {report.categoryInfo.label}
                                                    </span>
                                                </div>
                                                <span className="bmi-sub-detail">
                                                    WHO: {report.categoryInfo.detailedLabel} &bull; BMI Prime:{' '}
                                                    <strong>{report.bmiPrime}</strong>
                                                </span>
                                            </div>

                                            <div className="healthy-range-box">
                                                <span className="kpi-label">Healthy Weight Range</span>
                                                <strong>
                                                    {report.healthyRange.min} – {report.healthyRange.max}{' '}
                                                    {report.healthyRange.unitLabel}
                                                </strong>
                                                <span className="bmi-sub-detail">For your height</span>
                                            </div>
                                        </div>

                                        {/* Continuous BMI Gauge */}
                                        <div className="bmi-gauge-wrap">
                                            <div className="bmi-gauge-track">
                                                <div className="seg seg-under" />
                                                <div className="seg seg-norm" />
                                                <div className="seg seg-over" />
                                                <div className="seg seg-obese" />
                                                <Motion.div
                                                    className="bmi-gauge-marker"
                                                    initial={{ left: '0%' }}
                                                    animate={{ left: `${report.gaugePercent}%` }}
                                                    transition={{ type: 'spring', stiffness: 120, damping: 16 }}
                                                />
                                            </div>
                                            <div className="bmi-gauge-ticks">
                                                <span>15</span>
                                                <span>18.5</span>
                                                <span>25</span>
                                                <span>30</span>
                                                <span>40+</span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Metabolic & Hydration KPIs */}
                                    <div className="kpi-grid">
                                        <div className="calc-panel kpi-card">
                                            <div className="kpi-icon blue">
                                                <FiActivity />
                                            </div>
                                            <span className="kpi-label">Basal Metabolic Rate</span>
                                            <strong className="kpi-value">
                                                {report.bmr} <small>kcal/day</small>
                                            </strong>
                                            <span className="kpi-hint">Calories burned at complete rest</span>
                                        </div>

                                        <div className="calc-panel kpi-card highlight">
                                            <div className="kpi-icon amber">
                                                <FiZap />
                                            </div>
                                            <span className="kpi-label">Maintenance (TDEE)</span>
                                            <strong className="kpi-value">
                                                {report.tdee} <small>kcal/day</small>
                                            </strong>
                                            <span className="kpi-hint">Estimated daily burn with activity</span>
                                        </div>

                                        <div className="calc-panel kpi-card">
                                            <div className="kpi-icon cyan">
                                                <FiDroplet />
                                            </div>
                                            <span className="kpi-label">Daily Hydration</span>
                                            <strong className="kpi-value">
                                                {report.hydration.liters} <small>L/day</small>
                                            </strong>
                                            <span className="kpi-hint">
                                                ~{report.hydration.glasses} glasses ({report.hydration.ounces} oz)
                                            </span>
                                        </div>
                                    </div>

                                    {/* Optional Body Composition Card */}
                                    {report.bodyComposition && (
                                        <div className="calc-panel body-comp-card">
                                            <div className="section-title-row">
                                                <h3>Body Composition Analysis</h3>
                                                <span className="tag-muted">US Navy Method</span>
                                            </div>
                                            <div className="comp-stats-grid">
                                                <div className="comp-stat">
                                                    <span>Body Fat %</span>
                                                    <strong>{report.bodyComposition.bodyFatPct}%</strong>
                                                    <small>{report.bodyComposition.category}</small>
                                                </div>
                                                <div className="comp-stat">
                                                    <span>Lean Body Mass</span>
                                                    <strong>
                                                        {report.bodyComposition.leanMass}{' '}
                                                        {report.bodyComposition.unitLabel}
                                                    </strong>
                                                    <small>Muscle, bone &amp; organs</small>
                                                </div>
                                                <div className="comp-stat">
                                                    <span>Fat Mass</span>
                                                    <strong>
                                                        {report.bodyComposition.fatMass}{' '}
                                                        {report.bodyComposition.unitLabel}
                                                    </strong>
                                                    <small>Adipose tissue</small>
                                                </div>
                                                <div className="comp-stat">
                                                    <span>Waist-to-Height</span>
                                                    <strong>{report.bodyComposition.waistToHeightRatio}</strong>
                                                    <small>{report.bodyComposition.whtrStatus} (&lt;0.50 ideal)</small>
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {/* Macronutrient Targets */}
                                    {activeMacros && (
                                        <div className="calc-panel macro-card">
                                            <div className="macro-top-row">
                                                <div>
                                                    <h3>Daily Macronutrient Targets</h3>
                                                    <p className="macro-sub">
                                                        Target Intake: <strong>{activeMacros.dailyCalories} kcal/day</strong>
                                                    </p>
                                                </div>
                                                <select
                                                    aria-label="Macro diet split"
                                                    className="macro-preset-select"
                                                    value={macroPreset}
                                                    onChange={(e) => setMacroPreset(e.target.value)}
                                                >
                                                    {Object.entries(MACRO_PRESETS).map(([key, item]) => (
                                                        <option key={key} value={key}>
                                                            {item.label}
                                                        </option>
                                                    ))}
                                                </select>
                                            </div>

                                            <div className="macro-stack-bar" aria-hidden="true">
                                                <div
                                                    className="bar-protein"
                                                    style={{ width: `${activeMacros.proteinPct}%` }}
                                                />
                                                <div
                                                    className="bar-carbs"
                                                    style={{ width: `${activeMacros.carbsPct}%` }}
                                                />
                                                <div
                                                    className="bar-fats"
                                                    style={{ width: `${activeMacros.fatsPct}%` }}
                                                />
                                            </div>

                                            <div className="macro-breakdown">
                                                <div className="macro-pill protein">
                                                    <span className="dot" />
                                                    <div>
                                                        <strong>{activeMacros.protein}g</strong>
                                                        <span>Protein ({activeMacros.proteinPct}%)</span>
                                                    </div>
                                                </div>
                                                <div className="macro-pill carbs">
                                                    <span className="dot" />
                                                    <div>
                                                        <strong>{activeMacros.carbs}g</strong>
                                                        <span>Carbs ({activeMacros.carbsPct}%)</span>
                                                    </div>
                                                </div>
                                                <div className="macro-pill fats">
                                                    <span className="dot" />
                                                    <div>
                                                        <strong>{activeMacros.fats}g</strong>
                                                        <span>Fats ({activeMacros.fatsPct}%)</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {/* Goal & Clinical Tip */}
                                    <div className="insights-grid">
                                        {report.goalProjection && (
                                            <div className="calc-panel insight-banner goal">
                                                <FiTarget className="insight-icon" />
                                                <div>
                                                    <strong>Weight Goal Projection</strong>
                                                    {report.goalProjection.days > 0 ? (
                                                        <p>
                                                            To {report.goalProjection.action.toLowerCase()}{' '}
                                                            <strong>
                                                                {report.goalProjection.diffDisplay}{' '}
                                                                {report.goalProjection.unitLabel}
                                                            </strong>
                                                            , aim for{' '}
                                                            <strong>{report.goalProjection.targetCalories} kcal/day</strong>{' '}
                                                            (est. {report.goalProjection.days} days / ~
                                                            {report.goalProjection.weeks} weeks).
                                                        </p>
                                                    ) : report.goalProjection.days === 0 ? (
                                                        <p>
                                                            Maintain at{' '}
                                                            <strong>{report.goalProjection.targetCalories} kcal/day</strong>{' '}
                                                            to hold your current weight.
                                                        </p>
                                                    ) : (
                                                        <p>
                                                            Recommended intake for{' '}
                                                            <strong>{report.goalProjection.action.toLowerCase()}</strong>:{' '}
                                                            <strong>{report.goalProjection.targetCalories} kcal/day</strong>.
                                                        </p>
                                                    )}
                                                </div>
                                            </div>
                                        )}

                                        <div className="calc-panel insight-banner tip">
                                            <div>
                                                <strong>Actionable Recommendation</strong>
                                                <p>{report.categoryInfo.tip}</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="export-actions-bar">
                                    <button type="button" className="btn-export" onClick={handleExportPNG}>
                                        <FiDownload /> Export Report (PNG)
                                    </button>
                                </div>
                            </Motion.div>
                        ) : (
                            <Motion.div
                                key="empty-state"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="calc-panel empty-dashboard"
                            >
                                <div className="empty-icon">
                                    <FiActivity size={36} />
                                </div>
                                <h2>Ready to Analyze Your Metrics</h2>
                                <p>
                                    Enter your age, height, weight, and activity level on the left to
                                    generate your full BMI, metabolic, macro, and hydration report.
                                </p>
                            </Motion.div>
                        )}
                    </AnimatePresence>

                    {/* Progress History & Chart */}
                    {history.length > 0 && (
                        <div className="calc-panel history-panel">
                            <div className="history-top">
                                <div>
                                    <h3>Progress History</h3>
                                    <p>Last {history.length} saved check-ins</p>
                                </div>
                                <div className="history-buttons">
                                    <button type="button" className="btn-ghost" onClick={handleExportCSV}>
                                        <FiDownload size={14} /> CSV
                                    </button>
                                    <button
                                        type="button"
                                        className="btn-ghost danger"
                                        onClick={handleClearHistory}
                                    >
                                        <FiTrash2 size={14} /> Clear
                                    </button>
                                </div>
                            </div>

                            {history.length > 1 && (
                                <div className="chart-wrap">
                                    <ResponsiveContainer width="100%" height={200}>
                                        <LineChart data={chartData} margin={{ top: 10, right: 16, bottom: 0, left: -16 }}>
                                            <CartesianGrid strokeDasharray="3 3" opacity={0.2} vertical={false} />
                                            <XAxis
                                                dataKey="date"
                                                tick={{ fontSize: 11, fill: '#94a3b8' }}
                                                axisLine={false}
                                                tickLine={false}
                                            />
                                            <YAxis
                                                domain={['auto', 'auto']}
                                                tick={{ fontSize: 11, fill: '#94a3b8' }}
                                                axisLine={false}
                                                tickLine={false}
                                            />
                                            <RechartsTooltip
                                                contentStyle={{
                                                    backgroundColor: theme === 'dark' ? '#1e293b' : '#ffffff',
                                                    borderColor: 'rgba(148,163,184,0.25)',
                                                    borderRadius: '10px',
                                                    fontSize: '13px',
                                                }}
                                            />
                                            <Line
                                                type="monotone"
                                                dataKey="bmi"
                                                name="BMI"
                                                stroke="#0ea5e9"
                                                strokeWidth={3}
                                                dot={{ r: 4, fill: '#0ea5e9', strokeWidth: 2, stroke: '#ffffff' }}
                                                activeDot={{ r: 6 }}
                                            />
                                        </LineChart>
                                    </ResponsiveContainer>
                                </div>
                            )}

                            <ul className="history-rows">
                                {history.map((item) => (
                                    <li key={item.id} className="history-row">
                                        <div className="history-meta">
                                            <span className="history-time">{item.fullDate}</span>
                                            <span className="history-sub">
                                                {item.weightDisplay}
                                                {item.bodyFatPct ? ` • ${item.bodyFatPct}% BF` : ''}
                                                {item.tdee ? ` • ${item.tdee} kcal` : ''}
                                            </span>
                                        </div>
                                        <div className="history-right">
                                            <span className="history-bmi-val">{item.bmi}</span>
                                            <span className={`category-pill small ${item.slug}`}>
                                                {item.category}
                                            </span>
                                            <button
                                                type="button"
                                                className="delete-item-btn"
                                                onClick={() => handleDeleteHistoryItem(item.id)}
                                                aria-label="Delete history entry"
                                            >
                                                ×
                                            </button>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
};

export default Calculator;
