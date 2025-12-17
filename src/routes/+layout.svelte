<!-- src/routes/+layout.svelte -->
<script lang="ts">
	import '../app.css';
    import { Sun, Moon, Utensils, History, MessageSquare, User, Trash2 } from 'lucide-svelte';
    import { onMount } from 'svelte';
    import { i18nState, setLanguage } from '$lib/i18n.svelte';
    import { appState, resetState, initAuth } from '$lib/state.svelte';
    import type { LayoutData } from './$types';
    import ResetModal from '$lib/components/modals/ResetModal.svelte';

    let { data, children }: { data: LayoutData, children: any } = $props();

    let isDarkMode = $state(false);
    let isUserMenuOpen = $state(false);
    let isResetting = $state(false);
    let showResetModal = $state(false);

    onMount(() => {
        // 1. Auth Init (LocalStorage)
        initAuth();

        // 2. Theme
        if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
            isDarkMode = true;
            document.documentElement.classList.add('dark');
        }
        
        // 3. Language Detection (Browser Default)
        const browserLang = navigator.language.split('-')[0];
        if (browserLang === 'de') setLanguage('de');
        else setLanguage('en');
    });

    function toggleDarkMode() {
        isDarkMode = !isDarkMode;
        if (isDarkMode) document.documentElement.classList.add('dark');
        else document.documentElement.classList.remove('dark');
    }

    function toggleLanguage() {
        setLanguage(i18nState.language === 'en' ? 'de' : 'en');
    }

    function handleProfileClick() {
        if (window.innerWidth < 768) {
            // FIX: If on Landing page (Mobile), force switch to Dashboard 
            // so the Profile Panel (which is part of dashboard layout) becomes visible.
            if (appState.viewState === 'landing') {
                appState.viewState = 'dashboard';
            }
            appState.mobileTab = 'profile';
        } else {
            isUserMenuOpen = !isUserMenuOpen;
        }
    }

    // Triggered by "Reset Data" button
    function requestReset() {
        isUserMenuOpen = false;
        showResetModal = true;
    }

    async function confirmReset() {
        const userId = appState.userId;
        const API_BASE = data.backendEndpoint; 
        
        if (!userId) {
            showResetModal = false;
            return;
        }

        isResetting = true;
        try {
            await fetch(`${API_BASE}/api/user/${userId}`, { method: 'DELETE' });
            
            resetState();
            localStorage.removeItem('snap_user_id');
            
            // Re-init immediately
            initAuth();
            
            showResetModal = false;
        } catch (e) {
            console.error("Reset failed", e);
        } finally {
            isResetting = false;
        }
    }
</script>

{#if showResetModal}
    <ResetModal 
        onClose={() => showResetModal = false} 
        onConfirm={confirmReset} 
        isProcessing={isResetting} 
    />
{/if}

<!-- FIX: h-screen -> h-[100dvh] ensures it fits within the actual mobile viewport (excluding nav bars) -->
<div class="h-[100dvh] w-full flex flex-col overflow-hidden bg-white dark:bg-[#212121] text-gray-900 dark:text-gray-100">
    <!-- HEADER -->
    <header class="h-16 shrink-0 border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-[#212121] z-50">
        <div class="h-full max-w-[1440px] mx-auto px-4 md:px-8 flex items-center justify-between">
            
            <!-- LEFT: Logo -->
            <div class="flex items-center space-x-3 text-gray-900 dark:text-white cursor-pointer" onclick={() => { appState.mobileTab = 'chat'; appState.viewState = 'landing'; }}>
                <div class="bg-green-600 text-white p-1.5 rounded-lg shadow-sm">
                    <Utensils size={20} strokeWidth={2.5} />
                </div>
                <span class="font-bold text-xl tracking-tight hidden md:block">Snap-2-Track</span>
            </div>

            <!-- RIGHT: Controls -->
            <div class="flex items-center gap-2">
                
                <!-- Mobile Navigation Icons -->
                {#if appState.viewState === 'dashboard'}
                    <button 
                        onclick={() => appState.mobileTab = 'history'}
                        class={`md:hidden p-2 rounded-full ${appState.mobileTab === 'history' ? 'bg-gray-100 dark:bg-gray-800 text-blue-600 dark:text-blue-400' : 'text-gray-500'}`}
                    >
                        <History size={20} />
                    </button>
                    <button 
                        onclick={() => appState.mobileTab = 'chat'}
                        class={`md:hidden p-2 rounded-full ${appState.mobileTab === 'chat' ? 'bg-gray-100 dark:bg-gray-800 text-blue-600 dark:text-blue-400' : 'text-gray-500'}`}
                    >
                        <MessageSquare size={20} />
                    </button>
                    <div class="md:hidden h-5 w-[1px] bg-gray-200 dark:bg-gray-700 mx-1"></div>
                {/if}

                <!-- Language -->
                <button 
                    onclick={toggleLanguage}
                    class="px-2.5 py-1 text-xs font-bold rounded-md bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 uppercase tracking-wider"
                >
                    {i18nState.language}
                </button>

                <!-- Theme -->
                <button onclick={toggleDarkMode} class="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-400">
                    {#if isDarkMode} <Sun size={20} /> {:else} <Moon size={20} /> {/if}
                </button>

                <!-- Profile -->
                <div class="relative ml-1">
                    <button 
                        onclick={handleProfileClick}
                        class={`p-1 rounded-full focus:outline-none ${appState.mobileTab === 'profile' ? 'ring-2 ring-blue-500 dark:ring-blue-400' : 'hover:bg-gray-100 dark:hover:bg-gray-800'}`}
                    >
                        <div class="w-9 h-9 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center text-gray-600 dark:text-gray-300">
                            <User size={20} />
                        </div>
                    </button>

                    <!-- Desktop Dropdown -->
                    {#if isUserMenuOpen}
                        <div class="hidden md:block absolute right-0 top-12 w-80 bg-white dark:bg-[#2f2f2f] rounded-xl shadow-xl border border-gray-200 dark:border-gray-700 overflow-hidden z-[60]">
                            <div class="p-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-[#262626]">
                                <p class="text-xs text-gray-500 dark:text-gray-400 font-bold uppercase tracking-wider">User Settings</p>
                                <p class="text-xs text-gray-900 dark:text-white font-mono mt-1.5 break-all select-all">{appState.userId || 'Loading...'}</p>
                            </div>
                            <button 
                                onclick={requestReset}
                                class="w-full text-left px-4 py-3 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 flex items-center gap-2"
                            >
                                <Trash2 size={16} />
                                Reset Data
                            </button>
                        </div>
                        <div class="hidden md:block fixed inset-0 z-40" onclick={() => isUserMenuOpen = false}></div>
                    {/if}
                </div>
            </div>
        </div>
    </header>

    <!-- CONTENT -->
    <main class="flex-1 flex overflow-hidden relative w-full max-w-[1440px] mx-auto px-4 md:px-8">
        {@render children()}
    </main>
</div>