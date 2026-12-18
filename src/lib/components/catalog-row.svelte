<script lang="ts">
	import type { Snippet } from 'svelte';
	import { Button } from '#lib/components/ui/button/index.js';
	import Trash2Icon from '@lucide/svelte/icons/trash-2';

	let {
		name,
		deleteLabel,
		ondelete,
		action
	}: {
		name: string;
		deleteLabel: string;
		ondelete: () => void;
		action: Snippet;
	} = $props();
</script>

<li
	class="mb-2 flex min-h-11 break-inside-avoid items-center gap-3 rounded-xl bg-(--row-raised) py-1 pr-1 pl-3 shadow-[0_0_0_1px_var(--color-border)]"
>
	<span class="min-w-0 flex-1 truncate font-medium">{name}</span>
	{@render action()}
	<Button
		variant="ghost"
		size="icon"
		class="text-muted-foreground shrink-0"
		aria-label={deleteLabel}
		onclick={ondelete}
	>
		<Trash2Icon />
	</Button>
</li>
