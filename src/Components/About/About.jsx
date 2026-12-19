import React from 'react';
import {
    FaVenusMars,
    FaBirthdayCake,
    FaDumbbell,
    FaBaby,
    FaGlobe,
    FaHeartbeat,
    FaRuler,
    FaUserTie,
    FaFilePdf,
} from 'react-icons/fa';
import chart from '../../assets/BMI_Chart.pdf';
import './About.css';

const LIMITATIONS = [
    {
        icon: <FaVenusMars />,
        variant: 'gender',
        title: 'Sex Differences',
        description:
            'Women naturally carry a higher essential body fat percentage than men at the same BMI, which affects risk thresholds.',
    },
    {
        icon: <FaBirthdayCake />,
        variant: 'age',
        title: 'Age & Sarcopenia',
        description:
            'Older adults tend to lose muscle mass and accumulate visceral fat, meaning BMI can underestimate true body fat.',
    },
    {
        icon: <FaDumbbell />,
        variant: 'muscle',
        title: 'Muscle Density',
        description:
            'Athletes and strength-trained individuals have higher lean mass and may be misclassified as overweight despite low body fat.',
    },
    {
        icon: <FaBaby />,
        variant: 'pregnancy',
        title: 'Pregnancy',
        description:
            'Standard BMI ranges do not apply during pregnancy due to natural gestational weight gain and fluid changes.',
    },
    {
        icon: <FaGlobe />,
        variant: 'race',
        title: 'Population Cutoffs',
        description:
            'Health organizations recommend lower BMI risk cutoffs (23.0+) for South and East Asian populations due to higher visceral fat propensity.',
    },
    {
        icon: <FaHeartbeat />,
        variant: 'health',
        title: 'Medical Conditions',
        description:
            'Edema, osteoporosis, or hormonal disorders can shift body weight without reflecting changes in adipose tissue.',
    },
    {
        icon: <FaRuler />,
        variant: 'height',
        title: 'Fat Distribution',
        description:
            'BMI ignores where fat is stored. Waist-to-Height Ratio (WHtR) helps identify central abdominal fat, which carries greater metabolic risk.',
    },
    {
        icon: <FaUserTie />,
        variant: 'ethnicity',
        title: 'Frame & Bone Structure',
        description:
            'Skeletal frame size and limb proportions vary across individuals and backgrounds, influencing total body mass independently of fat.',
    },
];

const WHO_ROWS = [
    { label: 'Severe Thinness', range: '< 16.0', tone: 'underweight' },
    { label: 'Moderate Thinness', range: '16.0 – 16.9', tone: 'underweight' },
    { label: 'Mild Thinness', range: '17.0 – 18.4', tone: 'underweight' },
    { label: 'Normal Weight', range: '18.5 – 24.9', tone: 'normal' },
    { label: 'Overweight (Pre-obese)', range: '25.0 – 29.9', tone: 'overweight' },
    { label: 'Obese Class I', range: '30.0 – 34.9', tone: 'obesity' },
    { label: 'Obese Class II', range: '35.0 – 39.9', tone: 'obesity' },
    { label: 'Obese Class III', range: '≥ 40.0', tone: 'obesity' },
];

const About = () => {
    return (
        <section className="about-page">
            {/* Introduction */}
            <article className="about-card-panel">
                <span className="about-eyebrow">Clinical Background</span>
                <h1>Understanding Body Mass Index</h1>
                <p>
                    Body Mass Index (BMI) is a screening metric derived from a person&apos;s weight and height
                    (weight in kg divided by height in meters squared). Developed as a population-level tool,
                    it offers a quick, standardized indicator of whether someone falls into underweight,
                    healthy, overweight, or obese ranges.
                </p>
                <p>
                    While BMI is useful as an initial screening check, pairing it with{' '}
                    <strong>US Navy Body Fat %</strong>, <strong>Waist-to-Height Ratio</strong>, and{' '}
                    <strong>Total Daily Energy Expenditure (TDEE)</strong> provides a far more actionable view
                    of individual health.
                </p>
            </article>

            {/* WHO Reference Table */}
            <div className="who-section">
                <div className="who-text">
                    <span className="about-eyebrow">WHO Standard</span>
                    <h2>BMI Classification for Adults</h2>
                    <p>
                        The World Health Organization (WHO) defines the following BMI thresholds for adult
                        men and women aged 20 and older.
                    </p>
                    <a
                        href={chart}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="pdf-download-btn"
                    >
                        <FaFilePdf /> Download Official BMI Chart (PDF)
                    </a>
                </div>

                <div className="who-table-card">
                    <table className="who-table">
                        <thead>
                            <tr>
                                <th>Classification</th>
                                <th>BMI Range (kg/m&sup2;)</th>
                            </tr>
                        </thead>
                        <tbody>
                            {WHO_ROWS.map((row) => (
                                <tr key={row.label}>
                                    <td>{row.label}</td>
                                    <td>
                                        <span className={`range-pill ${row.tone}`}>{row.range}</span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Limitations Grid */}
            <div className="limitations-section">
                <div className="limitations-header">
                    <span className="about-eyebrow">Important Context</span>
                    <h2>Limitations of BMI</h2>
                    <p>
                        BMI is an imperfect proxy for adiposity. Keep these clinical factors in mind when
                        interpreting your score.
                    </p>
                </div>

                <div className="limitations-grid">
                    {LIMITATIONS.map((item) => (
                        <article className="limitation-card" key={item.title}>
                            <div className={`limitation-icon ${item.variant}`}>{item.icon}</div>
                            <h3>{item.title}</h3>
                            <p>{item.description}</p>
                        </article>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default About;
