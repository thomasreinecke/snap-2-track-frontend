<!-- src/routes/+page.svelte -->
<script lang="ts">
    import { appState, addMessage, setTransactionId, setUploading, fetchHistory, fetchChat, resetState, initAuth } from '$lib/state.svelte';
    import { t, i18nState } from '$lib/i18n.svelte';
    import type { PageData } from './$types';
    import { onMount } from 'svelte';
    import { Loader2 } from 'lucide-svelte';
    
    // Components
    import DeleteModal from '$lib/components/modals/DeleteModal.svelte';
    import EditModal from '$lib/components/modals/EditModal.svelte';
    import ResetModal from '$lib/components/modals/ResetModal.svelte';
    import LandingView from '$lib/components/landing/LandingView.svelte';
    import HistoryPanel from '$lib/components/dashboard/HistoryPanel.svelte';
    import ChatPanel from '$lib/components/dashboard/ChatPanel.svelte';
    import ProfilePanel from '$lib/components/dashboard/ProfilePanel.svelte';

    let { data }: { data: PageData } = $props();
    
    // Modal States
    let mealToDelete = $state<string | null>(null);
    let mealToEdit = $state<any | null>(null); 
    let showResetModal = $state(false);
    let isProcessing = $state(false);
    
    const API_BASE = data.backendEndpoint;

    onMount(async () => {
        let attempts = 0;
        while (!appState.userId && attempts < 10) {
            await new Promise(r => setTimeout(r, 50));
            attempts++;
        }

        const uid = appState.userId;
        if (!uid) return;
        
        await Promise.all([
            fetchHistory(uid, API_BASE),
            fetchChat(uid, API_BASE)
        ]);

        if (appState.history.length > 0 || appState.messages.length > 0) {
            appState.viewState = 'dashboard';
        } else {
            appState.viewState = 'landing';
        }
        
        if (appState.viewState === 'dashboard') {
            appState.mobileTab = 'chat';
        }
    });

    async function handleSendMessage(text: string, fileList: FileList | null) {
        if (appState.isUploading || !appState.userId) return;

        appState.viewState = 'dashboard';
        appState.mobileTab = 'chat';
        
        const userMsgId = crypto.randomUUID();
        const chatImageUrl = (fileList && fileList.length > 0) ? URL.createObjectURL(fileList[0]) : undefined;

        addMessage({
            id: userMsgId,
            sender: 'user',
            text: text,
            imageUrl: chatImageUrl,
            timestamp: new Date(),
            mealLabel: appState.currentTransactionId ?? undefined
        });

        setUploading(true);
        
        const payload = new FormData();
        payload.append('user_id', appState.userId);
        // Pass current language to backend
        payload.append('language', i18nState.language);
        if (text) payload.append('text', text);
        if (fileList && fileList.length > 0) payload.append('image', fileList[0]);

        try {
            const response = await fetch(`${API_BASE}/api/chat`, { method: 'POST', body: payload });
            const result = await response.json();

            if (result.transaction_id) setTransactionId(result.transaction_id);
            
            addMessage({
                id: crypto.randomUUID(),
                sender: 'bot',
                text: result.reply,
                timestamp: new Date(),
                mealLabel: result.transaction_id
            });

            await Promise.all([
                fetchChat(appState.userId, API_BASE),
                fetchHistory(appState.userId, API_BASE)
            ]);

        } catch (error) {
            console.error(error);
            addMessage({ id: crypto.randomUUID(), sender: 'bot', text: 'Connection error.', timestamp: new Date() });
        } finally {
            setUploading(false);
        }
    }

    async function handleExample(imageName: string) {
        try {
            setUploading(true);
            const response = await fetch(`/${imageName}`);
            const blob = await response.blob();
            const file = new File([blob], imageName, { type: blob.type });
            const dt = new DataTransfer();
            dt.items.add(file);
            setUploading(false);
            handleSendMessage("", dt.files);
        } catch(e) {
            console.error(e);
            setUploading(false);
        }
    }

    // Triggered by Mobile Profile Panel
    function requestReset() {
        showResetModal = true;
    }

    async function confirmReset() {
        const userId = appState.userId;
        if (!userId) {
            showResetModal = false;
            return;
        }
        
        isProcessing = true;
        try {
            await fetch(`${API_BASE}/api/user/${userId}`, { method: 'DELETE' });
            resetState();
            localStorage.removeItem('snap_user_id');
            initAuth();
            showResetModal = false;
        } catch (e) { 
            console.error(e); 
        } finally {
            isProcessing = false;
        }
    }

    async function confirmDelete() {
        if (!mealToDelete || !appState.userId) return;
        isProcessing = true;
        try {
            const res = await fetch(`${API_BASE}/api/meal/${mealToDelete}`, { method: 'DELETE' });
            if (!res.ok) throw new Error("Delete failed");
            await Promise.all([
                fetchHistory(appState.userId, API_BASE),
                fetchChat(appState.userId, API_BASE)
            ]);
            mealToDelete = null;
        } catch (e) { console.error(e); } 
        finally { isProcessing = false; }
    }

    function requestEdit(meal: any) {
        mealToEdit = {
            id: meal.id,
            name: meal.name,
            calories: meal.calories,
            protein: meal.macros?.protein || 0,
            carbs: meal.macros?.carbs || 0,
            fat: meal.macros?.fat || 0,
            fiber: meal.macros?.fiber || 0
        };
    }

    async function confirmEdit(updatedMeal: any) {
        if (!appState.userId) return;
        isProcessing = true;
        const payload = {
            calories_kcal: parseInt(updatedMeal.calories),
            protein_g: parseInt(updatedMeal.protein),
            carbs_g: parseInt(updatedMeal.carbs),
            fat_g: parseInt(updatedMeal.fat),
            fiber_g: parseInt(updatedMeal.fiber)
        };
        try {
            const res = await fetch(`${API_BASE}/api/meal/${updatedMeal.id}`, { 
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            if (!res.ok) throw new Error("Update failed");
            await fetchHistory(appState.userId, API_BASE);
            mealToEdit = null;
        } catch (e) { console.error(e); } 
        finally { isProcessing = false; }
    }
</script>

<!-- MODALS -->
{#if mealToDelete}
    <DeleteModal 
        onClose={() => mealToDelete = null} 
        onConfirm={confirmDelete} 
        isProcessing={isProcessing} 
    />
{/if}

{#if mealToEdit}
    <EditModal 
        meal={mealToEdit} 
        onClose={() => mealToEdit = null} 
        onSave={confirmEdit} 
        isProcessing={isProcessing} 
    />
{/if}

{#if showResetModal}
    <ResetModal 
        onClose={() => showResetModal = false} 
        onConfirm={confirmReset} 
        isProcessing={isProcessing} 
    />
{/if}

<!-- MAIN VIEW LOGIC -->
{#if appState.viewState === 'initializing'}
    <div class="w-full h-full flex flex-col items-center justify-center bg-white dark:bg-[#212121]">
        <Loader2 class="w-10 h-10 text-gray-300 dark:text-gray-600 animate-spin" />
    </div>

{:else if appState.viewState === 'landing'}
    <LandingView onSend={handleSendMessage} />

{:else}
    <!-- DASHBOARD LAYOUT -->
    <div class="w-full h-full bg-white dark:bg-[#212121] overflow-hidden">
        <div class="flex w-full h-full max-w-[1920px] mx-auto md:p-6 gap-6 relative">
            
            <HistoryPanel 
                history={appState.history} 
                mobileActive={appState.mobileTab === 'history'}
                onEdit={requestEdit}
                onDelete={(id) => mealToDelete = id}
            />

            <ChatPanel 
                messages={appState.messages}
                isUploading={appState.isUploading}
                mobileActive={appState.mobileTab === 'chat'}
                onSend={handleSendMessage}
                backendEndpoint={API_BASE}
            />

            <ProfilePanel 
                userId={appState.userId || 'anon'}
                mobileActive={appState.mobileTab === 'profile'}
                onReset={requestReset}
            />

        </div>
    </div>
{/if}