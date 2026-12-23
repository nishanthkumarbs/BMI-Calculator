import React from 'react';
import { motion as Motion, AnimatePresence } from 'framer-motion';
import { FiChevronDown, FiChevronUp, FiInfo, FiRotateCcw } from 'react-icons/fi';
import { ACTIVITY_LEVELS } from '../../../utils/healthMetrics';

const MetricsForm = ({
    profileName,
    inputs,
    youthInputActive,
    showBodyComp,
    fieldErrors,
    compWarning,
    onUnitSwitch,
    onUpdateInputs,
    onGoalChange,
    onToggleBodyComp,
    onSubmit,
    onReset,
}) => {
    return (
        <aside className="calc-panel form-panel">
            <div className="panel-top">
                <h2>{profileName} &bull; Inputs</h2>
                <div className="unit-switch" role="group" aria-label="Unit system">
                    <button
                        type="button"
                        className={inputs.unit === 'metric' ? 'active' : ''}
                        onClick={() => onUnitSwitch('metric')}
                    >
                        Metric
                    </button>
                    <button
                        type="button"
                        className={inputs.unit === 'imperial' ? 'active' : ''}
                        onClick={() => onUnitSwitch('imperial')}
                    >
                        Imperial
                    </button>
                </div>
            </div>

            <form onSubmit={onSubmit} className="calc-form" noValidate>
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
                            className={fieldErrors.age ? 'input-invalid' : ''}
                            aria-invalid={Boolean(fieldErrors.age)}
                            aria-describedby={fieldErrors.age ? 'age-error' : undefined}
                            onChange={(e) => onUpdateInputs({ age: e.target.value })}
                            required
                        />
                        {fieldErrors.age && (
                            <span id="age-error" className="field-error" role="alert">
                                {fieldErrors.age}
                            </span>
                        )}
                    </div>
                    <div className="field">
                        <label htmlFor="gender-select">Sex</label>
                        <select
                            id="gender-select"
                            value={inputs.gender}
                            onChange={(e) => onUpdateInputs({ gender: e.target.value })}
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
                            <strong>Child/Teen Mode (Ages 2–19):</strong> BMI-for-age percentiles apply
                            instead of adult BMI categories.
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
                                className={fieldErrors.height ? 'input-invalid' : ''}
                                aria-invalid={Boolean(fieldErrors.height)}
                                aria-describedby={fieldErrors.height ? 'height-error' : undefined}
                                onChange={(e) => onUpdateInputs({ height: e.target.value })}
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
                                    className={fieldErrors.height ? 'input-invalid' : ''}
                                    aria-invalid={Boolean(fieldErrors.height)}
                                    aria-describedby={fieldErrors.height ? 'height-error' : undefined}
                                    onChange={(e) => onUpdateInputs({ heightFeet: e.target.value })}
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
                                    aria-label="Height inches"
                                    value={inputs.heightInches}
                                    className={fieldErrors.height ? 'input-invalid' : ''}
                                    aria-invalid={Boolean(fieldErrors.height)}
                                    aria-describedby={fieldErrors.height ? 'height-error' : undefined}
                                    onChange={(e) => onUpdateInputs({ heightInches: e.target.value })}
                                    required
                                />
                                <span>in</span>
                            </div>
                        </div>
                    )}
                    {fieldErrors.height && (
                        <span id="height-error" className="field-error" role="alert">
                            {fieldErrors.height}
                        </span>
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
                                className={fieldErrors.weight ? 'input-invalid' : ''}
                                aria-invalid={Boolean(fieldErrors.weight)}
                                aria-describedby={fieldErrors.weight ? 'weight-error' : undefined}
                                onChange={(e) => onUpdateInputs({ weight: e.target.value })}
                                required
                            />
                            <span>{inputs.unit === 'metric' ? 'kg' : 'lbs'}</span>
                        </div>
                        {fieldErrors.weight && (
                            <span id="weight-error" className="field-error" role="alert">
                                {fieldErrors.weight}
                            </span>
                        )}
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
                                className={fieldErrors.targetWeight ? 'input-invalid' : ''}
                                aria-invalid={Boolean(fieldErrors.targetWeight)}
                                aria-describedby={
                                    fieldErrors.targetWeight ? 'target-weight-error' : undefined
                                }
                                onChange={(e) => onUpdateInputs({ targetWeight: e.target.value })}
                            />
                            <span>{inputs.unit === 'metric' ? 'kg' : 'lbs'}</span>
                        </div>
                        {fieldErrors.targetWeight && (
                            <span id="target-weight-error" className="field-error" role="alert">
                                {fieldErrors.targetWeight}
                            </span>
                        )}
                    </div>
                </div>

                <div className="field">
                    <label htmlFor="activity-select">Activity Level</label>
                    <select
                        id="activity-select"
                        value={inputs.activity}
                        onChange={(e) => onUpdateInputs({ activity: e.target.value })}
                    >
                        {ACTIVITY_LEVELS.map((lvl) => (
                            <option key={lvl.value} value={lvl.value}>
                                {lvl.label}
                            </option>
                        ))}
                    </select>
                </div>

                {!youthInputActive && (
                    <div className="field">
                        <label htmlFor="goal-mode-select">Macro &amp; Calorie Goal</label>
                        <select
                            id="goal-mode-select"
                            value={inputs.goalMode}
                            onChange={(e) => onGoalChange(e.target.value)}
                        >
                            <option value="cut">Cut — Fat Loss (−500 kcal/day)</option>
                            <option value="maintain">Maintain — Maintenance Calories</option>
                            <option value="bulk">Bulk — Muscle Gain (+350 kcal/day)</option>
                        </select>
                    </div>
                )}

                {/* Optional Fat Distribution & Body Composition Accordion */}
                <div className="accordion-box">
                    <button
                        type="button"
                        className="accordion-trigger"
                        onClick={onToggleBodyComp}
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
                                    distribution ratios. Add Neck to also refine Body Fat % via the US Navy
                                    formula.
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
                                                onChange={(e) => onUpdateInputs({ waist: e.target.value })}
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
                                                onChange={(e) => onUpdateInputs({ hip: e.target.value })}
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
                                                onChange={(e) => onUpdateInputs({ neck: e.target.value })}
                                            />
                                            <span>{inputs.unit === 'metric' ? 'cm' : 'in'}</span>
                                        </div>
                                    </div>
                                </div>
                            </Motion.div>
                        )}
                    </AnimatePresence>
                </div>

                {compWarning && <p className="form-alert warning">{compWarning}</p>}

                <div className="form-actions">
                    <button type="submit" className="btn-calculate">
                        Calculate Report
                    </button>
                    <button
                        type="button"
                        className="btn-reset"
                        onClick={onReset}
                        title="Reset form"
                    >
                        <FiRotateCcw /> Reset
                    </button>
                </div>
            </form>
        </aside>
    );
};

export default MetricsForm;
