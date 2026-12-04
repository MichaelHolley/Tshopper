<script lang="ts">
	import { Button } from '#lib/components/ui/button/index.js';
	import * as Sheet from '#lib/components/ui/sheet/index.js';
	import QueryBoundary from '#lib/components/query-boundary.svelte';
	import StoreRail from '#lib/components/store-rail.svelte';
	import MenuIcon from '@lucide/svelte/icons/menu';
	import XIcon from '@lucide/svelte/icons/x';

	let { class: className }: { class?: string } = $props();

	let open = $state(false);
</script>

<Sheet.Root bind:open>
	<Sheet.Trigger>
		{#snippet child({ props })}
			<Button
				{...props}
				variant="ghost"
				size="icon"
				class={['size-11 lg:hidden', className]}
				aria-label="Open store menu"
			>
				<MenuIcon />
			</Button>
		{/snippet}
	</Sheet.Trigger>
	<Sheet.Content
		side="left"
		showCloseButton={false}
		class="gap-0 p-0 pt-[env(safe-area-inset-top)] pl-[env(safe-area-inset-left)] motion-reduce:animate-none"
	>
		<Sheet.Header class="flex-row items-center justify-between gap-2 p-3">
			<Sheet.Title class="px-2">Stores</Sheet.Title>
			<Sheet.Description class="sr-only">
				Choose a store to view its shopping list.
			</Sheet.Description>
			<Sheet.Close>
				{#snippet child({ props })}
					<Button
						{...props}
						variant="ghost"
						size="icon"
						class="size-11"
						aria-label="Close store menu"
					>
						<XIcon />
					</Button>
				{/snippet}
			</Sheet.Close>
		</Sheet.Header>
		<div class="min-h-0 flex-1 overflow-y-auto pb-[env(safe-area-inset-bottom)]">
			<QueryBoundary message="Could not load stores.">
				{#snippet skeleton()}
					<div class="flex animate-pulse flex-col gap-1.5 p-3" aria-hidden="true">
						{#each { length: 4 }, i (i)}
							<div class="bg-muted h-11 rounded-lg"></div>
						{/each}
					</div>
				{/snippet}
				<StoreRail showHeading={false} onSelect={() => (open = false)} />
			</QueryBoundary>
		</div>
	</Sheet.Content>
</Sheet.Root>
