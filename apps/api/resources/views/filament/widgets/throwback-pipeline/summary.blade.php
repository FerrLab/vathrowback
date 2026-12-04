{{--
    The four numbers above the pipeline.
    $pipeline: see ThrowbackPipelineService::snapshot().
--}}
@php
    $timing = $pipeline['timing'];
    $estimate = $pipeline['estimate'];
    $sample = $timing['sample'] === 1 ? 'the last delivered recap' : 'the last '.number_format($timing['sample']).' delivered recaps';
@endphp

<dl class="tp-summary">
    <div class="tp-stat">
        <dt class="tp-stat-label">In the pipeline</dt>
        <dd class="tp-stat-value">{{ number_format($pipeline['in_flight']) }}</dd>
        <dd class="tp-stat-note">
            {{ $pipeline['in_flight'] === 0
                ? 'No recap in progress'
                : number_format($pipeline['waiting']).' waiting, '.number_format($pipeline['working']).' being worked on' }}
        </dd>
    </div>

    <div class="tp-stat">
        <dt class="tp-stat-label">Request to delivery</dt>
        <dd class="tp-stat-value">{{ \App\Support\Duration::precise($timing['total_seconds']) }}</dd>
        <dd class="tp-stat-note">{{ $timing['sample'] === 0 ? 'No recap measured yet' : 'Average of '.$sample }}</dd>
    </div>

    <div class="tp-stat">
        <dt class="tp-stat-label">Wait before work starts</dt>
        <dd class="tp-stat-value">{{ \App\Support\Duration::precise($timing['waiting_seconds']) }}</dd>
        <dd class="tp-stat-note">{{ $timing['sample'] === 0 ? 'No recap measured yet' : 'Average time received and queued' }}</dd>
    </div>

    <div class="tp-stat">
        <dt class="tp-stat-label">A new request would wait</dt>
        <dd class="tp-stat-value">{{ $estimate['ahead'] === 0 ? 'No wait' : 'about '.\App\Support\Duration::rough($estimate['seconds']) }}</dd>
        <dd class="tp-stat-note">
            {{ number_format($estimate['ahead']) }} ahead, {{ \App\Support\Duration::precise($estimate['seconds_per_position']) }} each
            ({{ $estimate['measured'] ? 'measured' : 'default pace, too few deliveries to measure' }})
        </dd>
    </div>
</dl>
