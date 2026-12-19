import React from 'react';
import { Link } from 'react-router-dom';
import { FaAppleAlt, FaDumbbell, FaArrowRight, FaChartLine, FaFireAlt, FaTint } from 'react-icons/fa';
import { MdNightlightRound } from 'react-icons/md';
import health from '../../assets/Healthy.png';
import './Home.css';

const Home = () => {
    return (
        <section className="home">
            {/* Hero Section */}
            <div className="hero-card">
                <div className="hero-content">
                    <span className="hero-eyebrow">Precision Health Analytics</span>
                    <h1>
                        Understand Your Body Metrics <br />
                        <span>With Clinical Clarity</span>
                    </h1>
                    <p>
                        Go beyond basic BMI. Evaluate your Body Mass Index alongside your
                        Basal Metabolic Rate (BMR), Total Daily Energy Expenditure (TDEE),
                        body fat estimation, hydration targets, and personalized macronutrient splits.
                    </p>
                    <div className="hero-actions">
                        <Link to="/calculator" className="btn-primary">
                            Launch Calculator <FaArrowRight size={14} />
                        </Link>
                        <Link to="/about" className="btn-secondary">
                            Learn About BMI
                        </Link>
                    </div>
                </div>

                <div className="hero-highlights">
                    <div className="highlight-tile">
                        <div className="highlight-icon blue"><FaChartLine /></div>
                        <div>
                            <h3>BMI &amp; Weight Range</h3>
                            <p>WHO classification, BMI Prime, and healthy range for your height.</p>
                        </div>
                    </div>
                    <div className="highlight-tile">
                        <div className="highlight-icon amber"><FaFireAlt /></div>
                        <div>
                            <h3>BMR, TDEE &amp; Macros</h3>
                            <p>Daily calorie targets and customizable protein, carb, and fat splits.</p>
                        </div>
                    </div>
                    <div className="highlight-tile">
                        <div className="highlight-icon cyan"><FaTint /></div>
                        <div>
                            <h3>Body Fat &amp; Hydration</h3>
                            <p>US Navy body fat %, lean mass, waist-to-height ratio, and daily water goals.</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Educational Spotlight */}
            <div className="spotlight-section">
                <div className="spotlight-visual">
                    <div className="spotlight-backdrop" />
                    <img src={health} alt="Balanced healthy lifestyle illustration" />
                </div>
                <div className="spotlight-info">
                    <span className="section-tag">Health Benchmarks</span>
                    <h2>What your BMI result means</h2>
                    <p>
                        A BMI range of 18.5 to 24.9 is considered a healthy weight for most adults.
                        Maintaining a healthy weight lowers the risk of metabolic conditions such as
                        type 2 diabetes, hypertension, and cardiovascular disease.
                    </p>
                    <p>
                        Because BMI alone cannot distinguish muscle mass from body fat, combining it
                        with waist-to-height ratio and body fat percentage gives you a far more
                        accurate picture of your overall fitness.
                    </p>
                </div>
            </div>

            {/* Pillars of Health */}
            <div className="pillars-grid">
                <article className="pillar-card">
                    <div className="pillar-icon pink">
                        <FaAppleAlt />
                    </div>
                    <h3>Balanced Nutrition</h3>
                    <p>
                        Whole foods, adequate protein, and controlled caloric intake support body
                        composition, steady energy, and long-term metabolic health.
                    </p>
                </article>

                <article className="pillar-card">
                    <div className="pillar-icon orange">
                        <FaDumbbell />
                    </div>
                    <h3>Consistent Training</h3>
                    <p>
                        Combining resistance training with cardiovascular activity preserves lean
                        muscle mass, improves insulin sensitivity, and raises daily expenditure.
                    </p>
                </article>

                <article className="pillar-card">
                    <div className="pillar-icon teal">
                        <MdNightlightRound />
                    </div>
                    <h3>Restorative Sleep</h3>
                    <p>
                        7–9 hours of quality sleep regulates appetite hormones, accelerates recovery,
                        and supports mental clarity and hormonal balance.
                    </p>
                </article>
            </div>
        </section>
    );
};

export default Home;
