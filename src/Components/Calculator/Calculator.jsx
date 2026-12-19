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
    FiInfo,
    FiPercent,
    FiHeart,
    FiSliders,
    FiCopy,
    FiCheck,
    FiUserPlus,
    FiUsers,
    FiAward,
} from 'react-icons/fi';
import { useTheme } from '../../context/themeContext';
import chartPdf from '../../assets/BMI_Chart.pdf';
import {
    ACTIVITY_LEVELS,
    GOAL_MODES,
    MACRO_PRESETS,
    toMetricHeightCm,
    toMetricWeightKg,
    fromMetricWeight,
    calculateBMI,
    isChildOrTeen,
    getBMICategory,
    getHealthyWeightRange,
    calculateIdealBodyWeight,
    getBMIGaugePercent,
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
} from '../../utils/healthMetrics';
import {
    DEFAULT_FORM_VALUES,
    createProfile,
    loadProfilesState,
    saveProfilesState,
} from '../../utils/profilesStorage';
import './Calculator.css';

const Calculator = () => {
    const { theme } = useTheme();
    const resultRef = useRef(null);

    // Multi-profile state
    const [profilesState, setProfilesState] = useState(() => loadProfilesState());
    const [addingProfile, setAddingProfile] = useState(false);
    const [newProfileName, setNewProfileName] = useState('');

    const activeProfile =
        profilesState.profiles.find((p) => p.id === profilesState.activeProfileId) ||
        profilesState.profiles[0];
    const inputs = activeProfile.inputs;
    const history = activeProfile.history;

    // UI State
    const [showBodyComp, setShowBodyComp] = useState(false);
    const [formError, setFormError] = useState('');
    const [compWarning, setCompWarning] = useState('');
    const [report, setReport] = useState(null);
    const [copied, setCopied] = useState(false);
    const [chartMetric, setChartMetric] = useState('bmi'); // 'bmi' | 'weight'

    // Interactive What-If Simulator State
    const [simWeightKg, setSimWeightKg] = useState(null);
    const [weeklyPaceKg, setWeeklyPaceKg] = useState(0.5);

    useEffect(() => {
        saveProfilesState(profilesState);
    }, [profilesState]);

    const updateActiveInputs = (patch) => {
        setProfilesState((prev) => ({
            ...prev,
            profiles: prev.profiles.map((p) =>
                p.id === prev.activeProfileId
                    ? { ...p, inputs: { ...p.inputs, ...patch } }
                    : p
            ),
        }));
    };

    const handleProfileSelect = (id) => {
        setProfilesState((prev) => ({ ...prev, activeProfileId: id }));
        setReport(null);
        setFormError('');
        setCompWarning('');
        setSimWeightKg(null);
    };

    const handleCreateProfile = (e) => {
        e.preventDefault();
        const trimmed = newProfileName.trim();
        if (!trimmed) return;
        const created = createProfile(trimmed);
        setProfilesState((prev) => ({
            profiles: [...prev.profiles, created],
            activeProfileId: created.id,
        }));
        setNewProfileName('');
        setAddingProfile(false);
        setReport(null);
        setFormError('');
        setCompWarning('');
        setSimWeightKg(null);
    };

    const handleDeleteProfile = (id) => {
        if (profilesState.profiles.length <= 1) return;
        setProfilesState((prev) => {
            const remaining = prev.profiles.filter((p) => p.id !== id);
            const nextActive =
                prev.activeProfileId === id ? remaining[0].id : prev.activeProfileId;
            return { profiles: remaining, activeProfileId: nextActive };
        });
        setReport(null);
        setSimWeightKg(null);
    };

    const youthInputActive = inputs.age !== '' && isChildOrTeen(inputs.age);

    const handleUnitSwitch = (nextUnit) => {
        if (nextUnit === inputs.unit) return;
        const patch = { unit: nextUnit };

        if (nextUnit === 'imperial') {
            if (inputs.height) {
                const totalIn = parseFloat(inputs.height) / 2.54;
                patch.heightFeet = String(Math.floor(totalIn / 12));
                patch.heightInches = String(Math.round(totalIn % 12));
                patch.height = '';
            }
            if (inputs.weight) patch.weight = (parseFloat(inputs.weight) * 2.20462262).toFixed(1);
            if (inputs.targetWeight)
                patch.targetWeight = (parseFloat(inputs.targetWeight) * 2.20462262).toFixed(1);
            if (inputs.neck) patch.neck = (parseFloat(inputs.neck) / 2.54).toFixed(1);
            if (inputs.waist) patch.waist = (parseFloat(inputs.waist) / 2.54).toFixed(1);
            if (inputs.hip) patch.hip = (parseFloat(inputs.hip) / 2.54).toFixed(1);
        } else {
            if (inputs.heightFeet || inputs.heightInches) {
                const totalIn =
                    parseFloat(inputs.heightFeet || 0) * 12 + parseFloat(inputs.heightInches || 0);
                patch.height = (totalIn * 2.54).toFixed(1);
                patch.heightFeet = '';
                patch.heightInches = '';
            }
            if (inputs.weight) patch.weight = (parseFloat(inputs.weight) / 2.20462262).toFixed(1);
            if (inputs.targetWeight)
                patch.targetWeight = (parseFloat(inputs.targetWeight) / 2.20462262).toFixed(1);
            if (inputs.neck) patch.neck = (parseFloat(inputs.neck) * 2.54).toFixed(1);
            if (inputs.waist) patch.waist = (parseFloat(inputs.waist) * 2.54).toFixed(1);
            if (inputs.hip) patch.hip = (parseFloat(inputs.hip) * 2.54).toFixed(1);
        }

        updateActiveInputs(patch);
        setFormError('');
        setCompWarning('');
    };

    const handleGoalChange = (nextGoal) => {
        const suggestedPreset = GOAL_MODES[nextGoal]?.defaultPreset;
        updateActiveInputs({
            goalMode: nextGoal,
            ...(suggestedPreset ? { macroPreset: suggestedPreset } : {}),
        });
    };

    const handleReset = () => {
        updateActiveInputs({ ...DEFAULT_FORM_VALUES });
        setFormError('');
        setCompWarning('');
        setReport(null);
        setSimWeightKg(null);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        setFormError('');
        setCompWarning('');

        const heightCm = toMetricHeightCm(
            inputs.unit,
            inputs.height,
            inputs.heightFeet,
            inputs.heightInches
        );
        const weightKg = toMetricWeightKg(inputs.unit, inputs.weight);
        const parsedAge = parseInt(inputs.age, 10);

        if (!Number.isFinite(parsedAge) || parsedAge < 2 || parsedAge > 120) {
            setFormError('Please enter a valid age between 2 and 120.');
            return;
        }
        if (!heightCm || heightCm < 50 || heightCm > 270) {
            setFormError('Please enter a realistic height.');
            return;
        }
        if (!weightKg || weightKg < 8 || weightKg > 400) {
            setFormError('Please enter a realistic weight.');
            return;
        }

        const targetKg = inputs.targetWeight ? toMetricWeightKg(inputs.unit, inputs.targetWeight) : null;
        if (inputs.targetWeight && (!targetKg || targetKg < 8 || targetKg > 400)) {
            setFormError('Please enter a valid target weight.');
            return;
        }

        const bmi = calculateBMI(weightKg, heightCm);
        const categoryInfo = getBMICategory(bmi, parsedAge);
        const bmiPrime = Number((bmi / 25).toFixed(2));
        const healthyRange = getHealthyWeightRange(heightCm, inputs.unit);
        const idealBodyWeight = !categoryInfo.isChildTeen
            ? calculateIdealBodyWeight(heightCm, inputs.gender, inputs.unit)
            : null;
        const gaugePercent = getBMIGaugePercent(bmi);

        const bmr = calculateBMR(weightKg, heightCm, parsedAge, inputs.gender);
        const tdee = calculateTDEE(bmr, inputs.activity);
        const goalProjection = calculateGoalProjection(
            weightKg,
            targetKg,
            tdee,
            inputs.unit,
            inputs.goalMode
        );

        if (goalProjection?.goalKey && goalProjection.goalKey !== inputs.goalMode) {
            updateActiveInputs({ goalMode: goalProjection.goalKey });
        }

        const hydration = calculateHydration(weightKg, inputs.activity);
        const heartRateZones = calculateHeartRateZones(parsedAge);
        const deurenbergEstimate = calculateDeurenbergBodyFat(bmi, parsedAge, inputs.gender);
        const fatDistribution = showBodyComp
            ? calculateFatDistribution({
                  gender: inputs.gender,
                  unit: inputs.unit,
                  heightCm,
                  waist: inputs.waist,
                  hip: inputs.hip,
              })
            : null;

        let navyBodyComp = null;
        if (showBodyComp && inputs.neck && inputs.waist) {
            const compResult = calculateBodyComposition({
                gender: inputs.gender,
                unit: inputs.unit,
                heightCm,
                weightKg,
                neck: inputs.neck,
                waist: inputs.waist,
                hip: inputs.hip,
            });
            if (compResult?.error) {
                setCompWarning(compResult.error);
            } else {
                navyBodyComp = compResult;
            }
        }

        const generatedReport = {
            profileName: activeProfile.name,
            unit: inputs.unit,
            age: parsedAge,
            gender: inputs.gender,
            heightCm,
            weightKg,
            displayWeight: `${parseFloat(inputs.weight).toFixed(1)} ${inputs.unit === 'metric' ? 'kg' : 'lbs'}`,
            bmi,
            bmiPrime,
            categoryInfo,
            healthyRange,
            idealBodyWeight,
            gaugePercent,
            bmr,
            tdee,
            goalProjection,
            hydration,
            heartRateZones,
            deurenbergEstimate,
            fatDistribution,
            navyBodyComp,
        };

        setReport(generatedReport);
        setSimWeightKg(Number((targetKg || weightKg).toFixed(1)));

        const now = new Date();
        const newEntry = {
            id: now.getTime(),
            date: now.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
            fullDate:
                now.toLocaleDateString() +
                ' ' +
                now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            bmi,
            weightKg: Number(weightKg.toFixed(1)),
            weightLbs: Number(fromMetricWeight(weightKg, 'imperial').toFixed(1)),
            weightDisplay: generatedReport.displayWeight,
            tdee,
            bodyFatPct: navyBodyComp?.bodyFatPct ?? deurenbergEstimate?.bodyFatPct ?? null,
            category: categoryInfo.label,
            slug: categoryInfo.slug,
        };

        setProfilesState((prev) => ({
            ...prev,
            profiles: prev.profiles.map((p) =>
                p.id === prev.activeProfileId
                    ? { ...p, history: [newEntry, ...p.history].slice(0, 20) }
                    : p
            ),
        }));
    };

    const handleDeleteHistoryItem = (id) => {
        setProfilesState((prev) => ({
            ...prev,
            profiles: prev.profiles.map((p) =>
                p.id === prev.activeProfileId
                    ? { ...p, history: p.history.filter((item) => item.id !== id) }
                    : p
            ),
        }));
    };

    const handleClearHistory = () => {
        setProfilesState((prev) => ({
            ...prev,
            profiles: prev.profiles.map((p) =>
                p.id === prev.activeProfileId ? { ...p, history: [] } : p
            ),
        }));
    };

    const handleExportPNG = async () => {
        if (!resultRef.current) return;
        const canvas = await html2canvas(resultRef.current, {
            backgroundColor: theme === 'dark' ? '#0f172a' : '#f1f5f9',
            scale: 2,
        });
        const link = document.createElement('a');
        link.download = `FitMetrics_${activeProfile.name}_${new Date().toISOString().slice(0, 10)}.png`;
        link.href = canvas.toDataURL('image/png');
        link.click();
    };

    const handleCopySummary = async () => {
        if (!report) return;
        const activeMacrosSnapshot = calculateMacros(report.tdee, inputs.goalMode, inputs.macroPreset);
        const lines = [
            `FitMetrics Pro Report — ${report.profileName}`,
            `BMI: ${report.bmi} (${report.categoryInfo.detailedLabel})`,
            `Weight: ${report.displayWeight}`,
            `BMR (Mifflin-St Jeor): ${report.bmr} kcal/day`,
            `Maintenance Calories (TDEE): ${report.tdee} kcal/day`,
            `Body Fat % (${report.deurenbergEstimate.formula}): ${report.deurenbergEstimate.bodyFatPct}%`,
            `Daily Hydration: ${report.hydration.liters} L (${report.hydration.glasses} glasses)`,
            activeMacrosSnapshot
                ? `Macros (${activeMacrosSnapshot.goalLabel} - ${activeMacrosSnapshot.dailyCalories} kcal): ${activeMacrosSnapshot.protein}g P / ${activeMacrosSnapshot.carbs}g C / ${activeMacrosSnapshot.fats}g F`
                : null,
        ]
            .filter(Boolean)
            .join('\n');

        try {
            await navigator.clipboard.writeText(lines);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch {
            // Clipboard permission denied fallback ignored silently
        }
    };

    const handleExportCSV = () => {
        if (history.length === 0) return;
        const headers = ['Profile', 'Timestamp', 'BMI', 'Category', 'Weight', 'TDEE (kcal)', 'Body Fat (%)'];
        const rows = history.map((item) => [
            `"${activeProfile.name}"`,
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
        link.download = `FitMetrics_${activeProfile.name}_History.csv`;
        link.click();
        URL.revokeObjectURL(url);
    };

    const activeMacros = report
        ? calculateMacros(report.tdee, inputs.goalMode, inputs.macroPreset)
        : null;

    const whatIfResult = report
        ? calculateWhatIfProjection({
              currentWeightKg: report.weightKg,
              simWeightKg: simWeightKg ?? report.weightKg,
              heightCm: report.heightCm,
              tdee: report.tdee,
              weeklyPaceKg,
              age: report.age,
              unit: report.unit,
          })
        : null;

    const minSimKg = report ? Math.max(25, Math.round(report.weightKg - 25)) : 40;
    const maxSimKg = report ? Math.min(250, Math.round(report.weightKg + 25)) : 140;

    const chartData = [...history]
        .reverse()
        .map((item) => ({
            ...item,
            weightPlot:
                inputs.unit === 'metric'
                    ? item.weightKg ?? null
                    : item.weightLbs ?? null,
        }));

    return (
        <section className="calculator-page">
            <div className="calc-page-header">
                <div className="calc-header-copy">
                    <span className="calc-eyebrow">Health &amp; Metabolic Suite</span>
                    <h1>Health Tools &amp; BMI Calculator</h1>
                    <p>
                        Multi-profile BMI, Mifflin-St Jeor BMR &amp; TDEE, Deurenberg body fat %
                        estimate, Ideal Body Weight, What-If weight simulator, Cut/Maintain/Bulk
                        macros, Heart Rate zones, and Child/Teen mode.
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

            {/* Multi-Profile Bar */}
            <div className="calc-panel profile-bar">
                <div className="profile-bar-left">
                    <span className="profile-label">
                        <FiUsers /> Profiles
                    </span>
                    <div className="profile-chips">
                        {profilesState.profiles.map((prof) => (
                            <div
                                key={prof.id}
                                className={`profile-chip ${prof.id === activeProfile.id ? 'active' : ''}`}
                            >
                                <button
                                    type="button"
                                    className="profile-chip-btn"
                                    onClick={() => handleProfileSelect(prof.id)}
                                >
                                    {prof.name}
                                </button>
                                {profilesState.profiles.length > 1 && (
                                    <button
                                        type="button"
                                        className="profile-chip-del"
                                        onClick={() => handleDeleteProfile(prof.id)}
                                        aria-label={`Delete profile ${prof.name}`}
                                    >
                                        ×
                                    </button>
                                )}
                            </div>
                        ))}
                    </div>
                </div>

                {addingProfile ? (
                    <form className="new-profile-form" onSubmit={handleCreateProfile}>
                        <input
                            type="text"
                            maxLength={20}
                            placeholder="Profile name..."
                            value={newProfileName}
                            onChange={(e) => setNewProfileName(e.target.value)}
                            autoFocus
                        />
                        <button type="submit" className="btn-mini-save">
                            Add
                        </button>
                        <button
                            type="button"
                            className="btn-mini-cancel"
                            onClick={() => {
                                setAddingProfile(false);
                                setNewProfileName('');
                            }}
                        >
                            Cancel
                        </button>
                    </form>
                ) : (
                    <button
                        type="button"
                        className="btn-add-profile"
                        onClick={() => setAddingProfile(true)}
                    >
                        <FiUserPlus /> New Profile
                    </button>
                )}
            </div>

            <div className="calculator-grid">
                {/* Left Column: Form */}
                <aside className="calc-panel form-panel">
                    <div className="panel-top">
                        <h2>{activeProfile.name} &bull; Inputs</h2>
                        <div className="unit-switch" role="group" aria-label="Unit system">
                            <button
                                type="button"
                                className={inputs.unit === 'metric' ? 'active' : ''}
                                onClick={() => handleUnitSwitch('metric')}
                            >
                                Metric
                            </button>
                            <button
                                type="button"
                                className={inputs.unit === 'imperial' ? 'active' : ''}
                                onClick={() => handleUnitSwitch('imperial')}
                            >
                                Imperial
                            </button>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit} className="calc-form" noValidate>
                        <div className="form-row">
                            <div className="field">
                                <label htmlFor="age-input">Age (2–120)</label>
                                <input
                                    id="age-input"
                                    type="number"
                                    min="2"
                                    max="120"
                                    placeholder="Years"
                                    value={inputs.age}
                                    onChange={(e) => updateActiveInputs({ age: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="field">
                                <label htmlFor="gender-select">Sex</label>
                                <select
                                    id="gender-select"
                                    value={inputs.gender}
                                    onChange={(e) => updateActiveInputs({ gender: e.target.value })}
                                >
                                    <option value="male">Male</option>
                                    <option value="female">Female</option>
                                </select>
                            </div>
                        </div>

                        {youthInputActive && (
                            <div className="youth-mode-banner">
                                <FiInfo className="youth-icon" />
                                <span>
                                    <strong>Child/Teen Mode (Ages 2–19):</strong> BMI-for-age percentiles
                                    apply instead of adult BMI categories.
                                </span>
                            </div>
                        )}

                        <div className="field">
                            <label htmlFor="height-input">Height</label>
                            {inputs.unit === 'metric' ? (
                                <div className="input-unit-box">
                                    <input
                                        id="height-input"
                                        type="number"
                                        step="any"
                                        min="50"
                                        max="270"
                                        placeholder="e.g. 175"
                                        value={inputs.height}
                                        onChange={(e) => updateActiveInputs({ height: e.target.value })}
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
                                            min="1"
                                            max="8"
                                            placeholder="Feet"
                                            value={inputs.heightFeet}
                                            onChange={(e) =>
                                                updateActiveInputs({ heightFeet: e.target.value })
                                            }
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
                                            value={inputs.heightInches}
                                            onChange={(e) =>
                                                updateActiveInputs({ heightInches: e.target.value })
                                            }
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
                                        min="8"
                                        placeholder={inputs.unit === 'metric' ? 'e.g. 72' : 'e.g. 158'}
                                        value={inputs.weight}
                                        onChange={(e) => updateActiveInputs({ weight: e.target.value })}
                                        required
                                    />
                                    <span>{inputs.unit === 'metric' ? 'kg' : 'lbs'}</span>
                                </div>
                            </div>

                            <div className="field">
                                <label htmlFor="target-weight-input">Target Weight (Opt)</label>
                                <div className="input-unit-box">
                                    <input
                                        id="target-weight-input"
                                        type="number"
                                        step="any"
                                        min="8"
                                        placeholder="Optional"
                                        value={inputs.targetWeight}
                                        onChange={(e) =>
                                            updateActiveInputs({ targetWeight: e.target.value })
                                        }
                                    />
                                    <span>{inputs.unit === 'metric' ? 'kg' : 'lbs'}</span>
                                </div>
                            </div>
                        </div>

                        <div className="field">
                            <label htmlFor="activity-select">Activity Level</label>
                            <select
                                id="activity-select"
                                value={inputs.activity}
                                onChange={(e) => updateActiveInputs({ activity: e.target.value })}
                            >
                                {ACTIVITY_LEVELS.map((lvl) => (
                                    <option key={lvl.value} value={lvl.value}>
                                        {lvl.label}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="field">
                            <label htmlFor="goal-mode-select">Macro &amp; Calorie Goal</label>
                            <select
                                id="goal-mode-select"
                                value={inputs.goalMode}
                                onChange={(e) => handleGoalChange(e.target.value)}
                            >
                                <option value="cut">Cut — Fat Loss (−500 kcal/day)</option>
                                <option value="maintain">Maintain — Maintenance Calories</option>
                                <option value="bulk">Bulk — Muscle Gain (+350 kcal/day)</option>
                            </select>
                        </div>

                        {/* Optional Fat Distribution & Body Composition Accordion */}
                        <div className="accordion-box">
                            <button
                                type="button"
                                className="accordion-trigger"
                                onClick={() => setShowBodyComp((prev) => !prev)}
                                aria-expanded={showBodyComp}
                            >
                                <span>Fat Distribution &amp; Body Comp (Optional)</span>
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
                                            Add Waist &amp; Hip for Waist-to-Height and Waist-to-Hip fat
                                            distribution ratios. Add Neck to also refine Body Fat % via the US
                                            Navy formula.
                                        </p>
                                        <div className="form-row">
                                            <div className="field">
                                                <label htmlFor="waist-input">Waist</label>
                                                <div className="input-unit-box">
                                                    <input
                                                        id="waist-input"
                                                        type="number"
                                                        step="any"
                                                        min="1"
                                                        placeholder={inputs.unit === 'metric' ? '82' : '32'}
                                                        value={inputs.waist}
                                                        onChange={(e) =>
                                                            updateActiveInputs({ waist: e.target.value })
                                                        }
                                                    />
                                                    <span>{inputs.unit === 'metric' ? 'cm' : 'in'}</span>
                                                </div>
                                            </div>
                                            <div className="field">
                                                <label htmlFor="hip-input">Hip</label>
                                                <div className="input-unit-box">
                                                    <input
                                                        id="hip-input"
                                                        type="number"
                                                        step="any"
                                                        min="1"
                                                        placeholder={inputs.unit === 'metric' ? '96' : '38'}
                                                        value={inputs.hip}
                                                        onChange={(e) =>
                                                            updateActiveInputs({ hip: e.target.value })
                                                        }
                                                    />
                                                    <span>{inputs.unit === 'metric' ? 'cm' : 'in'}</span>
                                                </div>
                                            </div>
                                            <div className="field">
                                                <label htmlFor="neck-input">Neck (Opt)</label>
                                                <div className="input-unit-box">
                                                    <input
                                                        id="neck-input"
                                                        type="number"
                                                        step="any"
                                                        min="1"
                                                        placeholder={inputs.unit === 'metric' ? '38' : '15'}
                                                        value={inputs.neck}
                                                        onChange={(e) =>
                                                            updateActiveInputs({ neck: e.target.value })
                                                        }
                                                    />
                                                    <span>{inputs.unit === 'metric' ? 'cm' : 'in'}</span>
                                                </div>
                                            </div>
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
                                    {/* Child/Teen Mode Notice Banner */}
                                    {report.categoryInfo.isChildTeen && (
                                        <div className="calc-panel child-teen-panel">
                                            <FiInfo className="child-teen-icon" />
                                            <div>
                                                <h3>Child &amp; Teen Mode Active (Age {report.age})</h3>
                                                <p>
                                                    For ages 2–19, standard adult BMI cutoffs (18.5 / 25 / 30)
                                                    do not apply. Clinicians evaluate BMI using{' '}
                                                    <strong>age- and sex-specific BMI-for-age percentiles</strong>{' '}
                                                    (&lt;5th Underweight, 5th–&lt;85th Healthy Weight,
                                                    85th–&lt;95th Overweight, ≥95th Obesity).
                                                </p>
                                            </div>
                                        </div>
                                    )}

                                    {/* Primary BMI Hero Card */}
                                    <div className="calc-panel bmi-hero-card">
                                        <div className="bmi-hero-top">
                                            <div className="bmi-hero-main">
                                                <span className="kpi-label">Body Mass Index</span>
                                                <div className="bmi-score-row">
                                                    <strong className="bmi-score">{report.bmi}</strong>
                                                    <span className={`category-pill ${report.categoryInfo.slug}`}>
                                                        {report.categoryInfo.label}
                                                    </span>
                                                </div>
                                                <span className="bmi-sub-detail">
                                                    {report.categoryInfo.isChildTeen ? (
                                                        <>Pediatric Screening &bull; Age {report.age}</>
                                                    ) : (
                                                        <>
                                                            WHO: {report.categoryInfo.detailedLabel} &bull; BMI
                                                            Prime: <strong>{report.bmiPrime}</strong>
                                                        </>
                                                    )}
                                                </span>
                                            </div>

                                            <div className="healthy-range-box">
                                                {report.categoryInfo.isChildTeen ? (
                                                    <>
                                                        <span className="kpi-label">Pediatric Benchmark</span>
                                                        <strong>5th – 85th Percentile</strong>
                                                        <span className="bmi-sub-detail">
                                                            CDC/WHO age &amp; sex growth chart
                                                        </span>
                                                    </>
                                                ) : (
                                                    <>
                                                        <span className="kpi-label">Healthy Weight Range</span>
                                                        <strong>
                                                            {report.healthyRange.min} – {report.healthyRange.max}{' '}
                                                            {report.healthyRange.unitLabel}
                                                        </strong>
                                                        <span className="bmi-sub-detail">Adult BMI 18.5–24.9</span>
                                                    </>
                                                )}
                                            </div>
                                        </div>

                                        {report.categoryInfo.isChildTeen ? (
                                            <div className="percentile-guide">
                                                <div className="p-band p-under">
                                                    <span>&lt;5th</span>
                                                    <small>Underweight</small>
                                                </div>
                                                <div className="p-band p-norm">
                                                    <span>5th–&lt;85th</span>
                                                    <small>Healthy Weight</small>
                                                </div>
                                                <div className="p-band p-over">
                                                    <span>85th–&lt;95th</span>
                                                    <small>Overweight</small>
                                                </div>
                                                <div className="p-band p-obese">
                                                    <span>≥95th</span>
                                                    <small>Obesity</small>
                                                </div>
                                            </div>
                                        ) : (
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
                                        )}
                                    </div>

                                    {/* Metabolic, Body Fat Estimate & Hydration KPIs */}
                                    <div className="kpi-grid four-col">
                                        <div className="calc-panel kpi-card">
                                            <div className="kpi-icon blue">
                                                <FiActivity />
                                            </div>
                                            <span className="kpi-label">BMR (Mifflin-St Jeor)</span>
                                            <strong className="kpi-value">
                                                {report.bmr} <small>kcal/day</small>
                                            </strong>
                                            <span className="kpi-hint">Resting energy burn</span>
                                        </div>

                                        <div className="calc-panel kpi-card highlight">
                                            <div className="kpi-icon amber">
                                                <FiZap />
                                            </div>
                                            <span className="kpi-label">Daily Calories (TDEE)</span>
                                            <strong className="kpi-value">
                                                {report.tdee} <small>kcal/day</small>
                                            </strong>
                                            <span className="kpi-hint">Maintenance calories</span>
                                        </div>

                                        <div className="calc-panel kpi-card">
                                            <div className="kpi-icon purple">
                                                <FiPercent />
                                            </div>
                                            <span className="kpi-label">Body Fat % (Estimate)</span>
                                            <strong className="kpi-value">
                                                {report.deurenbergEstimate.bodyFatPct}
                                                <small>%</small>
                                            </strong>
                                            <span className="kpi-hint">
                                                Est. via {report.deurenbergEstimate.formula} (
                                                {report.deurenbergEstimate.category})
                                            </span>
                                        </div>

                                        <div className="calc-panel kpi-card">
                                            <div className="kpi-icon cyan">
                                                <FiDroplet />
                                            </div>
                                            <span className="kpi-label">Water Intake</span>
                                            <strong className="kpi-value">
                                                {report.hydration.liters} <small>L/day</small>
                                            </strong>
                                            <span className="kpi-hint">
                                                ~{report.hydration.glasses} glasses ({report.hydration.ounces} oz)
                                            </span>
                                        </div>
                                    </div>

                                    {/* Ideal Body Weight Card (Adults) */}
                                    {report.idealBodyWeight && (
                                        <div className="calc-panel ibw-card">
                                            <div className="section-title-row">
                                                <h3>
                                                    <FiAward className="inline-title-icon" /> Ideal Body Weight
                                                    Reference
                                                </h3>
                                                <span className="tag-muted">
                                                    Avg: {report.idealBodyWeight.average}{' '}
                                                    {report.idealBodyWeight.unitLabel}
                                                </span>
                                            </div>
                                            <div className="ibw-grid">
                                                <div className="comp-stat">
                                                    <span>Devine Formula</span>
                                                    <strong>
                                                        {report.idealBodyWeight.devine}{' '}
                                                        {report.idealBodyWeight.unitLabel}
                                                    </strong>
                                                    <small>Clinical standard</small>
                                                </div>
                                                <div className="comp-stat">
                                                    <span>Robinson Formula</span>
                                                    <strong>
                                                        {report.idealBodyWeight.robinson}{' '}
                                                        {report.idealBodyWeight.unitLabel}
                                                    </strong>
                                                    <small>1983 revision</small>
                                                </div>
                                                <div className="comp-stat">
                                                    <span>Miller Formula</span>
                                                    <strong>
                                                        {report.idealBodyWeight.miller}{' '}
                                                        {report.idealBodyWeight.unitLabel}
                                                    </strong>
                                                    <small>Balanced frame</small>
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {/* Optional Fat Distribution & US Navy Body Composition Card */}
                                    {(report.fatDistribution || report.navyBodyComp) && (
                                        <div className="calc-panel body-comp-card">
                                            <div className="section-title-row">
                                                <h3>Fat Distribution &amp; Body Composition</h3>
                                                <span className="tag-muted">Circumference Metrics</span>
                                            </div>
                                            <div className="comp-stats-grid">
                                                {report.fatDistribution?.waistToHeightRatio !== null &&
                                                    report.fatDistribution?.waistToHeightRatio !== undefined && (
                                                        <div className="comp-stat">
                                                            <span>Waist-to-Height Ratio</span>
                                                            <strong>
                                                                {report.fatDistribution.waistToHeightRatio}
                                                            </strong>
                                                            <small>{report.fatDistribution.whtrStatus}</small>
                                                        </div>
                                                    )}
                                                {report.fatDistribution?.waistToHipRatio !== null &&
                                                    report.fatDistribution?.waistToHipRatio !== undefined && (
                                                        <div className="comp-stat">
                                                            <span>Waist-to-Hip Ratio</span>
                                                            <strong>
                                                                {report.fatDistribution.waistToHipRatio}
                                                            </strong>
                                                            <small>{report.fatDistribution.whrStatus}</small>
                                                        </div>
                                                    )}
                                                {report.navyBodyComp && (
                                                    <>
                                                        <div className="comp-stat">
                                                            <span>US Navy Body Fat %</span>
                                                            <strong>{report.navyBodyComp.bodyFatPct}%</strong>
                                                            <small>{report.navyBodyComp.category}</small>
                                                        </div>
                                                        <div className="comp-stat">
                                                            <span>Lean / Fat Mass</span>
                                                            <strong>
                                                                {report.navyBodyComp.leanMass} /{' '}
                                                                {report.navyBodyComp.fatMass}{' '}
                                                                {report.navyBodyComp.unitLabel}
                                                            </strong>
                                                            <small>Lean mass / Adipose</small>
                                                        </div>
                                                    </>
                                                )}
                                            </div>
                                        </div>
                                    )}

                                    {/* Macro Splitter Card (Cut / Maintain / Bulk) */}
                                    {activeMacros && (
                                        <div className="calc-panel macro-card">
                                            <div className="macro-top-row">
                                                <div>
                                                    <h3>Macro Splitter</h3>
                                                    <p className="macro-sub">
                                                        <strong>{activeMacros.goalLabel}</strong> Target:{' '}
                                                        <strong>{activeMacros.dailyCalories} kcal/day</strong>{' '}
                                                        &bull; Fiber: <strong>{activeMacros.fiber}g</strong>
                                                    </p>
                                                </div>

                                                <div className="macro-controls">
                                                    <div className="goal-pills" role="group" aria-label="Goal">
                                                        {Object.entries(GOAL_MODES).map(([key, item]) => (
                                                            <button
                                                                key={key}
                                                                type="button"
                                                                className={inputs.goalMode === key ? 'active' : ''}
                                                                onClick={() => handleGoalChange(key)}
                                                                title={item.label}
                                                            >
                                                                {key === 'cut'
                                                                    ? 'Cut'
                                                                    : key === 'maintain'
                                                                      ? 'Maintain'
                                                                      : 'Bulk'}
                                                            </button>
                                                        ))}
                                                    </div>
                                                    <select
                                                        aria-label="Macro diet split"
                                                        className="macro-preset-select"
                                                        value={inputs.macroPreset}
                                                        onChange={(e) =>
                                                            updateActiveInputs({ macroPreset: e.target.value })
                                                        }
                                                    >
                                                        {Object.entries(MACRO_PRESETS).map(([key, item]) => (
                                                            <option key={key} value={key}>
                                                                {item.label}
                                                            </option>
                                                        ))}
                                                    </select>
                                                </div>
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

                                    {/* Interactive What-If Weight Simulator */}
                                    {whatIfResult && (
                                        <div className="calc-panel simulator-card">
                                            <div className="section-title-row">
                                                <h3>
                                                    <FiSliders className="inline-title-icon" /> Interactive
                                                    What-If Weight Simulator
                                                </h3>
                                                <span className="tag-muted">
                                                    Simulating{' '}
                                                    {fromMetricWeight(
                                                        simWeightKg ?? report.weightKg,
                                                        report.unit
                                                    ).toFixed(1)}{' '}
                                                    {whatIfResult.unitLabel}
                                                </span>
                                            </div>

                                            <div className="sim-controls-grid">
                                                <div className="sim-slider-box">
                                                    <div className="sim-label-row">
                                                        <label htmlFor="sim-weight-range">
                                                            Simulated Goal Weight
                                                        </label>
                                                        <strong>
                                                            {fromMetricWeight(
                                                                simWeightKg ?? report.weightKg,
                                                                report.unit
                                                            ).toFixed(1)}{' '}
                                                            {whatIfResult.unitLabel}
                                                        </strong>
                                                    </div>
                                                    <input
                                                        id="sim-weight-range"
                                                        type="range"
                                                        min={minSimKg}
                                                        max={maxSimKg}
                                                        step="0.5"
                                                        value={simWeightKg ?? report.weightKg}
                                                        onChange={(e) =>
                                                            setSimWeightKg(parseFloat(e.target.value))
                                                        }
                                                    />
                                                </div>

                                                <div className="sim-pace-box">
                                                    <label htmlFor="sim-pace-select">Weekly Pace</label>
                                                    <select
                                                        id="sim-pace-select"
                                                        value={weeklyPaceKg}
                                                        onChange={(e) =>
                                                            setWeeklyPaceKg(parseFloat(e.target.value))
                                                        }
                                                    >
                                                        <option value="0.25">
                                                            Gentle ({report.unit === 'metric' ? '0.25 kg' : '0.55 lb'}/wk)
                                                        </option>
                                                        <option value="0.5">
                                                            Steady ({report.unit === 'metric' ? '0.50 kg' : '1.10 lb'}/wk)
                                                        </option>
                                                        <option value="0.75">
                                                            Active ({report.unit === 'metric' ? '0.75 kg' : '1.65 lb'}/wk)
                                                        </option>
                                                        <option value="1">
                                                            Intensive ({report.unit === 'metric' ? '1.00 kg' : '2.20 lb'}/wk)
                                                        </option>
                                                    </select>
                                                </div>
                                            </div>

                                            <div className="sim-results-grid">
                                                <div className="comp-stat">
                                                    <span>Projected BMI</span>
                                                    <strong>{whatIfResult.projectedBmi}</strong>
                                                    <small>{whatIfResult.projectedCategory.label}</small>
                                                </div>
                                                <div className="comp-stat">
                                                    <span>Daily Calorie Target</span>
                                                    <strong>{whatIfResult.dailyCalories} kcal</strong>
                                                    <small>
                                                        {whatIfResult.direction === 'maintain'
                                                            ? 'Maintenance'
                                                            : `${whatIfResult.direction === 'lose' ? 'Lose' : 'Gain'} ${whatIfResult.diffDisplay} ${whatIfResult.unitLabel}`}
                                                    </small>
                                                </div>
                                                <div className="comp-stat">
                                                    <span>Estimated Timeline</span>
                                                    <strong>
                                                        {whatIfResult.weeks === 0
                                                            ? 'Now'
                                                            : `${whatIfResult.weeks} wks`}
                                                    </strong>
                                                    <small>{whatIfResult.targetDateLabel}</small>
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {/* Heart Rate Training Zones */}
                                    {report.heartRateZones && (
                                        <div className="calc-panel hr-zones-card">
                                            <div className="section-title-row">
                                                <h3>
                                                    <FiHeart className="inline-title-icon hr-heart" /> Heart Rate
                                                    Training Zones
                                                </h3>
                                                <span className="tag-muted">
                                                    Est. Max HR: {report.heartRateZones.maxHr} bpm (Tanaka)
                                                </span>
                                            </div>
                                            <div className="hr-zones-list">
                                                {report.heartRateZones.zones.map((z) => (
                                                    <div key={z.zone} className={`hr-zone-row ${z.tone}`}>
                                                        <div className="hr-zone-meta">
                                                            <strong>{z.zone}</strong>
                                                            <span>{z.name}</span>
                                                        </div>
                                                        <div className="hr-zone-right">
                                                            <span className="hr-pct">{z.pct}</span>
                                                            <strong>
                                                                {z.min}–{z.max} bpm
                                                            </strong>
                                                        </div>
                                                    </div>
                                                ))}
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
                                                            <strong>{report.goalProjection.action}</strong>:{' '}
                                                            <strong>{report.goalProjection.targetCalories} kcal/day</strong>.
                                                        </p>
                                                    )}
                                                </div>
                                            </div>
                                        )}

                                        <div className="calc-panel insight-banner tip">
                                            <div>
                                                <strong>
                                                    {report.categoryInfo.isChildTeen
                                                        ? 'Pediatric BMI-for-Age Guidance'
                                                        : 'Actionable Recommendation'}
                                                </strong>
                                                <p>{report.categoryInfo.tip}</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="export-actions-bar">
                                    <button type="button" className="btn-export" onClick={handleCopySummary}>
                                        {copied ? <FiCheck /> : <FiCopy />}
                                        {copied ? 'Copied Summary' : 'Copy Summary'}
                                    </button>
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
                                <h2>Ready to Analyze {activeProfile.name}</h2>
                                <p>
                                    Enter age, height, weight, and activity level to unlock BMI, Ideal
                                    Body Weight, BMR &amp; TDEE, Deurenberg body fat %, hydration,
                                    Cut/Maintain/Bulk macros, Heart Rate zones, and the What-If weight
                                    simulator.
                                </p>
                            </Motion.div>
                        )}
                    </AnimatePresence>

                    {/* Progress History & Chart */}
                    {history.length > 0 && (
                        <div className="calc-panel history-panel">
                            <div className="history-top">
                                <div>
                                    <h3>{activeProfile.name} &bull; Progress History</h3>
                                    <p>Last {history.length} saved check-ins</p>
                                </div>
                                <div className="history-buttons">
                                    {history.length > 1 && (
                                        <div className="goal-pills" role="group" aria-label="Chart metric">
                                            <button
                                                type="button"
                                                className={chartMetric === 'bmi' ? 'active' : ''}
                                                onClick={() => setChartMetric('bmi')}
                                            >
                                                BMI
                                            </button>
                                            <button
                                                type="button"
                                                className={chartMetric === 'weight' ? 'active' : ''}
                                                onClick={() => setChartMetric('weight')}
                                            >
                                                Weight
                                            </button>
                                        </div>
                                    )}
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
                                        <LineChart
                                            data={chartData}
                                            margin={{ top: 10, right: 16, bottom: 0, left: -16 }}
                                        >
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
                                                dataKey={chartMetric === 'bmi' ? 'bmi' : 'weightPlot'}
                                                name={
                                                    chartMetric === 'bmi'
                                                        ? 'BMI'
                                                        : `Weight (${inputs.unit === 'metric' ? 'kg' : 'lbs'})`
                                                }
                                                stroke={chartMetric === 'bmi' ? '#0ea5e9' : '#14b8a6'}
                                                strokeWidth={3}
                                                dot={{
                                                    r: 4,
                                                    fill: chartMetric === 'bmi' ? '#0ea5e9' : '#14b8a6',
                                                    strokeWidth: 2,
                                                    stroke: '#ffffff',
                                                }}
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
