{{--
    The pipeline, one card for each stage and one for the delivered recaps.
    Every card has the same four rows (name, what happens, how many, the times), so the rows
    line up across the cards.
    $pipeline: see ThrowbackPipelineService::snapshot().
--}}
@php
    $delivered = $pipeline['delivered'];
    $stuckAfter = \App\Support\Duration::precise(\App\Services\ThrowbackPipelineService::STUCK_AFTER_SECONDS);
@endphp

<ol class="tp-stages">
    @foreach ($pipeline['stages'] as $stage)
        <li @class(['tp-stage', 'tp-stage-stuck' => $stage['stuck']])>
            <p class="tp-stage-name">
                <span class="tp-swatch tp-seg-{{ $stage['status']->value }}" aria-hidden="true"><i></i></span>
                {{ $stage['status']->label() }}
            </p>
            <p class="tp-stage-does">{{ $stage['status']->does() }}</p>

            <p class="tp-stage-now">
                <span class="tp-stage-count">{{ number_format($stage['count']) }}</span>
                <span class="tp-stage-unit">{{ $stage['count'] === 1 ? 'recap here now' : 'recaps here now' }}</span>
            </p>

            <div class="tp-stage-detail">
                <dl class="tp-figures">
                    <div>
                        <dt>Average time</dt>
                        <dd>{{ \App\Support\Duration::precise($stage['average_seconds']) }}</dd>
                    </div>
                    <div>
                        <dt>Longest now</dt>
                        <dd>{{ \App\Support\Duration::precise($stage['oldest_seconds']) }}</dd>
                    </div>
                </dl>

                @if ($stage['stuck'])
                    <p class="tp-stuck">
                        <x-filament::icon icon="heroicon-m-exclamation-triangle" class="tp-stuck-icon" />
                        Stuck: here for more than {{ $stuckAfter }}
                    </p>
                @endif
            </div>
        </li>
    @endforeach

    <li class="tp-stage tp-stage-delivered">
        <p class="tp-stage-name">
            <x-filament::icon icon="heroicon-m-check-circle" class="tp-delivered-icon" />
            {{ \App\Enum\Throwback\Status::DONE->label() }}
        </p>
        <p class="tp-stage-does">{{ \App\Enum\Throwback\Status::DONE->does() }}</p>

        <p class="tp-stage-now">
            <span class="tp-stage-count">{{ number_format($delivered['last_hour']) }}</span>
            <span class="tp-stage-unit">in the last hour</span>
        </p>

        <div class="tp-stage-detail">
            <dl class="tp-figures">
                <div>
                    <dt>Last 24 hours</dt>
                    <dd>{{ number_format($delivered['last_day']) }}</dd>
                </div>
                <div>
                    <dt>This year</dt>
                    <dd>{{ number_format($delivered['year']) }}</dd>
                </div>
                <div>
                    <dt>Last delivery</dt>
                    <dd>{{ $delivered['last_seconds_ago'] === null ? '–' : \App\Support\Duration::precise($delivered['last_seconds_ago']).' ago' }}</dd>
                </div>
            </dl>
        </div>
    </li>
</ol>
