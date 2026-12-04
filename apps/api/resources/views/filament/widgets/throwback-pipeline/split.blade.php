{{--
    Where the time of a recap goes: one thin bar, split by stage. The cards under it give every
    figure, and their swatches say which part is which, so the bar itself carries no text.
    $pipeline: see ThrowbackPipelineService::snapshot().
--}}
@php
    $parts = collect($pipeline['stages'])->filter(fn (array $stage) => ($stage['average_seconds'] ?? 0) > 0)->values();
    $describe = fn (array $stage) => \App\Support\Duration::precise($stage['average_seconds']).' ('.round($stage['share'] * 100).'%) '.strtolower($stage['status']->label());
@endphp

<div class="tp-split">
    <p class="tp-heading">Where the time goes</p>

    @if ($parts->isEmpty())
        <p class="tp-empty">
            No recap has gone through the pipeline since the time of each stage is recorded. The averages appear with the first delivery.
        </p>
    @else
        <div class="tp-bar" role="group" aria-label="Average time of a recap in each stage">
            @foreach ($parts as $index => $stage)
                <span
                    @class(['tp-seg', 'tp-seg-'.$stage['status']->value, 'tp-seg-tip-end' => $index >= $parts->count() / 2])
                    style="flex-grow: {{ $stage['average_seconds'] }}"
                    role="img"
                    tabindex="0"
                    aria-label="{{ $describe($stage) }}"
                    data-tip="{{ $describe($stage) }}"
                ><i></i></span>
            @endforeach
        </div>
    @endif
</div>
