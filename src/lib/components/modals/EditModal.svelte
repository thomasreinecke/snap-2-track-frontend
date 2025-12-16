<!-- src/lib/components/modals/EditModal.svelte -->
<script lang="ts">
    import { Loader2 } from 'lucide-svelte';
    import { t } from '$lib/i18n.svelte';

    // meal is passed as a binding or just initial value. Since we want to edit, we can use a local state initialized from props.
    let { meal, onClose, onSave, isProcessing }: { meal: any, onClose: () => void, onSave: (updatedMeal: any) => void, isProcessing: boolean } = $props();

    let editState = $state({ ...meal });
</script>

<div class="fixed inset-0 z-[100] flex items-center justify-center p-4 animate-in fade-in duration-200">
    <div class="absolute inset-0 bg-black/60 backdrop-blur-sm" onclick={onClose} role="button" tabindex="0" onkeydown={e => e.key === 'Escape' && onClose()}></div>
    <div class="relative bg-white dark:bg-[#1e1e1e] rounded-2xl shadow-2xl max-w-sm w-full overflow-hidden border border-gray-200 dark:border-gray-700 flex flex-col scale-100 animate-in zoom-in-95 duration-200">
        <div class="p-6">
            <h3 class="text-lg font-bold text-gray-900 dark:text-white mb-4">{t('editNutrition')}</h3>
            <div class="space-y-3">
                <div>
                    <label class="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">{t('calories')}</label>
                    <input type="number" bind:value={editState.calories} class="w-full bg-gray-50 dark:bg-[#252525] border border-gray-200 dark:border-gray-600 rounded-lg p-2 text-sm font-mono text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none" />
                </div>
                <div class="grid grid-cols-2 gap-3">
                    <div>
                        <label class="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">{t('protein')}</label>
                        <input type="number" bind:value={editState.protein} class="w-full bg-gray-50 dark:bg-[#252525] border border-gray-200 dark:border-gray-600 rounded-lg p-2 text-sm font-mono text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none" />
                    </div>
                    <div>
                        <label class="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">{t('carbs')}</label>
                        <input type="number" bind:value={editState.carbs} class="w-full bg-gray-50 dark:bg-[#252525] border border-gray-200 dark:border-gray-600 rounded-lg p-2 text-sm font-mono text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none" />
                    </div>
                    <div>
                        <label class="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">{t('fat')}</label>
                        <input type="number" bind:value={editState.fat} class="w-full bg-gray-50 dark:bg-[#252525] border border-gray-200 dark:border-gray-600 rounded-lg p-2 text-sm font-mono text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none" />
                    </div>
                    <div>
                        <label class="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">{t('fiber')}</label>
                        <input type="number" bind:value={editState.fiber} class="w-full bg-gray-50 dark:bg-[#252525] border border-gray-200 dark:border-gray-600 rounded-lg p-2 text-sm font-mono text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none" />
                    </div>
                </div>
            </div>
        </div>
        <div class="flex border-t border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-[#252525]">
            <button onclick={onClose} class="flex-1 px-4 py-4 text-sm font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-[#2f2f2f] transition-colors" disabled={isProcessing}>{t('cancel')}</button>
            <div class="w-[1px] bg-gray-100 dark:bg-gray-700"></div>
            <button onclick={() => onSave(editState)} class="flex-1 px-4 py-4 text-sm font-bold text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors flex justify-center items-center gap-2" disabled={isProcessing}>
                {#if isProcessing} <Loader2 size={16} class="animate-spin" /> {/if} {t('save')}
            </button>
        </div>
    </div>
</div>