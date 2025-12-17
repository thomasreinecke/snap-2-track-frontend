<!-- src/lib/components/dashboard/ChatPanel.svelte -->
<script lang="ts">
    import { t } from '$lib/i18n.svelte';
    import { Upload, ArrowUp, Loader2, User, Utensils, ThumbsUp, ThumbsDown, Pencil } from 'lucide-svelte';
    import type { Message } from '$lib/state.svelte';

    let { messages, isUploading, onSend, mobileActive, backendEndpoint, onEditRequest, onRate }: {
        messages: Message[],
        isUploading: boolean,
        onSend: (text: string, files: FileList | null) => void,
        mobileActive: boolean,
        backendEndpoint: string,
        onEditRequest?: (mealId: string) => void,
        onRate?: (mealId: string, rating: 'up' | 'down') => void
    } = $props();

    let inputFiles: FileList | null = $state(null);
    let inputText = $state('');
    let chatContainer: HTMLDivElement;
    let previewUrl = $state<string | null>(null);
    let fileInput: HTMLInputElement; 

    $effect(() => {
        if (inputFiles && inputFiles.length > 0) {
            previewUrl = URL.createObjectURL(inputFiles[0]);
        } else {
            previewUrl = null;
        }
    });

    function scrollToBottom() {
        if (chatContainer) {
            chatContainer.scrollTop = chatContainer.scrollHeight;
        }
    }

    $effect(() => {
        if (messages.length && chatContainer) {
            scrollToBottom();
            setTimeout(scrollToBottom, 100);
        }
    });

    function clearImage() {
        inputFiles = null;
        previewUrl = null;
        if (fileInput) fileInput.value = '';
    }

    function resolveImageUrl(url: string | undefined) {
        if (!url) return undefined;
        if (url.startsWith('blob:')) return url;
        let fullUrl = url;
        if (url.startsWith('/')) {
            const base = backendEndpoint.replace(/\/$/, '');
            fullUrl = `${base}${url}`;
        }
        return `${fullUrl}?t=${Date.now()}`;
    }

    function groupMessages(messages: Message[]) {
        const groups: { label?: string; msgs: Message[] }[] = [];
        if (!messages.length) return groups;

        let currentGroup: { label?: string; msgs: Message[] } = { 
            label: messages[0].mealLabel, 
            msgs: [messages[0]] 
        };

        for (let i = 1; i < messages.length; i++) {
            const m = messages[i];
            if (m.mealLabel === currentGroup.label) {
                currentGroup.msgs.push(m);
            } else {
                groups.push(currentGroup);
                currentGroup = { label: m.mealLabel, msgs: [m] };
            }
        }
        groups.push(currentGroup);
        return groups;
    }

    function getGroupMeta(msgs: Message[]) {
        // Find the mealId and rating from the last bot message in the group that has it
        // This ensures we get the most relevant state for the bracket
        const botMsg = msgs.slice().reverse().find(m => m.sender === 'bot' && m.mealId);
        return {
            mealId: botMsg?.mealId,
            userRating: botMsg?.userRating
        };
    }

    function getBadgeColor(id: string) {
        const lower = id ? id.toLowerCase() : '';
        if (lower.includes('breakfast')) return 'bg-orange-100 text-orange-800 dark:bg-orange-900/40 dark:text-orange-200';
        if (lower.includes('lunch')) return 'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-200';
        if (lower.includes('dinner') || lower.includes('diner')) return 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/40 dark:text-indigo-200';
        if (lower.includes('snack')) return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200';
        return 'bg-pink-100 text-pink-800 dark:bg-pink-900/40 dark:text-pink-200';
    }

    function handleSubmit() {
        if (!inputText && !inputFiles && !isUploading) return;
        onSend(inputText, inputFiles);
        inputText = '';
        clearImage();
    }

    function handleKeyDown(e: KeyboardEvent) {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSubmit();
        }
    }
</script>

<section class={`${mobileActive ? 'flex' : 'hidden'} md:flex flex-1 flex-col relative bg-white dark:bg-[#212121] h-full`}>
    <!-- Messages Area -->
    <div bind:this={chatContainer} class="flex-1 overflow-y-auto w-full flex flex-col items-center p-4 md:p-6 pb-6">
        <div class="w-full space-y-8">
            {#each groupMessages(messages) as group}
                {@const meta = getGroupMeta(group.msgs)}
                <div class="flex w-full gap-4 relative flex-col md:flex-row">
                    
                    <!-- Desktop Bracket -->
                    <div class="hidden md:flex w-32 flex-shrink-0 flex-col items-end pt-2">
                        {#if group.label}
                            <div class="bg-gray-300 dark:bg-gray-600 w-[2px] flex-1 relative rounded-full mr-2"> 
                                <div class="absolute top-0 right-3 mr-1 whitespace-nowrap">
                                    <span class={`text-[10px] font-bold px-2 py-1 rounded shadow-sm uppercase tracking-wider ${getBadgeColor(group.label)}`}>
                                        {group.label}
                                    </span>
                                </div>
                                <div class="absolute top-0 left-0 w-3 h-[2px] bg-gray-300 dark:bg-gray-600 rounded-r-full"></div>
                                <div class="absolute bottom-0 left-0 w-3 h-[2px] bg-gray-300 dark:bg-gray-600 rounded-r-full"></div>
                            </div>
                        {/if}
                    </div>

                    <!-- Mobile Header -->
                    {#if group.label}
                        <div class="md:hidden flex items-center gap-2 px-2 mt-4">
                            <span class={`text-[10px] font-bold px-2 py-1 rounded shadow-sm uppercase tracking-wider ${getBadgeColor(group.label)}`}>
                                {group.label}
                            </span>
                            <div class="h-[1px] flex-1 bg-gray-200 dark:bg-gray-700"></div>
                        </div>
                    {/if}

                    <div class="flex-1 flex flex-col min-w-0">
                        <!-- Messages in this group -->
                         <div class="flex flex-col gap-6 py-1">
                            {#each group.msgs as msg (msg.id)}
                                <div class="flex w-full flex-col gap-2 animate-in fade-in slide-in-from-right-4 duration-300 px-2 md:px-0">
                                    <div class="flex items-center gap-3">
                                        <div class={`w-8 h-8 rounded-lg flex items-center justify-center shadow-sm flex-shrink-0 ${msg.sender === 'user' ? 'bg-gray-100 dark:bg-gray-700' : 'bg-green-600'}`}>
                                            {#if msg.sender === 'user'} <User size={16} class="text-gray-600 dark:text-gray-300"/> {:else} <Utensils size={16} class="text-white"/> {/if}
                                        </div>
                                        <span class="font-bold text-sm text-gray-900 dark:text-gray-100">{msg.sender === 'user' ? 'You' : 'Snap-2-Track'}</span>
                                    </div>
                                    <div class="pl-11 text-[15px] text-gray-800 dark:text-gray-300 leading-relaxed whitespace-pre-wrap">{#if msg.imageUrl}<img src={resolveImageUrl(msg.imageUrl)} alt="Uploaded" onload={scrollToBottom} class="max-w-full md:max-w-md rounded-xl mb-4 border border-gray-200 dark:border-gray-700 shadow-md block bg-gray-100 dark:bg-gray-800 min-h-[200px]" />{/if}{msg.text?.trim()}</div>
                                </div>
                            {/each}
                        </div>

                        <!-- Rating Footer (Once per bracket, at bottom) -->
                        {#if meta.mealId}
                            <div class="pl-11 mt-2 flex items-center gap-2 animate-in fade-in duration-300">
                                <button 
                                    onclick={() => onRate && onRate(meta.mealId!, 'up')}
                                    class={`p-1.5 rounded-full transition-colors flex items-center justify-center ${meta.userRating === 'up' ? 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400 ring-1 ring-green-200 dark:ring-green-800' : 'text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'}`}
                                    title="Accurate"
                                >
                                    <ThumbsUp size={16} />
                                </button>
                                
                                <button 
                                    onclick={() => onRate && onRate(meta.mealId!, 'down')}
                                    class={`p-1.5 rounded-full transition-colors flex items-center justify-center ${meta.userRating === 'down' ? 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400 ring-1 ring-red-200 dark:ring-red-800' : 'text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'}`}
                                    title="Inaccurate"
                                >
                                    <ThumbsDown size={16} />
                                </button>

                                {#if meta.userRating}
                                    <button 
                                        onclick={() => onEditRequest && onEditRequest(meta.mealId!)}
                                        class="ml-2 flex items-center gap-1.5 text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline animate-in fade-in slide-in-from-left-2 duration-200"
                                    >
                                        <Pencil size={12} />
                                        {t('fixAndRate')}
                                    </button>
                                {/if}
                            </div>
                        {/if}
                    </div>
                </div>
            {/each}

            {#if isUploading}
                <div class="pl-4 md:pl-[9.5rem] flex items-center gap-3 pt-2">
                    <div class="relative flex h-3 w-3">
                        <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-gray-400 opacity-75"></span>
                        <span class="relative inline-flex rounded-full h-3 w-3 bg-gray-400"></span>
                    </div>
                    <span class="text-sm text-gray-400 dark:text-gray-500 font-medium">{t('uploading')}</span>
                </div>
            {/if}

            <div class="h-36 w-full shrink-0"></div>
        </div>
    </div>

    <!-- Input Area -->
    <div class="absolute bottom-0 left-0 w-full bg-gradient-to-t from-white via-white to-transparent dark:from-[#212121] dark:via-[#212121] pt-10 pb-8 px-4 z-20 flex justify-center">
        <div class="w-full flex gap-4 md:gap-6">
            <div class="hidden md:block w-32 flex-shrink-0"></div>
            <div class="flex-1 min-w-0">
                <div class="bg-gray-50 dark:bg-[#2f2f2f] rounded-[26px] shadow-sm border border-gray-200 dark:border-gray-700 p-2 flex flex-col gap-2 focus-within:ring-2 focus-within:ring-blue-500/20">
                    {#if previewUrl}
                        <div class="relative w-16 h-16 bg-gray-100 dark:bg-black/20 rounded-xl overflow-hidden ml-2 mt-2">
                            <img src={previewUrl} alt="Preview" class="w-full h-full object-cover" />
                            <button onclick={clearImage} class="absolute top-0 right-0 bg-black/50 text-white p-0.5 rounded-bl hover:bg-red-500"><Loader2 class="w-3 h-3" /></button>
                        </div>
                    {/if}
                    <div class="flex items-center pl-2 pr-2">
                        <label class="cursor-pointer text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700">
                            <input bind:this={fileInput} type="file" accept="image/*" class="hidden" bind:files={inputFiles} />
                            <Upload size={20} />
                        </label>
                        <input type="text" bind:value={inputText} onkeydown={handleKeyDown} placeholder={t('placeholder')} class="flex-1 bg-transparent border-none outline-none text-base text-gray-900 dark:text-white placeholder-gray-500 h-10 mx-2"/>
                        <button onclick={handleSubmit} disabled={!inputText && !previewUrl} class="bg-gray-900 dark:bg-white text-white dark:text-black p-2 rounded-full hover:opacity-90 disabled:opacity-30"><ArrowUp size={20} /></button>
                    </div>
                </div>
                <div class="text-center mt-2 text-xs text-gray-400 dark:text-gray-500 select-none">{t('subtitle')}</div>
            </div>
        </div>
    </div>
</section>