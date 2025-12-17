<!-- src/lib/components/landing/LandingView.svelte -->
<script lang="ts">
    import { Utensils, Upload, Loader2, ArrowUp } from 'lucide-svelte';
    import { t } from '$lib/i18n.svelte';

    let { onSend }: { onSend: (text: string, files: FileList | null) => void } = $props();

    let inputFiles: FileList | null = $state(null);
    let inputText = $state('');
    let previewUrl = $state<string | null>(null);
    let fileInput: HTMLInputElement;

    $effect(() => {
        if (inputFiles && inputFiles.length > 0) {
            previewUrl = URL.createObjectURL(inputFiles[0]);
        } else {
            previewUrl = null;
        }
    });

    function clearImage() {
        inputFiles = null;
        previewUrl = null;
        if (fileInput) fileInput.value = '';
    }

    function handleSubmit() {
        if (!inputText && !inputFiles) return;
        onSend(inputText, inputFiles);
        // Reset local state (though view will likely unmount)
        inputText = '';
        clearImage();
    }

    function handleKeyDown(e: KeyboardEvent) {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSubmit();
        }
    }

    async function usePictureExample(imageName: string) {
        try {
            const response = await fetch(`/${imageName}`);
            const blob = await response.blob();
            const file = new File([blob], imageName, { type: blob.type });
            
            const dt = new DataTransfer();
            dt.items.add(file);
            // Trigger send immediately for examples
            onSend("", dt.files);
        } catch (e) {
            console.error("Failed to load example", e);
        }
    }
</script>

<div class="w-full h-full bg-white dark:bg-[#212121] overflow-y-auto">
    <!-- FIX: Increased bottom padding (pb-24) to ensure content clears mobile nav bars -->
    <div class="min-h-full w-full flex flex-col items-center justify-start md:justify-center p-4 pt-8 pb-24 md:p-6 md:pb-40">
        
        <div class="max-w-2xl w-full text-center space-y-6 md:space-y-10 animate-in fade-in zoom-in duration-300">
            
            <!-- Branding -->
            <div class="flex flex-col items-center gap-3 md:gap-4">
                <h1 class="text-2xl md:text-4xl font-bold tracking-tight text-gray-900 dark:text-white px-4">{t('slogan')}</h1>
            </div>

            <!-- Input Box -->
            <div class="relative w-full max-w-xl mx-auto">
                <div class="bg-gray-50 dark:bg-[#2f2f2f] rounded-3xl shadow-sm border border-gray-200 dark:border-gray-700 p-2 flex flex-col gap-2 focus-within:ring-2 focus-within:ring-blue-500/20">
                    {#if previewUrl}
                        <div class="relative w-full h-32 bg-gray-100 dark:bg-black/20 rounded-xl overflow-hidden mb-2">
                            <img src={previewUrl} alt="Preview" class="w-full h-full object-contain" />
                            <button onclick={clearImage} class="absolute top-2 right-2 bg-black/50 text-white p-1 rounded-full hover:bg-red-500 transition"><Loader2 class="w-4 h-4" /></button>
                        </div>
                    {/if}
                    <div class="flex items-center pl-2 pr-2">
                        <label class="cursor-pointer text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700">
                            <!-- Bound to fileInput variable -->
                            <input bind:this={fileInput} type="file" accept="image/*" class="hidden" bind:files={inputFiles} />
                            <Upload size={20} />
                        </label>
                        <input type="text" bind:value={inputText} onkeydown={handleKeyDown} placeholder={t('placeholder')} class="flex-1 bg-transparent border-none outline-none text-base text-gray-900 dark:text-white placeholder-gray-500 h-10 mx-2"/>
                        <button onclick={handleSubmit} disabled={!inputText && !previewUrl} class="bg-gray-900 dark:bg-white text-white dark:text-black p-2 rounded-full hover:opacity-90 disabled:opacity-30"><ArrowUp size={20} /></button>
                    </div>
                </div>
            </div>

            <!-- Example Cards -->
            <div class="flex flex-col items-center w-full">
                <p class="text-sm text-gray-500 mb-4 font-medium uppercase tracking-wide">{t('tryExample')}</p>
                <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 w-full">
                    <!-- Card 1 -->
                    <button onclick={() => usePictureExample('breakfast.jpg')} class="group relative flex flex-col items-center bg-gray-50 dark:bg-[#2f2f2f] rounded-2xl p-2 hover:ring-2 hover:ring-blue-500/50 overflow-hidden text-left">
                        <div class="w-full h-32 rounded-xl overflow-hidden mb-3">
                            <img src="/breakfast.jpg" alt="Breakfast" class="w-full h-full object-cover" />
                        </div>
                        <span class="text-sm font-medium text-gray-700 dark:text-gray-200 px-2 pb-1">{t('examples', 'breakfast')}</span>
                    </button>
                    <!-- Card 2 -->
                    <button onclick={() => usePictureExample('burger.jpg')} class="group relative flex flex-col items-center bg-gray-50 dark:bg-[#2f2f2f] rounded-2xl p-2 hover:ring-2 hover:ring-blue-500/50 overflow-hidden text-left">
                        <div class="w-full h-32 rounded-xl overflow-hidden mb-3">
                            <img src="/burger.jpg" alt="Burger" class="w-full h-full object-cover" />
                        </div>
                        <span class="text-sm font-medium text-gray-700 dark:text-gray-200 px-2 pb-1">{t('examples', 'burger')}</span>
                    </button>
                    <!-- Card 3 -->
                    <button onclick={() => usePictureExample('pasta.jpg')} class="group relative flex flex-col items-center bg-gray-50 dark:bg-[#2f2f2f] rounded-2xl p-2 hover:ring-2 hover:ring-blue-500/50 overflow-hidden text-left">
                        <div class="w-full h-32 rounded-xl overflow-hidden mb-3">
                            <img src="/pasta.jpg" alt="Pasta" class="w-full h-full object-cover" />
                        </div>
                        <span class="text-sm font-medium text-gray-700 dark:text-gray-200 px-2 pb-1">{t('examples', 'pasta')}</span>
                    </button>
                </div>
            </div>
        </div>
    </div>
</div>