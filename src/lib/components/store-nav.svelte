<script lang="ts">
	import { page } from '$app/state';
	import { Button } from '#lib/components/ui/button/index.js';
	import * as ButtonGroup from '#lib/components/ui/button-group/index.js';
	import * as Select from '#lib/components/ui/select/index.js';
	import { views } from '#lib/components/view-switch.svelte';
	import { getActiveStore, selectStore } from '#lib/active-store.svelte.js';
	import { getPreferences } from '#lib/preferences.remote.js';
	import { getStores } from '#lib/stores.remote.js';
	import { orderStoreEntries, UNASSIGNED, type StoreEntry } from '#lib/store-entries.js';

	let { class: className }: { class?: string } = $props();

	// The select only takes string values, so Unassigned (id null) needs a stand-in; store ids are UUIDs.
	const UNASSIGNED_VALUE = 'unassigned';

	const activeStore = getActiveStore();

	// A single await: separate `$derived(await …)` declarations would load one after another.
	const [stores, preferences] = $derived(await Promise.all([getStores(), getPreferences()]));
	const entries = $derived(orderStoreEntries(stores, preferences.defaultStoreId));
	const activeEntry = $derived(entries.find((e) => e.id === activeStore.current) ?? UNASSIGNED);
</script>

{#snippet storeLabel(entry: StoreEntry)}
	<span
		aria-hidden="true"
		class={['size-2.5 shrink-0 rounded-full', !entry.color && 'border border-current opacity-40']}
		style={entry.color ? `background-color: ${entry.color}` : undefined}
	></span>
	<span class="truncate">{entry.name}</span>
{/snippet}

<ButtonGroup.Root class={['w-full', className]}>
	<Select.Root
		type="single"
		value={activeStore.current ?? UNASSIGNED_VALUE}
		onValueChange={(value) => selectStore(activeStore, value === UNASSIGNED_VALUE ? null : value)}
	>
		<Select.Trigger
			aria-label="Store"
			class="bg-background hover:bg-secondary/10 dark:hover:bg-primary/10 min-w-0 flex-1 [&>svg]:text-secondary dark:[&>svg]:text-primary"
		>
			<span class="flex min-w-0 items-center gap-2 font-medium">
				{@render storeLabel(activeEntry)}
			</span>
		</Select.Trigger>
		<Select.Content>
			{#each entries as entry (entry.id)}
				<Select.Item value={entry.id ?? UNASSIGNED_VALUE} label={entry.name}>
					<span class="flex min-w-0 items-center gap-2">
						{@render storeLabel(entry)}
					</span>
				</Select.Item>
			{/each}
		</Select.Content>
	</Select.Root>
	{#each views as view (view.href)}
		{@const active = page.url.pathname === view.href}
		<Button
			href={view.href}
			variant="outline"
			aria-current={active ? 'page' : undefined}
			class={active
				? 'border-secondary bg-secondary text-secondary-foreground hover:bg-secondary hover:text-secondary-foreground dark:border-primary dark:bg-primary dark:text-primary-foreground dark:hover:bg-primary dark:hover:text-primary-foreground font-semibold'
				: 'text-muted-foreground hover:bg-secondary/10 hover:text-secondary dark:hover:bg-primary/10 dark:hover:text-primary'}
		>
			{view.label}
		</Button>
	{/each}
</ButtonGroup.Root>
