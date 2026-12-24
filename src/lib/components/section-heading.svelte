<script lang="ts">
	import type { Component, Snippet } from 'svelte';

	let {
		id,
		icon: Icon,
		description,
		actions,
		children
	}: {
		id?: string;
		icon?: Component<{ class?: string }>;
		description?: string;
		actions?: Snippet;
		children: Snippet;
	} = $props();
</script>

<div class="border-border flex items-center justify-between gap-3 border-b py-2">
	<div class="flex min-w-0 items-center gap-2">
		{#if Icon}
			<Icon class="text-brand-ink size-4 shrink-0" />
		{/if}
		<div class="min-w-0">
			<h2 {id} class="text-sm font-semibold">
				{@render children()}
			</h2>
			{#if description}
				<p class="text-muted-foreground text-xs">{description}</p>
			{/if}
		</div>
	</div>

	{@render actions?.()}
</div>
