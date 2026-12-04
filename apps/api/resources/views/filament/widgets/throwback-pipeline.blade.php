@php
    /** @var \App\Filament\Widgets\ThrowbackPipelineWidget $this */
    $pipeline = $this->pipeline;
@endphp

<x-filament-widgets::widget>
    @include('filament.widgets.throwback-pipeline.styles')

    <x-filament::section>
        <x-slot name="heading">Recap pipeline</x-slot>
        <x-slot name="description">From a member's request to the delivered recap. Updates every 10 seconds.</x-slot>

        <div class="tp-root" wire:poll.10s>
            @include('filament.widgets.throwback-pipeline.summary', ['pipeline' => $pipeline])
            @include('filament.widgets.throwback-pipeline.split', ['pipeline' => $pipeline])
            @include('filament.widgets.throwback-pipeline.stages', ['pipeline' => $pipeline])
        </div>
    </x-filament::section>
</x-filament-widgets::widget>
