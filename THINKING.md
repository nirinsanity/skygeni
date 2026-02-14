# Project Thinking

## Assumptions

1. **Quarterly Targets**: I assumed the target provided in the UI ($2.0M) represents the goal for the entire current quarter, split evenly across months for trend analysis.
2. **Year-over-Year Consistency**: Lacking historical data for 2026 targets, I assumed the monthly targets for Jan-Mar 2026 are identical to those of 2025.
3. **Currency Uniformity**: I assumed all monetary values in `deals.json` are in USD, as no currency code field exists.
4. **Fiscal Year**: I assumed the company runs on a Calendar Fiscal Year (Q1 = Jan-Mar), aligning "Current Quarter" logic accordingly.
5. **Reference Date**: I assumed the `todayDate` constant in the backend creates a stable reference point for all relative date calculations, effectively freezing the demo in a specific timeframe.

## Data Issues

1. **Inconsistent Deal Closure Dates**: A subset of deals marked "Closed Won" lack a `closed_at` timestamp, requiring me to filter them out of time-based revenue reports. Conversely, some active deals have premature `closed_at` dates.
2. **Missing Financial Data**: A significant portion of "Closed Won" deals have null or zero `amount` fields, which skews revenue aggregation and win rate value calculations.

## Tradeoffs

1. **In-Memory calculation**: I chose to process all `deals.json` and `activities.json` in memory on every request. This keeps the implementation simple without a database but sacrifices performance as data grows.
2. **Fixed "Today" Date**: To ensure consistent demo data, I hardcoded `todayDate` instead of using `new Date()`. This allows for reproducible scenarios but requires manual updates to "move time forward".
3. **Simplified Sparklines**: I used basic SVG paths for sparklines instead of a heavy charting library for these small components to keep the bundle size small, trading off some advanced interactivity features.
4. **Static Data Source**: I relied on static JSON files for simplicity, avoiding the overhead of a local database setup, which limits the ability to demonstrate real-time write operations.

## What would break at 10× scale?

1. **Memory Limits**: Loading 10x larger JSON files into Node.js memory might hit the heap limit or cause significant startup delays.
2. **Request Latency**: The `filter`, `map`, and `reduce` operations on 10x data arrays on _every request_ would likely cause timeouts or very slow dashboard loading times. I would need database indexing and aggregation pipelines.
3. **Frontend Rendering**: Rendering lists of thousands of "Risk Factors" without pagination or virtualization would freeze the browser UI.

## What did AI help with vs what you decided?

1. **AI Contribution**:
   - Generated the boilerplate code for Express backend and React frontend.
   - Wrote the complex D3 data visualization logic and SVG path generation.
   - Handled the tedious date manipulation and filtering logic for the quarterly data.
2. **My Decisions**:
   - Defined the specific business logic for "Risk Factors" (e.g., segment-based thresholds for Stale Deals).
   - Decided on the layout and composition of the Dashboard (Drivers, Risks, Recommendations).
   - Identified the data quality issues in the raw JSON files.

## Learnt

1. **Sales Domain Knowledge**: I gained a practical understanding of standard sales pipeline stages (Prospecting -> Negotiation -> Closed), key metrics (Pipeline Coverage, Win Rate), and common risk indicators.
