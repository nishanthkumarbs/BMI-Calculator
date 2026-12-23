import React, { useEffect, useRef, useState } from 'react';
import { motion as Motion, AnimatePresence } from 'framer-motion';
import { FiActivity, FiFileText } from 'react-icons/fi';
import { useTheme } from '../../context/themeContext';
import chartPdf from '../../assets/BMI_Chart.pdf';
import {
    GOAL_MODES,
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
import { buildHistoryCsv } from '../../utils/csvExport';
import ProfileBar from './components/ProfileBar';
import MetricsForm from './components/MetricsForm';
import ResultsDashboard from './components/ResultsDashboard';
import HistoryPanel from './components/HistoryPanel';
import './Calculator.css';

const Calculator = () => {
    const { theme } = useTheme();
    const resultRef = useRef(null);

    const [profilesState, setProfilesState] = useState(() => loadProfilesState());
    const activeProfile =
        profilesState.profiles.find((p) => p.id === profilesState.activeProfileId) ||
        profilesState.profiles[0];
    const inputs = activeProfile.inputs;
    const history = activeProfile.history;

    const [showBodyComp, setShowBodyComp] = useState(false);
    const [fieldErrors, setFieldErrors] = useState({});
    const [compWarning, setCompWarning] = useState('');
    const [report, setReport] = useState(null);
    const [copied, setCopied] = useState(false);
    const [exportStatus, setExportStatus] = useState(null);
    const [chartMetric, setChartMetric] = useState('bmi');
    const [simWeightKg, setSimWeightKg] = useState(null);
    const [weeklyPaceKg, setWeeklyPaceKg] = useState(0.5);

    useEffect(() => {
        saveProfilesState(profilesState);
    }, [profilesState]);

    const showExportMessage = (type, message) => {
        setExportStatus({ type, message });
        setTimeout(() => setExportStatus(null), 3000);
    };

    const updateActiveInputs = (patch) => {
        setProfilesState((prev) => ({
            ...prev,
            profiles: prev.profiles.map((p) =>
                p.id === prev.activeProfileId ? { ...p, inputs: { ...p.inputs, ...patch } } : p
            ),
        }));
        if (Object.keys(fieldErrors).length > 0) {
            setFieldErrors((prev) => {
                const next = { ...prev };
                if ('age' in patch) delete next.age;
                if ('height' in patch || 'heightFeet' in patch || 'heightInches' in patch) {
                    delete next.height;
                }
                if ('weight' in patch) delete next.weight;
                if ('targetWeight' in patch) delete next.targetWeight;
                return next;
            });
        }
    };

    const handleProfileSelect = (id) => {
        setProfilesState((prev) => ({ ...prev, activeProfileId: id }));
        setReport(null);
        setFieldErrors({});
        setCompWarning('');
        setSimWeightKg(null);
        setExportStatus(null);
    };

    const handleCreateProfile = (name) => {
        const created = createProfile(name);
        setProfilesState((prev) => ({
            profiles: [...prev.profiles, created],
            activeProfileId: created.id,
        }));
        setReport(null);
        setFieldErrors({});
        setCompWarning('');
        setSimWeightKg(null);
        setExportStatus(null);
    };

    const handleRenameProfile = (id, nextName) => {
        setProfilesState((prev) => ({
            ...prev,
            profiles: prev.profiles.map((p) => (p.id === id ? { ...p, name: nextName } : p)),
        }));
        setReport((prev) => (prev ? { ...prev, profileName: nextName } : prev));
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
        setExportStatus(null);
    };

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
        setFieldErrors({});
        setCompWarning('');
    };

    const handleGoalChange = (nextGoal) => {
        const suggestedPreset = GOAL_MODES[nextGoal]?.defaultPreset;
        updateActiveInputs({
            goalMode: nextGoal,
            ...(suggestedPreset ? { macroPreset: suggestedPreset } : {}),
        });

        setReport((prev) => {
            if (!prev || prev.categoryInfo.isChildTeen) return prev;
            const targetKg = inputs.targetWeight
                ? toMetricWeightKg(prev.unit, inputs.targetWeight)
                : null;
            const currentProjectionMatches =
                targetKg &&
                calculateGoalProjection(prev.weightKg, targetKg, prev.tdee, prev.unit, nextGoal)
                    ?.goalKey === nextGoal;

            const updatedProjection = calculateGoalProjection(
                prev.weightKg,
                currentProjectionMatches ? targetKg : null,
                prev.tdee,
                prev.unit,
                nextGoal
            );
            return { ...prev, goalProjection: updatedProjection };
        });
    };

    const handleReset = () => {
        updateActiveInputs({ ...DEFAULT_FORM_VALUES });
        setFieldErrors({});
        setCompWarning('');
        setReport(null);
        setSimWeightKg(null);
        setExportStatus(null);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        setCompWarning('');
        setExportStatus(null);

        const heightCm = toMetricHeightCm(
            inputs.unit,
            inputs.height,
            inputs.heightFeet,
            inputs.heightInches
        );
        const weightKg = toMetricWeightKg(inputs.unit, inputs.weight);
        const parsedAge = parseInt(inputs.age, 10);

        const nextErrors = {};
        if (!Number.isFinite(parsedAge) || parsedAge < 2 || parsedAge > 120) {
            nextErrors.age = 'Enter a valid age between 2 and 120.';
        }
        if (!heightCm || heightCm < 50 || heightCm > 270) {
            nextErrors.height = 'Enter a realistic height.';
        }
        if (!weightKg || weightKg < 8 || weightKg > 400) {
            nextErrors.weight = 'Enter a realistic weight.';
        }

        const targetKg = inputs.targetWeight ? toMetricWeightKg(inputs.unit, inputs.targetWeight) : null;
        if (inputs.targetWeight && (!targetKg || targetKg < 8 || targetKg > 400)) {
            nextErrors.targetWeight = 'Enter a valid target weight.';
        }

        if (Object.keys(nextErrors).length > 0) {
            setFieldErrors(nextErrors);
            return;
        }
        setFieldErrors({});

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

        const effectiveGoalMode = categoryInfo.isChildTeen ? 'maintain' : inputs.goalMode;
        const goalProjection = categoryInfo.isChildTeen
            ? null
            : calculateGoalProjection(weightKg, targetKg, tdee, inputs.unit, effectiveGoalMode);

        if (!categoryInfo.isChildTeen && goalProjection?.goalKey && goalProjection.goalKey !== inputs.goalMode) {
            const syncedPreset = GOAL_MODES[goalProjection.goalKey]?.defaultPreset;
            updateActiveInputs({
                goalMode: goalProjection.goalKey,
                ...(syncedPreset ? { macroPreset: syncedPreset } : {}),
            });
        } else if (categoryInfo.isChildTeen && inputs.goalMode !== 'maintain') {
            updateActiveInputs({ goalMode: 'maintain' });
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
            profiles: prev.profiles.map((p) => {
                if (p.id !== prev.activeProfileId) return p;
                const latest = p.history[0];
                const isDuplicate =
                    latest &&
                    latest.bmi === newEntry.bmi &&
                    latest.weightDisplay === newEntry.weightDisplay &&
                    latest.tdee === newEntry.tdee &&
                    latest.bodyFatPct === newEntry.bodyFatPct;

                const nextHistory = isDuplicate
                    ? [{ ...latest, date: newEntry.date, fullDate: newEntry.fullDate }, ...p.history.slice(1)]
                    : [newEntry, ...p.history].slice(0, 20);
                return { ...p, history: nextHistory };
            }),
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
        try {
            const { default: html2canvas } = await import('html2canvas');
            const canvas = await html2canvas(resultRef.current, {
                backgroundColor: theme === 'dark' ? '#0f172a' : '#f1f5f9',
                scale: 2,
            });
            const link = document.createElement('a');
            link.download = `FitMetrics_${activeProfile.name}_${new Date().toISOString().slice(0, 10)}.png`;
            link.href = canvas.toDataURL('image/png');
            link.click();
            showExportMessage('success', 'PNG report downloaded.');
        } catch {
            showExportMessage('error', 'Could not export PNG report.');
        }
    };

    const handleCopySummary = async () => {
        if (!report) return;
        const effectiveGoal = report.categoryInfo.isChildTeen ? 'maintain' : inputs.goalMode;
        const macrosSnapshot = calculateMacros(report.tdee, effectiveGoal, inputs.macroPreset);
        const lines = [
            `FitMetrics Pro Report — ${report.profileName}`,
            `BMI: ${report.bmi} (${report.categoryInfo.detailedLabel})`,
            `Weight: ${report.displayWeight}`,
            `BMR (Mifflin-St Jeor): ${report.bmr} kcal/day`,
            `Maintenance Calories (TDEE): ${report.tdee} kcal/day`,
            `Body Fat % (${report.deurenbergEstimate.formula}): ${report.deurenbergEstimate.bodyFatPct}%`,
            `Daily Hydration: ${report.hydration.liters} L (${report.hydration.glasses} glasses)`,
            macrosSnapshot
                ? `Macros (${macrosSnapshot.goalLabel} - ${macrosSnapshot.dailyCalories} kcal): ${macrosSnapshot.protein}g P / ${macrosSnapshot.carbs}g C / ${macrosSnapshot.fats}g F`
                : null,
        ]
            .filter(Boolean)
            .join('\n');

        try {
            if (!navigator.clipboard?.writeText) {
                throw new Error('Clipboard unavailable');
            }
            await navigator.clipboard.writeText(lines);
            setCopied(true);
            showExportMessage('success', 'Summary copied to clipboard.');
            setTimeout(() => setCopied(false), 2000);
        } catch {
            showExportMessage('error', 'Clipboard access was denied by browser.');
        }
    };

    const handleExportCSV = () => {
        if (history.length === 0) return;
        const csvContent = buildHistoryCsv(activeProfile.name, history);
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `FitMetrics_${activeProfile.name}_History.csv`;
        link.click();
        URL.revokeObjectURL(url);
    };

    const activeMacros = report
        ? calculateMacros(
              report.tdee,
              report.categoryInfo.isChildTeen ? 'maintain' : inputs.goalMode,
              inputs.macroPreset
          )
        : null;

    const whatIfResult =
        report && !report.categoryInfo.isChildTeen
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

    const youthInputActive = inputs.age !== '' && isChildOrTeen(inputs.age);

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

            <ProfileBar
                profiles={profilesState.profiles}
                activeProfileId={activeProfile.id}
                onSelectProfile={handleProfileSelect}
                onCreateProfile={handleCreateProfile}
                onRenameProfile={handleRenameProfile}
                onDeleteProfile={handleDeleteProfile}
            />

            <div className="calculator-grid">
                <MetricsForm
                    profileName={activeProfile.name}
                    inputs={inputs}
                    youthInputActive={youthInputActive}
                    showBodyComp={showBodyComp}
                    fieldErrors={fieldErrors}
                    compWarning={compWarning}
                    onUnitSwitch={handleUnitSwitch}
                    onUpdateInputs={updateActiveInputs}
                    onGoalChange={handleGoalChange}
                    onToggleBodyComp={() => setShowBodyComp((prev) => !prev)}
                    onSubmit={handleSubmit}
                    onReset={handleReset}
                />

                <div className="results-column">
                    <AnimatePresence mode="wait">
                        {report ? (
                            <ResultsDashboard
                                report={report}
                                resultRef={resultRef}
                                inputs={inputs}
                                activeMacros={activeMacros}
                                whatIfResult={whatIfResult}
                                simWeightKg={simWeightKg}
                                weeklyPaceKg={weeklyPaceKg}
                                copied={copied}
                                exportStatus={exportStatus}
                                onGoalChange={handleGoalChange}
                                onPresetChange={(preset) => updateActiveInputs({ macroPreset: preset })}
                                onSimWeightChange={setSimWeightKg}
                                onWeeklyPaceChange={setWeeklyPaceKg}
                                onCopySummary={handleCopySummary}
                                onExportPNG={handleExportPNG}
                            />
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

                    <HistoryPanel
                        profileName={activeProfile.name}
                        history={history}
                        unit={inputs.unit}
                        theme={theme}
                        chartMetric={chartMetric}
                        onChartMetricChange={setChartMetric}
                        onExportCSV={handleExportCSV}
                        onClearHistory={handleClearHistory}
                        onDeleteItem={handleDeleteHistoryItem}
                    />
                </div>
            </div>
        </section>
    );
};

export default Calculator;
