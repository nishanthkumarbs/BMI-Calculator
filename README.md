# FitMetrics Pro — Body Mass & Metabolic Calculator

A modern, responsive React application for calculating Body Mass Index (BMI), metabolic energy expenditure (BMR/TDEE), body composition, daily hydration, and customizable macronutrient targets with interactive progress tracking.

## Live Demo

[View Live Demo](https://bmicalculatorandinfo.netlify.app/)

## Features

- **Dual Unit Support**: Seamless Metric (`cm`, `kg`) and Imperial (`ft`/`in`, `lbs`) switching with automatic field conversion.
- **Clinical BMI & Weight Range**: Instant BMI calculation, WHO classification, BMI Prime ratio, continuous visual gauge, and healthy weight range for your height.
- **Metabolic Engine**: Basal Metabolic Rate (Mifflin-St Jeor) and Total Daily Energy Expenditure (TDEE) across 5 activity levels.
- **Weight Goal Projection & Macros**: Estimated timeline to reach your target weight plus live-switchable macronutrient presets (Balanced, High Protein, Low Carb, Athletic).
- **Body Composition (Optional)**: US Navy Body Fat % estimation, Lean Body Mass, Fat Mass, and Waist-to-Height Ratio (WHtR).
- **Daily Hydration Target**: Recommended fluid intake in liters, ounces, and glasses based on weight and activity.
- **Progress History & Exports**: Local history persistence with interactive Recharts trend visualization, CSV history export, and PNG report export.
- **Global Light & Dark Theme**: Consistent glassmorphic UI across Home, Calculator, and About pages.

## Tech Stack

- **React 19** + **React Router DOM**
- **Framer Motion** for smooth UI transitions
- **Recharts** for progress visualization
- **html2canvas** for PNG report exports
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
