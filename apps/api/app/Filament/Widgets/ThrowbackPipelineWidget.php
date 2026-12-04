<?php

namespace App\Filament\Widgets;

use App\Services\ThrowbackPipelineService;
use Filament\Widgets\Widget;
use Livewire\Attributes\Computed;

/**
 * The pipeline of recaps on the dashboard: how many are in each stage, how long a recap
 * spends in each one, and how long members wait. It refreshes itself every ten seconds.
 *
 * The widget only puts the numbers on screen. ThrowbackPipelineService reads them.
 */
class ThrowbackPipelineWidget extends Widget
{
    protected string $view = 'filament.widgets.throwback-pipeline';

    protected int|string|array $columnSpan = 'full';

    /** Right under the account widgets, above the totals. */
    protected static ?int $sort = 1;

    /** The state of the queue is what the staff open the dashboard for: no placeholder first. */
    protected static ?bool $isLazyLoaded = false;

    /**
     * @return array<string, mixed> see ThrowbackPipelineService::snapshot()
     */
    #[Computed]
    public function pipeline(): array
    {
        return app(ThrowbackPipelineService::class)->snapshot();
    }
}
