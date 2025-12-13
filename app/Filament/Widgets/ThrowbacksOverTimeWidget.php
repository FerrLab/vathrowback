<?php

namespace App\Filament\Widgets;

use App\Models\Throwback;
use Carbon\Carbon;
use Filament\Actions\Action;
use Filament\Support\Facades\FilamentIcon;
use Filament\Support\Icons\Heroicon;
use Filament\Widgets\ChartWidget;
use Filament\Widgets\View\WidgetsIconAlias;
use Filament\Schemas\Schema;
use Filament\Forms;
use Illuminate\Support\Facades\DB;

class ThrowbacksOverTimeWidget extends ChartWidget
{

    //protected static ?string $heading = 'Throwbacks over time';

    protected int|string|array $columnSpan = 'full';

    public ?string $filter = 'day';

    public function getFiltersSchema(): Schema
    {
        $schema = Schema::make($this);

        return $schema->columns(3)->components([
            Forms\Components\Select::make('filter')
                ->label('Interval')
                ->options([
                    'hour' => 'Per Hour (last 24h)',
                    'day' => 'Per Day (last 30d)',
                    'week' => 'Per Week (last 12w)',
                ])
                ->default('day')
                ->live(),
        ]);
    }

    public function getFiltersTriggerAction(): Action
    {
        return Action::make('filter')
            ->label(__('filament-widgets::chart.actions.filter.label'))
            ->iconButton()
            ->icon(FilamentIcon::resolve(WidgetsIconAlias::CHART_WIDGET_FILTER) ?? Heroicon::Funnel)
            ->color('gray')
            ->livewireClickHandlerEnabled(false);
    }

    protected function getData(): array
    {
        $interval = $this->filter ?? 'day';

        switch ($interval) {
            case 'hour':
                $labels = [];
                $data = [];
                $start = now()->subHours(23)->startOfHour();
                for ($i = 0; $i < 24; $i++) {
                    $from = (clone $start)->addHours($i);
                    $to = (clone $from)->endOfHour();
                    $count = Throwback::whereBetween('created_at', [$from, $to])->count();
                    $labels[] = $from->format('H:00');
                    $data[] = $count;
                }
                break;
            case 'week':
                $labels = [];
                $data = [];
                $start = now()->startOfWeek()->subWeeks(11);
                for ($i = 0; $i < 12; $i++) {
                    $from = (clone $start)->addWeeks($i);
                    $to = (clone $from)->endOfWeek();
                    $count = Throwback::whereBetween('created_at', [$from, $to])->count();
                    $labels[] = 'W' . $from->format('W');
                    $data[] = $count;
                }
                break;
            case 'day':
            default:
                $labels = [];
                $data = [];
                $start = now()->subDays(29)->startOfDay();
                for ($i = 0; $i < 30; $i++) {
                    $from = (clone $start)->addDays($i);
                    $to = (clone $from)->endOfDay();
                    $count = Throwback::whereBetween('created_at', [$from, $to])->count();
                    $labels[] = $from->format('M d');
                    $data[] = $count;
                }
                break;
        }

        return [
            'datasets' => [
                [
                    'label' => 'Throwbacks',
                    'data' => $data,
                    'borderColor' => '#f59e0b',
                    'backgroundColor' => 'rgba(245, 158, 11, 0.2)',
                    'tension' => 0.3,
                ],
            ],
            'labels' => $labels,
        ];
    }

    protected function getType(): string
    {
        return 'line';
    }
}
