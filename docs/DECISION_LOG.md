# Architectural Decision Log — Skylark BI Agent

This document records the key architectural, analytical, data ingestion, and security decisions made during the design and implementation of the Skylark BI Agent platform.

---

## 1. Monday.com Production vs. Excel Reference Fallback

- **Decision**: Monday.com GraphQL API is designated as the authoritative production source of truth. Local Excel files (`Deal funnel Data.xlsx` and `Work_Order_Tracker Data.xlsx`) are strictly used as development/reference data when live Monday.com API credentials (`MONDAY_API_KEY`, `MONDAY_DEALS_BOARD_ID`, `MONDAY_WORK_ORDERS_BOARD_ID`) are absent in the environment.
- **Rationale**: Ensures zero downtime during local development or offline reference while maintaining full production-grade GraphQL query capability for live deployment.

---

## 2. Deterministic Pandas Analytics (No AI Metric Invention)

- **Decision**: Python Pandas performs 100% of all business metrics calculations (Pipeline, Weighted Revenue, Win Rate, Work Order Completion, Receivables, Sector Summaries). Gemini is strictly prohibited from inventing or performing calculations.
- **Rationale**: Business founders require 100% trustworthy, audit-verifiable numbers. Gemini's role is strictly restricted to natural language intent classification and executive briefing narrative synthesis using Pandas-verified payload values.

---

## 3. Configurable Probability Weight Assumptions

- **Decision**: Closure probability weights for pipeline weighting default to `High = 0.80`, `Medium = 0.50`, `Low = 0.20`, and `Unknown = 0.50`. These weights are loaded dynamically from environment variables (`HIGH_PROBABILITY_WEIGHT`, `MEDIUM_PROBABILITY_WEIGHT`, `LOW_PROBABILITY_WEIGHT`).
- **Rationale**: Prevents hardcoding business assumptions and documents that 80/50/20 probability weighting is a configurable assumption rather than an unalterable business rule.

---

## 4. Normalization & Data Quality Engine

- **Decision**: Raw datasets undergo a multi-pass normalization pipeline that strips embedded header artifact rows (e.g. `Deal Status == 'Deal Status'`), standardizes sector names into canonical categories (`Renewables`, `Mining`, `Railways`, `Powerline`, `Construction`, `Others`), and normalizes currency and date formats. Missing values are never silently invented; instead, structured `DataQualityWarning` indicators are generated and surfaced to the UI.
- **Rationale**: Surfacing data hygiene issues (e.g. 71 deals missing close dates, 177 deals missing commercial values) empowers founders to fix data entry gaps in Monday.com.

---

## 5. Cross-Board Deal Name & Customer Code Matching

- **Decision**: Cross-board matching between pipeline deals and execution work orders first attempts exact deal name matching. When deal names differ or are non-unique, the engine falls back to matching by customer code (`Client Code` vs `Customer Name Code`) and sector, while flagging cross-board ambiguity warnings in the Data Health audit.
- **Rationale**: Prevents incorrect one-to-one assumptions when deal names are masked or inconsistently entered across sales and operations boards.
