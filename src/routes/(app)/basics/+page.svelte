<script lang="ts">
	import {
		addBasicItem,
		deleteBasicItem,
		deleteHistoryEntry,
		getStoreCatalog
	} from '#lib/basic-items.remote.js';
	import { addItem, getItems } from '#lib/items.remote.js';
	import { getStores } from '#lib/stores.remote.js';
	import { getActiveStore } from '#lib/active-store.svelte.js';
	import { normalizeItemName } from '#lib/item-name.js';
	import { openItems } from '#lib/store-items.js';
	import { toastError } from '#lib/toast.js';
	import { toast } from 'svelte-sonner';
	import { Button } from '#lib/components/ui/button/index.js';
	import { Input } from '#lib/components/ui/input/index.js';
	import SectionHeading from '#lib/components/section-heading.svelte';
	import CatalogRow from '#lib/components/catalog-row.svelte';
	import CheckIcon from '@lucide/svelte/icons/check';
	import HistoryIcon from '@lucide/svelte/icons/history';
	import ListChecksIcon from '@lucide/svelte/icons/list-checks';
	import PlusIcon from '@lucide/svelte/icons/plus';
	import StarIcon from '@lucide/svelte/icons/star';
	import StoreIcon from '@lucide/svelte/icons/store';
	import { SvelteSet } from 'svelte/reactivity';

	const activeStore = getActiveStore();

	let name = $state('');
	let pending = $state(false);

	const stores = $derived(await getStores());
	const store = $derived(stores.find((s) => s.id === activeStore.current) ?? null);
	// A single await: separate `$derived(await …)` declarations would load one after another.
	const [catalog, allItems] = $derived(
		await Promise.all([store ? getStoreCatalog(store.id) : null, getItems()])
	);
	const items = $derived(catalog?.basicItems ?? []);
	const history = $derived(catalog?.history.slice(0, 24) ?? []);
	const openNames = $derived(
		new Set(openItems(allItems, activeStore.current).map((i) => normalizeItemName(i.item)))
	);
	const adding = new SvelteSet<string>();
	const promoting = new SvelteSet<string>();
	const duplicate = $derived(
		name.trim() !== '' && items.some((i) => i.normalizedName === normalizeItemName(name))
	);

	async function submit(event: SubmitEvent) {
		event.preventDefault();
		if (!store || !name.trim() || duplicate || pending) return;
		pending = true;
		try {
			await addBasicItem({ storeId: store.id, name });
			name = '';
		} catch {
			toast.error('Could not add basic item');
		} finally {
			pending = false;
		}
	}

	async function addToList(storeId: string, item: { id: string; name: string }) {
		adding.add(item.id);
		try {
			await addItem({ item: item.name, quantity: '', storeId });
		} catch {
			toast.error('Could not add item to list');
		} finally {
			adding.delete(item.id);
		}
	}

	async function promote(storeId: string, entry: { id: string; name: string }) {
		promoting.add(entry.id);
		try {
			await addBasicItem({ storeId, name: entry.name });
		} catch {
			toast.error('Could not add basic item');
		} finally {
			promoting.delete(entry.id);
		}
	}
</script>

<svelte:head><title>Basics · Tshopper</title></svelte:head>

{#if !store}
	<div class="text-muted-foreground flex flex-col items-center gap-3 py-16">
		<StoreIcon class="text-brand-ink size-10" />
		<p class="text-sm">Basic items belong to a store — pick one.</p>
	</div>
{:else}
	<form onsubmit={submit} class="flex flex-col gap-1">
		<div class="flex gap-2">
			<Input
				bind:value={name}
				placeholder={`Add a basic item to ${store.name}`}
				autocomplete="off"
				aria-label="Basic item name"
				aria-invalid={duplicate || undefined}
				aria-describedby={duplicate ? 'basic-duplicate' : undefined}
				class="brand-surface bg-background dark:bg-background h-10 font-medium"
			/>
			<Button type="submit" class="h-10" disabled={!name.trim() || duplicate || pending}>
				<PlusIcon />
				Add
			</Button>
		</div>
		{#if duplicate}
			<p id="basic-duplicate" class="text-muted-foreground px-1 text-xs">
				Already in {store.name}'s basics.
			</p>
		{/if}
	</form>

	{#if items.length === 0}
		<div class="text-muted-foreground flex flex-col items-center gap-3 py-16">
			<span class="size-10 rounded-full" style={`background-color: ${store.color}`}></span>
			<p class="text-sm">
				No basic items in
				<span class="text-foreground font-semibold">{store.name}</span>
			</p>
			<p class="text-xs">Add the things you buy here regularly.</p>
		</div>
	{:else}
		<SectionHeading icon={ListChecksIcon}>
			{items.length}
			{items.length === 1 ? 'basic item' : 'basic items'}
		</SectionHeading>
		<ul class="mt-3 @3xl:columns-[22rem] @3xl:gap-x-6">
			{#each items as item (item.id)}
				{@const onList = openNames.has(item.normalizedName)}
				<CatalogRow
					name={item.name}
					deleteLabel={`Delete ${item.name}`}
					ondelete={() =>
						deleteBasicItem({ id: item.id, storeId: store.id }).catch(
							toastError('Could not delete basic item')
						)}
				>
					{#snippet action()}
						{#if onList}
							<span
								class="text-brand-ink flex shrink-0 items-center gap-1 px-2 text-xs font-medium"
							>
								<CheckIcon class="size-3.5" />
								On list
							</span>
						{:else}
							<Button
								variant="outline"
								size="sm"
								class="shrink-0"
								aria-label={`Add ${item.name} to the ${store.name} list`}
								disabled={adding.has(item.id)}
								onclick={() => addToList(store.id, item)}
							>
								<PlusIcon />
								List
							</Button>
						{/if}
					{/snippet}
				</CatalogRow>
			{/each}
		</ul>
	{/if}

	<section class="mt-8" aria-labelledby="history-heading">
		<SectionHeading id="history-heading" icon={HistoryIcon}>Recently used</SectionHeading>
		{#if history.length === 0}
			<p class="text-muted-foreground py-6 text-center text-xs">
				Items you add to {store.name} show up here.
			</p>
		{:else}
			<ul class="mt-3 @3xl:columns-[22rem] @3xl:gap-x-6">
				{#each history as entry (entry.id)}
					<CatalogRow
						name={entry.name}
						deleteLabel={`Remove ${entry.name} from recently used`}
						ondelete={() =>
							deleteHistoryEntry({ id: entry.id, storeId: store.id }).catch(
								toastError('Could not remove entry')
							)}
					>
						{#snippet action()}
							<Button
								variant="outline"
								size="sm"
								class="shrink-0"
								aria-label={`Make ${entry.name} a basic item of ${store.name}`}
								disabled={promoting.has(entry.id)}
								onclick={() => promote(store.id, entry)}
							>
								<StarIcon />
								Basic
							</Button>
						{/snippet}
					</CatalogRow>
				{/each}
			</ul>
		{/if}
	</section>
{/if}
