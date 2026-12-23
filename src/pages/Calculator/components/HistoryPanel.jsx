import React from 'react';
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    Tooltip as RechartsTooltip,
    ResponsiveContainer,
    CartesianGrid,
} from 'recharts';
import { FiDownload, FiTrash2 } from 'react-icons/fi';

const HistoryPanel = ({
    profileName,
    history,
    unit,
    theme,
    chartMetric,
    onChartMetricChange,
    onExportCSV,
    onClearHistory,
    onDeleteItem,
}) => {
    if (history.length === 0) return null;

    const chartData = [...history]
        .reverse()
        .map((item) => ({
            ...item,
            weightPlot: unit === 'metric' ? item.weightKg ?? null : item.weightLbs ?? null,
        }));

    return (
        <div className="calc-panel history-panel">
            <div className="history-top">
                <div>
                    <h3>{profileName} &bull; Progress History</h3>
                    <p>Last {history.length} saved check-ins</p>
                </div>
                <div className="history-buttons">
                    {history.length > 1 && (
                        <div className="goal-pills" role="group" aria-label="Chart metric">
                            <button
                                type="button"
                                className={chartMetric === 'bmi' ? 'active' : ''}
                                onClick={() => onChartMetricChange('bmi')}
                            >
                                BMI
                            </button>
                            <button
                                type="button"
                                className={chartMetric === 'weight' ? 'active' : ''}
                                onClick={() => onChartMetricChange('weight')}
                            >
                                Weight
                            </button>
                        </div>
                    )}
                    <button type="button" className="btn-ghost" onClick={onExportCSV}>
                        <FiDownload size={14} /> CSV
                    </button>
                    <button type="button" className="btn-ghost danger" onClick={onClearHistory}>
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
                                dataKey={chartMetric === 'bmi' ? 'bmi' : 'weightPlot'}
                                name={
                                    chartMetric === 'bmi'
                                        ? 'BMI'
                                        : `Weight (${unit === 'metric' ? 'kg' : 'lbs'})`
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
                            <span className={`category-pill small ${item.slug}`}>{item.category}</span>
                            <button
                                type="button"
                                className="delete-item-btn"
                                onClick={() => onDeleteItem(item.id)}
                                aria-label="Delete history entry"
                            >
                                ×
                            </button>
                        </div>
                    </li>
                ))}
            </ul>
        </div>
    );
};

export default HistoryPanel;
