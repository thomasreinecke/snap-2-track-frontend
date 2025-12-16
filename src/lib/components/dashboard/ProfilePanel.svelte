<!-- src/lib/components/dashboard/ProfilePanel.svelte -->
<script lang="ts">
    import { t } from '$lib/i18n.svelte';
    import { User, Trash2 } from 'lucide-svelte';

    let { userId, onReset, mobileActive }: { userId: string, onReset: () => void, mobileActive: boolean } = $props();
</script>

<section class={`${mobileActive ? 'flex' : 'hidden'} md:hidden w-full h-full bg-white dark:bg-[#212121] flex-col p-6 space-y-6`}>
    <div class="text-center space-y-2">
        <div class="w-20 h-20 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto text-gray-500">
            <User size={40} />
        </div>
        <h2 class="text-xl font-bold text-gray-900 dark:text-white">{t('profile')}</h2>
        <p class="text-xs font-mono text-gray-500 break-all">{userId}</p>
    </div>
    <div class="space-y-3">
        <button onclick={onReset} class="w-full p-4 rounded-xl bg-red-50 dark:bg-red-900/20 text-red-600 font-medium flex items-center justify-center gap-2">
            <Trash2 size={18} /> {t('resetUser')}
        </button>
    </div>
</section>