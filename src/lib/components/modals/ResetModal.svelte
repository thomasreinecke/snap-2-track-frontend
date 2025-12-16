<!-- src/lib/components/modals/ResetModal.svelte -->
<script lang="ts">
    import { AlertTriangle, Loader2 } from 'lucide-svelte';
    import { t } from '$lib/i18n.svelte';

    let { onClose, onConfirm, isProcessing }: { onClose: () => void, onConfirm: () => void, isProcessing: boolean } = $props();
</script>

<div class="fixed inset-0 z-[100] flex items-center justify-center p-4 animate-in fade-in duration-200">
    <div class="absolute inset-0 bg-black/60 backdrop-blur-sm" onclick={onClose} role="button" tabindex="0" onkeydown={e => e.key === 'Escape' && onClose()}></div>
    <div class="relative bg-white dark:bg-[#1e1e1e] rounded-2xl shadow-2xl max-w-sm w-full overflow-hidden border border-gray-200 dark:border-gray-700 flex flex-col scale-100 animate-in zoom-in-95 duration-200">
        <div class="p-6 flex flex-col items-center text-center gap-4">
            <div class="w-12 h-12 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center text-red-600 dark:text-red-500"><AlertTriangle size={24} /></div>
            <div>
                <h3 class="text-lg font-bold text-gray-900 dark:text-white">{t('resetUser')}</h3>
                <!-- Updated to use translation key -->
                <p class="text-sm text-gray-500 dark:text-gray-400 mt-2">{t('resetConfirm')}</p>
            </div>
        </div>
        <div class="flex border-t border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-[#252525]">
            <button onclick={onClose} class="flex-1 px-4 py-4 text-sm font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-[#2f2f2f] transition-colors" disabled={isProcessing}>{t('cancel')}</button>
            <div class="w-[1px] bg-gray-100 dark:bg-gray-700"></div>
            <button onclick={onConfirm} class="flex-1 px-4 py-4 text-sm font-bold text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors flex justify-center items-center gap-2" disabled={isProcessing}>
                {#if isProcessing} <Loader2 size={16} class="animate-spin" /> {/if} {t('delete')}
            </button>
        </div>
    </div>
</div>