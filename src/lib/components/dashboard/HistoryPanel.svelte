<!-- src/lib/components/dashboard/HistoryPanel.svelte -->
<script lang="ts">
    import { t } from '$lib/i18n.svelte';
    import { Pencil, Trash2 } from 'lucide-svelte';
    import type { DayHistory } from '$lib/state.svelte';

    let { history, onEdit, onDelete, mobileActive }: { 
        history: DayHistory[], 
        onEdit: (meal: any) => void, 
        onDelete: (id: string) => void,
        mobileActive: boolean
    } = $props();

    function getMacroPercent(day: any, macroKey: string) {
        const total = day.totals.protein + day.totals.carbs + day.totals.fat + day.totals.fiber;
        if (total === 0) return 0;
        return (day.totals[macroKey] / total) * 100;
    }

    function getBadgeColor(id: string) {
        const lower = id ? id.toLowerCase() : '';
        if (lower.includes('breakfast')) return 'bg-orange-100 text-orange-800 dark:bg-orange-900/40 dark:text-orange-200';
        if (lower.includes('lunch')) return 'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-200';
        if (lower.includes('dinner') || lower.includes('diner')) return 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/40 dark:text-indigo-200';
        if (lower.includes('snack')) return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200';
        return 'bg-pink-100 text-pink-800 dark:bg-pink-900/40 dark:text-pink-200';
    }

    // Helper to get clean label from i18n (removes unit suffix like " (g)")
    function getLabel(key: string) {
        return t(key).split(' (')[0];
    }
</script>

<aside class={`${mobileActive ? 'flex' : 'hidden'} md:flex flex-col w-full md:w-[360px] flex-shrink-0 bg-gray-50/80 dark:bg-[#171717]/80 backdrop-blur-sm md:rounded-2xl overflow-hidden transition-colors duration-200 absolute md:relative z-10 h-full`}>
    <div class="p-5 sticky top-0 bg-gray-50/90 dark:bg-[#171717]/90 backdrop-blur z-10 flex justify-between items-center border-b border-gray-200/50 dark:border-gray-800/50">
        <h2 class="text-xs font-bold text-gray-500 uppercase tracking-widest">{t('history')}</h2>
    </div>
    <div class="px-4 pb-20 md:pb-4 space-y-8 overflow-y-auto h-full pt-4">
        {#if history.length === 0}
            <div class="text-center py-10 text-gray-400 text-sm">{t('noHistory')}</div>
        {/if}
        {#each history as day}
            <div class="space-y-4">
                <div>
                    <div class="flex justify-between items-end text-sm text-gray-900 dark:text-gray-200 font-bold mb-2">
                        <span>{day.date}</span>
                        <!-- Updated: Grey Calorie Badge -->
                        <span class="font-mono text-xs text-gray-600 dark:text-gray-400 bg-gray-200 dark:bg-gray-800 px-2 py-0.5 rounded-full">{day.totals.calories} kcal</span>
                    </div>
                    {#if day.totals.calories > 0}
                        <div class="flex h-1.5 w-full bg-gray-200 dark:bg-gray-800 rounded-full overflow-hidden">
                            <div class="bg-blue-500" style={`width: ${getMacroPercent(day, 'protein')}%`}></div>
                            <div class="bg-yellow-500" style={`width: ${getMacroPercent(day, 'carbs')}%`}></div>
                            <div class="bg-red-500" style={`width: ${getMacroPercent(day, 'fat')}%`}></div>
                            <div class="bg-emerald-500" style={`width: ${getMacroPercent(day, 'fiber')}%`}></div>
                        </div>
                        <!-- Updated: Translated Macros -->
                        <div class="flex justify-between text-[10px] font-medium text-gray-500 dark:text-gray-400 mt-1.5">
                            <span>{getLabel('protein')}: {day.totals.protein}g</span>
                            <span>{getLabel('carbs')}: {day.totals.carbs}g</span>
                            <span>{getLabel('fat')}: {day.totals.fat}g</span>
                            <span class="text-emerald-600 dark:text-emerald-400">{getLabel('fiber')}: {day.totals.fiber || 0}g</span>
                        </div>
                    {/if}
                </div>
                <div class="space-y-3">
                    {#each day.meals as meal}
                        <div class="group relative flex flex-col p-4 rounded-xl bg-white dark:bg-[#202020] border border-gray-100 dark:border-gray-700/50 shadow-sm hover:shadow-md hover:border-gray-300 dark:hover:border-gray-600 transition-all cursor-default">
                            <div class="flex justify-between items-start mb-2">
                                <div class="flex-1 min-w-0 pr-2">
                                    <h4 class="text-sm font-bold text-gray-900 dark:text-white line-clamp-1 mb-1" title={meal.name}>{meal.name}</h4>
                                    {#if meal.friendly_id}
                                        <span class={`inline-block text-[9px] px-1.5 py-0.5 rounded ${getBadgeColor(meal.friendly_id)} font-bold uppercase tracking-wider`}>
                                            {meal.friendly_id}
                                        </span>
                                    {/if}
                                    {#if meal.edited}
                                        <span class="text-[9px] text-gray-400 uppercase tracking-widest ml-1">Edited</span>
                                    {/if}
                                </div>
                                <div class="flex gap-1 md:opacity-0 group-hover:opacity-100 transition-opacity">
                                    <button onclick={() => onEdit(meal)} class="text-gray-400 hover:text-blue-500 p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md transition-colors" title="Edit"><Pencil size={14} /></button>
                                    <button onclick={() => onDelete(meal.id)} class="text-gray-400 hover:text-red-500 p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md transition-colors" title="Delete"><Trash2 size={14} /></button>
                                </div>
                            </div>
                            <div class="text-xs font-medium text-gray-500 dark:text-gray-400 flex justify-between items-center mt-1">
                                <span>{meal.time}</span>
                                <!-- Updated: Grey Calorie Badge -->
                                <span class="font-mono text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-gray-800 px-1.5 py-0.5 rounded">{meal.calories} kcal</span>
                            </div>
                        </div>
                    {/each}
                </div>
            </div>
        {/each}
    </div>
</aside>