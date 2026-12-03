{{--
    Styles of the coverage calendar. The panel's stylesheet is prebuilt, so Tailwind classes
    written in these views would not exist: the calendar brings its own small stylesheet,
    built on Filament's colour variables (--gray-*, --primary-*, --success-*, ...).
--}}
<style>
    .sc-root { display: grid; gap: 1.5rem; }

    .sc-summary { display: grid; gap: 1rem; grid-template-columns: repeat(auto-fit, minmax(11rem, 1fr)); }
    .sc-stat-label { font-size: .875rem; font-weight: 500; color: var(--gray-500); }
    .sc-stat-value { font-size: 1.875rem; font-weight: 600; line-height: 2.25rem; letter-spacing: -.025em; color: var(--gray-950); font-variant-numeric: tabular-nums; }
    .sc-stat-value-danger { color: var(--danger-600); }
    .sc-stat-note { font-size: .8125rem; color: var(--gray-500); }

    .sc-year-nav { display: flex; align-items: center; gap: .25rem; }

    .sc-months { display: grid; gap: 1.5rem 2rem; grid-template-columns: repeat(auto-fill, minmax(14rem, 1fr)); }
    .sc-month-name { margin-bottom: .5rem; font-size: .875rem; font-weight: 600; color: var(--gray-950); }
    .sc-grid { width: 100%; border-collapse: separate; border-spacing: 3px; table-layout: fixed; }
    .sc-grid th { padding-bottom: .125rem; font-size: .6875rem; font-weight: 500; color: var(--gray-500); text-align: center; }
    .sc-grid abbr { text-decoration: none; }
    .sc-grid td { padding: 0; }

    .sc-day {
        display: flex; align-items: center; justify-content: center;
        width: 100%; aspect-ratio: 1; border: 1px solid transparent; border-radius: .375rem;
        font-size: .75rem; font-weight: 500; font-variant-numeric: tabular-nums; line-height: 1;
        color: var(--gray-950);
    }
    button.sc-day { cursor: pointer; transition: transform 75ms ease-out, box-shadow 75ms ease-out; }
    button.sc-day:hover { transform: scale(1.12); box-shadow: 0 1px 3px rgb(0 0 0 / .25); }
    button.sc-day:focus-visible { outline: 2px solid var(--primary-600); outline-offset: 1px; }

    /* Dark text on the bright fills, white on the dark red: every pair passes 4.5:1. */
    .sc-day-done { background: var(--success-500); }
    /* Downloaded, with holes: the green of a downloaded day, striped. */
    .sc-day-incomplete { background: repeating-linear-gradient(135deg, var(--success-500) 0 5px, var(--success-300) 5px 10px); border-color: var(--success-600); }
    .sc-day-partial { background: var(--info-400); }
    .sc-day-running { background: var(--primary-400); animation: sc-pulse 1.6s ease-in-out infinite; }
    .sc-day-pending { background: var(--gray-200); border: 1px dashed var(--gray-500); }
    .sc-day-failed { background: var(--danger-600); color: #fff; }
    .sc-day-missing { background: var(--gray-100); border-color: var(--gray-300); color: var(--gray-600); }
    .sc-day-future { color: var(--gray-400); }

    .sc-legend { display: flex; flex-wrap: wrap; gap: .5rem 1.25rem; margin-top: 1.5rem; font-size: .8125rem; color: var(--gray-600); list-style: none; padding: 0; }
    .sc-legend li { display: flex; align-items: center; gap: .5rem; }
    .sc-day-swatch { width: .875rem; flex: none; animation: none; }
    .sc-day-future.sc-day-swatch { border: 1px solid var(--gray-300); }

    .sc-gaps { width: 100%; border-collapse: collapse; font-size: .875rem; font-variant-numeric: tabular-nums; color: var(--gray-950); }
    .sc-gaps th, .sc-gaps td { padding: .5rem .75rem; text-align: left; border-bottom: 1px solid var(--gray-200); }
    .sc-gaps thead th { font-size: .8125rem; font-weight: 500; color: var(--gray-500); }
    .sc-gaps tfoot th, .sc-gaps tfoot td { font-weight: 600; border-bottom: 0; }
    .sc-gaps .sc-gaps-number { text-align: right; }
    .sc-gaps-note, .sc-gaps-empty { font-size: .875rem; color: var(--gray-600); }
    .sc-gaps-note { margin-bottom: .75rem; }
    .sc-gaps-note code { font-size: .8125rem; padding: .125rem .375rem; border-radius: .25rem; background: var(--gray-100); color: var(--gray-950); }

    @keyframes sc-pulse { 50% { opacity: .55; } }
    @media (prefers-reduced-motion: reduce) {
        .sc-day-running { animation: none; }
        button.sc-day { transition: none; }
    }

    :where(.dark) .sc-stat-label, :where(.dark) .sc-stat-note, :where(.dark) .sc-grid th { color: var(--gray-400); }
    :where(.dark) .sc-stat-value, :where(.dark) .sc-month-name { color: #fff; }
    :where(.dark) .sc-stat-value-danger { color: var(--danger-400); }
    :where(.dark) .sc-day-pending { background: var(--gray-700); border-color: var(--gray-400); color: #fff; }
    :where(.dark) .sc-day-missing { background: var(--gray-800); border-color: var(--gray-700); color: var(--gray-400); }
    :where(.dark) .sc-day-future { color: var(--gray-600); }
    :where(.dark) .sc-day-future.sc-day-swatch { border-color: var(--gray-600); }
    :where(.dark) .sc-legend { color: var(--gray-400); }
    :where(.dark) .sc-gaps { color: #fff; }
    :where(.dark) .sc-gaps th, :where(.dark) .sc-gaps td { border-color: var(--gray-700); }
    :where(.dark) .sc-gaps thead th, :where(.dark) .sc-gaps-note, :where(.dark) .sc-gaps-empty { color: var(--gray-400); }
    :where(.dark) .sc-gaps-note code { background: var(--gray-800); color: #fff; }
</style>
