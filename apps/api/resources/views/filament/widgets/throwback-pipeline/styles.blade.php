{{--
    Styles of the pipeline widget. The panel's stylesheet is prebuilt, so Tailwind classes
    written in these views would not exist: the widget brings its own small stylesheet, built
    on Filament's colour variables (--gray-*, --danger-*, --success-*).

    The four stage colours are one blue, light to dark in the order of the stages, so the
    order can be read from the colour. Both sets passed the checks for an ordered ramp
    (steps apart, and the step nearest the card's background still visible on it).
--}}
<style>
    .tp-root {
        --tp-created: #84b9f3;
        --tp-queued: #338ced;
        --tp-fetching: #1b64be;
        --tp-building: #0e3d7e;
        --tp-surface: #fff;
        container-type: inline-size;
        display: grid;
        gap: 1.5rem;
    }
    :where(.dark) .tp-root {
        --tp-created: #b6d5f8;
        --tp-queued: #6aabf1;
        --tp-fetching: #257de0;
        --tp-building: #1757ac;
        --tp-surface: var(--gray-900);
    }

    /* The four numbers. */
    .tp-summary { display: grid; gap: 1.25rem 1.5rem; grid-template-columns: repeat(auto-fit, minmax(10.5rem, 1fr)); margin: 0; }
    .tp-stat-label { font-size: .875rem; font-weight: 500; color: var(--gray-500); }
    .tp-stat-value { margin: 0; font-size: 1.5rem; font-weight: 600; line-height: 2rem; letter-spacing: -.02em; color: var(--gray-950); white-space: nowrap; }
    .tp-stat-note { margin: 0; font-size: .8125rem; color: var(--gray-500); }

    /* Where the time goes: a thin bar, a part for each stage, 2px of card between the parts. */
    .tp-heading { margin-bottom: .25rem; font-size: .875rem; font-weight: 500; color: var(--gray-500); }
    .tp-empty { font-size: .875rem; color: var(--gray-600); }
    .tp-bar { display: flex; gap: 2px; }
    /* The part to aim at is taller than the bar it shows. */
    .tp-seg { position: relative; display: flex; align-items: center; flex: 1 1 0; min-width: 0; height: 1.5rem; outline: none; }
    .tp-seg i { display: block; width: 100%; height: .5rem; transition: filter 75ms ease-out; }
    .tp-seg:first-child i { border-start-start-radius: 999px; border-end-start-radius: 999px; }
    .tp-seg:last-child i { border-start-end-radius: 999px; border-end-end-radius: 999px; }
    .tp-seg-created i { background: var(--tp-created); }
    .tp-seg-queued i { background: var(--tp-queued); }
    .tp-seg-fetching i { background: var(--tp-fetching); }
    .tp-seg-building i { background: var(--tp-building); }
    .tp-seg:hover i, .tp-seg:focus-visible i { filter: brightness(1.15); }
    .tp-seg:focus-visible i { outline: 2px solid var(--gray-950); outline-offset: 2px; }

    /* The same words on hover and on keyboard focus. The cards under the bar repeat every figure. */
    .tp-seg::after {
        content: attr(data-tip);
        position: absolute; bottom: 100%; inset-inline-start: 0; z-index: 10;
        padding: .25rem .5rem; border-radius: .375rem;
        background: var(--gray-950); color: #fff;
        font-size: .75rem; font-weight: 500; line-height: 1.25rem; white-space: nowrap;
        opacity: 0; pointer-events: none; transition: opacity 75ms ease-out;
    }
    .tp-seg-tip-end::after { inset-inline-start: auto; inset-inline-end: 0; }
    .tp-seg:hover::after, .tp-seg:focus-visible::after { opacity: 1; }

    /*
        The stages. Each card takes four rows of the list's grid (name, what happens, how many,
        the times) and shares them with the others, so the numbers stand on one line across
        the cards however long a description runs.
    */
    .tp-stages { display: grid; gap: 1rem; grid-template-columns: repeat(auto-fit, minmax(9.5rem, 1fr)); margin: 0; padding: 0; list-style: none; }
    .tp-stage {
        position: relative; display: grid; grid-row: span 4; grid-template-rows: subgrid; gap: 0;
        min-width: 0; padding: .875rem; border: 1px solid var(--gray-200); border-radius: .75rem;
    }
    .tp-stage-name { display: flex; align-items: center; gap: .5rem; font-size: .875rem; font-weight: 600; color: var(--gray-950); }
    .tp-stage-does { margin-top: .25rem; font-size: .75rem; line-height: 1.125rem; color: var(--gray-500); }
    .tp-stage-now { display: grid; margin-top: .75rem; }
    .tp-stage-count { font-size: 1.875rem; font-weight: 600; line-height: 2.25rem; letter-spacing: -.025em; color: var(--gray-950); }
    .tp-stage-unit { font-size: .8125rem; color: var(--gray-500); }

    .tp-swatch { display: inline-flex; flex: none; width: .75rem; }
    .tp-swatch i { display: block; width: 100%; height: .75rem; border-radius: .1875rem; }
    .tp-delivered-icon { flex: none; width: 1rem; height: 1rem; color: var(--success-600); }

    /* The times: a small name over each figure, which fits the narrowest card. */
    .tp-stage-detail { margin-top: .75rem; padding-top: .75rem; border-top: 1px solid var(--gray-200); }
    .tp-figures { display: grid; gap: .5rem; margin: 0; }
    .tp-figures dt { font-size: .75rem; color: var(--gray-500); }
    .tp-figures dd { margin: 0; font-size: .875rem; font-weight: 600; font-variant-numeric: tabular-nums; color: var(--gray-950); }

    /* A stuck stage says so in words, with an icon: the colour alone would not be enough. */
    .tp-stage-stuck { border-color: var(--danger-600); }
    .tp-stuck { display: flex; align-items: flex-start; gap: .375rem; margin-top: .625rem; font-size: .8125rem; font-weight: 600; line-height: 1.125rem; color: var(--danger-600); }
    .tp-stuck-icon { flex: none; width: 1rem; height: 1rem; margin-top: .0625rem; }

    /* With room for all five in a row, an arrow sits in each gap. */
    @container (min-width: 44rem) {
        .tp-stages { grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 1.25rem; }
        .tp-stage + .tp-stage::before {
            content: ''; position: absolute; top: 1.25rem; inset-inline-start: -.9375rem;
            width: .4375rem; height: .4375rem; border-block-start: 2px solid var(--gray-400); border-inline-end: 2px solid var(--gray-400);
            transform: rotate(45deg);
        }
    }

    /* With more room still, a figure stands beside its name. */
    @container (min-width: 72rem) {
        .tp-stage { padding: 1rem; }
        .tp-figures { gap: .375rem; }
        .tp-figures div { display: flex; align-items: baseline; justify-content: space-between; gap: .75rem; }
        .tp-figures dt { font-size: .8125rem; }
        .tp-figures dd { font-size: .8125rem; text-align: end; }
    }

    @media (prefers-reduced-motion: reduce) {
        .tp-seg i, .tp-seg::after { transition: none; }
    }

    :where(.dark) .tp-stat-label, :where(.dark) .tp-stat-note, :where(.dark) .tp-heading,
    :where(.dark) .tp-stage-does, :where(.dark) .tp-stage-unit, :where(.dark) .tp-figures dt, :where(.dark) .tp-empty { color: var(--gray-400); }
    :where(.dark) .tp-stat-value, :where(.dark) .tp-stage-name, :where(.dark) .tp-stage-count, :where(.dark) .tp-figures dd { color: #fff; }
    :where(.dark) .tp-stage, :where(.dark) .tp-stage-detail { border-color: var(--gray-700); }
    :where(.dark) .tp-seg:focus-visible i { outline-color: #fff; }
    :where(.dark) .tp-seg::after { background: #fff; color: var(--gray-950); }
    :where(.dark) .tp-stage-stuck { border-color: var(--danger-400); }
    :where(.dark) .tp-stuck { color: var(--danger-400); }
    :where(.dark) .tp-delivered-icon { color: var(--success-400); }
    :where(.dark) .tp-stage + .tp-stage::before { border-color: var(--gray-500); }
</style>
