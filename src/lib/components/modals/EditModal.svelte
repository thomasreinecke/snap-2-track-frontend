<!-- src/lib/components/modals/EditModal.svelte -->
<script lang="ts">
    import { Loader2, ThumbsUp, ThumbsDown } from 'lucide-svelte';
    import { t } from '$lib/i18n.svelte';

    let { meal, onClose, onSave, isProcessing }: { meal: any, onClose: () => void, onSave: (updatedMeal: any) => void, isProcessing: boolean } = $props();

    // Init state with existing rating/feedback if available
    let editState = $state({ 
        ...meal,
        user_rating: meal.user_rating || null, // 'up' | 'down' | null
        user_feedback_text: meal.user_feedback_text || ''
    });

    function toggleRating(rating: 'up' | 'down') {
        if (editState.user_rating === rating) {
            editState.user_rating = null; // toggle off
        } else {
            editState.user_rating = rating;
        }
    }
</script>

<div class="fixed inset-0 z-[100] flex items-center justify-center p-4 animate-in fade-in duration-200">
    <div class="absolute inset-0 bg-black/60 backdrop-blur-sm" onclick={onClose} role="button" tabindex="0" onkeydown={e => e.key === 'Escape' && onClose()}></div>
    <div class="relative bg-white dark:bg-[#1e1e1e] rounded-2xl shadow-2xl max-w-sm w-full overflow-hidden border border-gray-200 dark:border-gray-700 flex flex-col scale-100 animate-in zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto">
        <div class="p-6">
            <h3 class="text-lg font-bold text-gray-900 dark:text-white mb-4">{t('editNutrition')}</h3>
            
            <!-- Nutrition Inputs -->
            <div class="space-y-3 mb-6">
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

            <!-- Feedback Section -->
            <div class="pt-4 border-t border-gray-100 dark:border-gray-800 space-y-4">
                <p class="text-sm font-bold text-gray-900 dark:text-white">{t('accuracyFeedback')}</p>
                
                <div class="flex gap-3">
                    <button 
                        onclick={() => toggleRating('up')}
                        class={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg border transition-all ${editState.user_rating === 'up' ? 'bg-green-100 border-green-500 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 'bg-white dark:bg-[#252525] border-gray-200 dark:border-gray-600 text-gray-500 hover:bg-gray-50 dark:hover:bg-[#303030]'}`}
                    >
                        <ThumbsUp size={16} /> {t('accurate')}
                    </button>
                    <button 
                        onclick={() => toggleRating('down')}
                        class={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg border transition-all ${editState.user_rating === 'down' ? 'bg-red-100 border-red-500 text-red-700 dark:bg-red-900/30 dark:text-red-400' : 'bg-white dark:bg-[#252525] border-gray-200 dark:border-gray-600 text-gray-500 hover:bg-gray-50 dark:hover:bg-[#303030]'}`}
                    >
                        <ThumbsDown size={16} /> {t('inaccurate')}
                    </button>
                </div>

                <div>
                    <textarea 
                        bind:value={editState.user_feedback_text}
                        placeholder={t('feedbackPlaceholder')}
                        class="w-full h-20 bg-gray-50 dark:bg-[#252525] border border-gray-200 dark:border-gray-600 rounded-lg p-3 text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none resize-none placeholder-gray-400"
                    ></textarea>
                </div>
            </div>
        </div>
        
        <div class="flex border-t border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-[#252525] mt-auto">
            <button onclick={onClose} class="flex-1 px-4 py-4 text-sm font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-[#2f2f2f] transition-colors" disabled={isProcessing}>{t('cancel')}</button>
            <div class="w-[1px] bg-gray-100 dark:bg-gray-700"></div>
            <button onclick={() => onSave(editState)} class="flex-1 px-4 py-4 text-sm font-bold text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors flex justify-center items-center gap-2" disabled={isProcessing}>
                {#if isProcessing} <Loader2 size={16} class="animate-spin" /> {/if} {t('save')}
            </button>
        </div>
    </div>
</div>