import React from 'react';
import { motion as Motion } from 'framer-motion';
import {
    FiActivity,
    FiAward,
    FiCheck,
    FiCopy,
    FiDownload,
    FiDroplet,
    FiHeart,
    FiInfo,
    FiPercent,
    FiSliders,
    FiTarget,
    FiZap,
} from 'react-icons/fi';
import {
    GOAL_MODES,
    MACRO_PRESETS,
    fromMetricWeight,
} from '../../../utils/healthMetrics';
import WorkoutBurnCard from './WorkoutBurnCard';

const ResultsDashboard = ({
    report,
    resultRef,
    inputs,
    activeMacros,
    whatIfResult,
    simWeightKg,
    weeklyPaceKg,
    copied,
    exportStatus,
    onGoalChange,
    onPresetChange,
    onSimWeightChange,
    onWeeklyPaceChange,
    onCopySummary,
    onExportPNG,
}) => {
    const isYouth = report.categoryInfo.isChildTeen;
    const currentSim = simWeightKg ?? report.weightKg;
    const minSimKg = Math.min(Math.max(25, Math.round(report.weightKg - 25)), Math.floor(currentSim));
    const maxSimKg = Math.max(Math.min(250, Math.round(report.weightKg + 25)), Math.ceil(currentSim));

    return (
        <Motion.div
            key="report-view"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.3 }}
            className="report-stack"
        >
            <div ref={resultRef} className="report-capture-area">
                {isYouth && (
                    <div className="calc-panel child-teen-panel">
                        <FiInfo className="child-teen-icon" />
                        <div>
                            <h3>Child &amp; Teen Mode Active (Age {report.age})</h3>
                            <p>
                                For ages 2–19, standard adult BMI cutoffs (18.5 / 25 / 30) do not
                                apply. Clinicians evaluate BMI using{' '}
                                <strong>age- and sex-specific BMI-for-age percentiles</strong> (&lt;5th
                                Underweight, 5th–&lt;85th Healthy Weight, 85th–&lt;95th Overweight,
                                ≥95th Obesity).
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
                                {isYouth ? (
                                    <>Pediatric Screening &bull; Age {report.age}</>
                                ) : (
                                    <>
                                        WHO: {report.categoryInfo.detailedLabel} &bull; BMI Prime:{' '}
                                        <strong>{report.bmiPrime}</strong>
                                    </>
                                )}
                            </span>
                        </div>

                        <div className="healthy-range-box">
                            {isYouth ? (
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

                    {isYouth ? (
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

                {/* Ideal Body Weight Card (Adults >= 152.4 cm / 5 ft) */}
                {!isYouth && (
                    <div className="calc-panel ibw-card">
                        <div className="section-title-row">
                            <h3>
                                <FiAward className="inline-title-icon" /> Ideal Body Weight Reference
                            </h3>
                            {report.idealBodyWeight && (
                                <span className="tag-muted">
                                    Avg: {report.idealBodyWeight.average}{' '}
                                    {report.idealBodyWeight.unitLabel}
                                </span>
                            )}
                        </div>
                        {report.idealBodyWeight ? (
                            <div className="ibw-grid">
                                <div className="comp-stat">
                                    <span>Devine Formula</span>
                                    <strong>
                                        {report.idealBodyWeight.devine} {report.idealBodyWeight.unitLabel}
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
                                        {report.idealBodyWeight.miller} {report.idealBodyWeight.unitLabel}
                                    </strong>
                                    <small>Balanced frame</small>
                                </div>
                            </div>
                        ) : (
                            <p className="ibw-note">
                                Devine, Robinson, and Miller ideal weight formulas apply to adult heights
                                of at least 152.4 cm (5 ft 0 in). Refer to the BMI-based healthy weight
                                range above instead.
                            </p>
                        )}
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
                                        <strong>{report.fatDistribution.waistToHeightRatio}</strong>
                                        <small>{report.fatDistribution.whtrStatus}</small>
                                    </div>
                                )}
                            {report.fatDistribution?.waistToHipRatio !== null &&
                                report.fatDistribution?.waistToHipRatio !== undefined && (
                                    <div className="comp-stat">
                                        <span>Waist-to-Hip Ratio</span>
                                        <strong>{report.fatDistribution.waistToHipRatio}</strong>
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
                                            {report.navyBodyComp.leanMass} / {report.navyBodyComp.fatMass}{' '}
                                            {report.navyBodyComp.unitLabel}
                                        </strong>
                                        <small>Lean mass / Adipose</small>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                )}

                {/* Macro Splitter */}
                {activeMacros && (
                    <div className="calc-panel macro-card">
                        <div className="macro-top-row">
                            <div>
                                <h3>Macro Splitter</h3>
                                <p className="macro-sub">
                                    <strong>{activeMacros.goalLabel}</strong> Target:{' '}
                                    <strong>{activeMacros.dailyCalories} kcal/day</strong> &bull; Fiber:{' '}
                                    <strong>{activeMacros.fiber}g</strong>
                                </p>
                            </div>

                            <div className="macro-controls">
                                {!isYouth && (
                                    <div className="goal-pills" role="group" aria-label="Goal">
                                        {Object.entries(GOAL_MODES).map(([key, item]) => (
                                            <button
                                                key={key}
                                                type="button"
                                                className={inputs.goalMode === key ? 'active' : ''}
                                                onClick={() => onGoalChange(key)}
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
                                )}
                                <select
                                    aria-label="Macro diet split"
                                    className="macro-preset-select"
                                    value={inputs.macroPreset}
                                    onChange={(e) => onPresetChange(e.target.value)}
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
                            <div className="bar-protein" style={{ width: `${activeMacros.proteinPct}%` }} />
                            <div className="bar-carbs" style={{ width: `${activeMacros.carbsPct}%` }} />
                            <div className="bar-fats" style={{ width: `${activeMacros.fatsPct}%` }} />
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

                {/* What-If Weight Simulator (Adults only; pediatric nutrition requires clinical supervision) */}
                {!isYouth && whatIfResult && (
                    <div className="calc-panel simulator-card">
                        <div className="section-title-row">
                            <h3>
                                <FiSliders className="inline-title-icon" /> Interactive What-If Weight
                                Simulator
                            </h3>
                            <span className="tag-muted">
                                Simulating {fromMetricWeight(currentSim, report.unit).toFixed(1)}{' '}
                                {whatIfResult.unitLabel}
                            </span>
                        </div>

                        <div className="sim-controls-grid">
                            <div className="sim-slider-box">
                                <div className="sim-label-row">
                                    <label htmlFor="sim-weight-range">Simulated Goal Weight</label>
                                    <strong>
                                        {fromMetricWeight(currentSim, report.unit).toFixed(1)}{' '}
                                        {whatIfResult.unitLabel}
                                    </strong>
                                </div>
                                <input
                                    id="sim-weight-range"
                                    type="range"
                                    min={minSimKg}
                                    max={maxSimKg}
                                    step="0.5"
                                    value={currentSim}
                                    onChange={(e) => onSimWeightChange(parseFloat(e.target.value))}
                                />
                            </div>

                            <div className="sim-pace-box">
                                <label htmlFor="sim-pace-select">Weekly Pace</label>
                                <select
                                    id="sim-pace-select"
                                    value={weeklyPaceKg}
                                    onChange={(e) => onWeeklyPaceChange(parseFloat(e.target.value))}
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
                                    {whatIfResult.weeks === 0 ? 'Now' : `${whatIfResult.weeks} wks`}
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
                                <FiHeart className="inline-title-icon hr-heart" /> Heart Rate Training Zones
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

                {/* Workout Calorie Burn Estimator */}
                <WorkoutBurnCard weightKg={report.weightKg} />

                {/* Goal & Clinical Tip */}
                <div className="insights-grid">
                    {isYouth ? (
                        <div className="calc-panel insight-banner goal">
                            <FiTarget className="insight-icon" />
                            <div>
                                <strong>Pediatric Nutrition Advisory</strong>
                                <p>
                                    Caloric deficits and rapid weight-loss timelines are hidden for ages
                                    2–19. Focus on balanced maintenance nutrition (
                                    <strong>{report.tdee} kcal/day</strong>) and consult a pediatrician for
                                    individualized growth guidance.
                                </p>
                            </div>
                        </div>
                    ) : (
                        report.goalProjection && (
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
                        )
                    )}

                    <div className="calc-panel insight-banner tip">
                        <div>
                            <strong>
                                {isYouth ? 'Pediatric BMI-for-Age Guidance' : 'Actionable Recommendation'}
                            </strong>
                            <p>{report.categoryInfo.tip}</p>
                        </div>
                    </div>
                </div>
            </div>

            <div className="export-actions-bar">
                {exportStatus && (
                    <span className={`export-feedback ${exportStatus.type}`} role="status">
                        {exportStatus.message}
                    </span>
                )}
                <button type="button" className="btn-export" onClick={onCopySummary}>
                    {copied ? <FiCheck /> : <FiCopy />}
                    {copied ? 'Copied Summary' : 'Copy Summary'}
                </button>
                <button type="button" className="btn-export" onClick={onExportPNG}>
                    <FiDownload /> Export Report (PNG)
                </button>
            </div>
        </Motion.div>
    );
};

export default ResultsDashboard;
