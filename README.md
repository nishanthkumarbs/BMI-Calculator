# FitMetrics Pro — Body Mass & Health Tools Suite

A modern, responsive React application for calculating Body Mass Index (BMI) and essential health metrics—including BMR & daily calories, Deurenberg body fat % estimates, hydration targets, Cut/Maintain/Bulk macronutrient splits, fat-distribution ratios, and Child/Teen BMI-for-age percentile guidance.

## Live Demo

[View Live Demo](https://bmicalculatorandinfo.netlify.app/)

## Health Tools & Features

- **BMI & Dual Unit Support**: Instant Metric (`cm`, `kg`) and Imperial (`ft`/`in`, `lbs`) calculations with automatic field conversion, BMI Prime, and healthy weight range.
- **BMR & Daily Calories**: Uses the **Mifflin-St Jeor** formula with activity-level multipliers to estimate maintenance calories (TDEE).
- **Body Fat % Estimate**: Uses the **Deurenberg** formula (clearly labeled as an estimate), plus optional **US Navy** circumference refinement.
- **Water Intake Calculator**: Suggests daily water intake in liters, glasses, and fluid ounces from weight and activity level.
- **Macro Splitter**: Splits daily calories into protein, carbs, and fats for **Cut**, **Maintain**, or **Bulk** goals with selectable macro ratio presets.
- **Waist-to-Height & Waist-to-Hip Ratios**: Evaluates central fat distribution (`WHtR` and sex-specific `WHR` thresholds) that BMI misses.
- **Child / Teen Mode (Ages 2–19)**: Automatically activates for ages 2–19 and explains that **BMI-for-age percentiles** apply instead of adult BMI categories.
- **Progress History & Exports**: Local history tracking with Recharts trend chart, CSV history export, and PNG report export.

## Tech Stack

- **React 19** + **React Router DOM**
- **Framer Motion**
- **Recharts**
- **html2canvas**
- **React Icons** + **Vite**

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
