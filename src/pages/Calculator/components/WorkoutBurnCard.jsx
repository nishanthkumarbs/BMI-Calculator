import React, { useState } from 'react';
import { FiClock } from 'react-icons/fi';
import { WORKOUT_ACTIVITIES, calculateWorkoutBurn } from '../../../utils/healthMetrics';

const WorkoutBurnCard = ({ weightKg }) => {
    const [activityKey, setActivityKey] = useState('briskWalk');
    const [durationMin, setDurationMin] = useState(30);
    const [sessionsPerWeek, setSessionsPerWeek] = useState(3);

    const burn = calculateWorkoutBurn({
        weightKg,
        activityKey,
        durationMin,
        sessionsPerWeek,
    });

    if (!burn) return null;

    return (
        <div className="calc-panel workout-burn-card">
            <div className="section-title-row">
                <h3>
                    <FiClock className="inline-title-icon" /> Workout Calorie Burn Estimator
                </h3>
                <span className="tag-muted">{burn.met} METs</span>
            </div>

            <div className="workout-controls-grid">
                <div className="field">
                    <label htmlFor="workout-activity-select">Activity Type</label>
                    <select
                        id="workout-activity-select"
                        value={activityKey}
                        onChange={(e) => setActivityKey(e.target.value)}
                    >
                        {Object.entries(WORKOUT_ACTIVITIES).map(([key, item]) => (
                            <option key={key} value={key}>
                                {item.label}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="field">
                    <label htmlFor="workout-duration-input">Duration (min)</label>
                    <input
                        id="workout-duration-input"
                        type="number"
                        min="5"
                        max="240"
                        step="5"
                        value={durationMin}
                        onChange={(e) => setDurationMin(e.target.value)}
                    />
                </div>

                <div className="field">
                    <label htmlFor="workout-sessions-select">Sessions / Week</label>
                    <select
                        id="workout-sessions-select"
                        value={sessionsPerWeek}
                        onChange={(e) => setSessionsPerWeek(Number(e.target.value))}
                    >
                        {[1, 2, 3, 4, 5, 6, 7].map((count) => (
                            <option key={count} value={count}>
                                {count}× / week
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            <div className="sim-results-grid">
                <div className="comp-stat">
                    <span>Per Session</span>
                    <strong>{burn.sessionKcal} kcal</strong>
                    <small>{burn.durationMin} min workout</small>
                </div>
                <div className="comp-stat">
                    <span>Weekly Burn</span>
                    <strong>{burn.weeklyKcal} kcal</strong>
                    <small>{burn.sessionsPerWeek} sessions / week</small>
                </div>
                <div className="comp-stat">
                    <span>Daily Average</span>
                    <strong>+{burn.dailyAvgKcal} kcal/day</strong>
                    <small>Extra expenditure</small>
                </div>
            </div>
        </div>
    );
};

export default WorkoutBurnCard;
