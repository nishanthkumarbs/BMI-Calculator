# FitMetrics Pro — Body Mass & Health Tools Suite

A modern, responsive React application (from `320px` mobile screens to desktop) for calculating Body Mass Index (BMI) and essential health & fitness metrics—including multi-profile tracking, Ideal Body Weight, an interactive What-If weight simulator, BMR & daily calories, Deurenberg body fat % estimates, hydration targets, Cut/Maintain/Bulk macronutrient splits, fat-distribution ratios, Heart Rate training zones, and Child/Teen BMI-for-age percentile guidance.

## Live Demo

[View Live Demo](https://bmicalculatorandinfo.netlify.app/)

## Health Tools & Features

- **Multi-Profile Manager**: Create, switch, and delete independent user or phase profiles, each with saved inputs and separate progress history.
- **BMI & Dual Unit Support**: Instant Metric (`cm`, `kg`) and Imperial (`ft`/`in`, `lbs`) calculations with automatic field conversion, BMI Prime, continuous gauge, and healthy weight range.
- **Ideal Body Weight (IBW)**: Computes Devine, Robinson, Miller, and average clinical IBW benchmarks.
- **BMR & Daily Calories**: Uses the **Mifflin-St Jeor** formula with activity-level multipliers to estimate maintenance calories (TDEE).
- **Body Fat % Estimate**: Uses the **Deurenberg** formula (clearly labeled as an estimate), plus optional **US Navy** circumference refinement.
- **Water Intake Calculator**: Suggests daily water intake in liters, glasses, and fluid ounces from weight and activity level.
- **Macro Splitter**: Splits daily calories into protein, carbs, fats, and fiber targets for **Cut**, **Maintain**, or **Bulk** goals with selectable macro ratio presets.
- **Interactive What-If Weight Simulator**: Adjust target weight and weekly pace via slider to preview projected BMI, daily calories, and estimated target completion date.
- **Heart Rate Training Zones**: Calculates Tanaka Max HR and Zones 1–5 (Recovery through Peak Effort).
- **Workout Calorie Burn Estimator**: Estimates per-session, weekly, and daily-average calories burned using Compendium MET values across 8 exercise types.
- **Waist-to-Height & Waist-to-Hip Ratios**: Evaluates central fat distribution (`WHtR` and sex-specific `WHR` thresholds) that BMI misses.
- **Child / Teen Mode (Ages 2–19)**: Automatically activates for ages 2–19 and explains that **BMI-for-age percentiles** apply instead of adult BMI categories.
- **Progress History & Exports**: Dual-mode BMI/Weight Recharts trend chart, CSV history export, PNG report export, and one-click clipboard summary copy.

## Tech Stack

- **React 19** + **React Router DOM**
- **Framer Motion**
- **Recharts**
- **html2canvas**
- **React Icons** + **Vite**

## Project Structure

```text
src/
├── assets/                 # Static images and WHO BMI PDF chart
├── components/             # Shared UI & layout components (Navbar, Footer, Ads)
├── context/                # Theme context and provider
├── pages/                  # Route pages (Home, About, modular Calculator)
├── styles/                 # CSS design tokens (variables.css) and global styles
├── utils/                  # Health math formulas and multi-profile storage
├── App.jsx
└── main.jsx
```

## Getting Started

1. Clone the repository:
   ```bash
   git clone https://github.com/nishanthkumarbs/BMI-Calculator.git
   ```
2. Navigate to the project directory:
   ```bash
   cd bmi-calculator
   ```
3. Install dependencies:
   ```bash
   npm install
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```
5. Open `http://localhost:5173` in your browser.

## License

Licensed under the [MIT License](LICENSE) © 2026 Nishanth Kumar B S.
