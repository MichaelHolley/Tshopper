<script lang="ts">
	import { Button } from '#lib/components/ui/button/index.js';
	import { addItem, updateItem } from '#lib/items.remote.js';
	import { getStoreCatalog } from '#lib/basic-items.remote.js';
	import { filterSuggestions } from '#lib/suggestions.js';
	import { toast } from 'svelte-sonner';
	import type { ShoppingItem } from '#lib/server/db/schema.js';
	import PlusIcon from '@lucide/svelte/icons/plus';
	import CheckIcon from '@lucide/svelte/icons/check';
	import XIcon from '@lucide/svelte/icons/x';

	let {
		storeId,
		openItemNames,
		editing = $bindable(null)
	}: { storeId: string | null; openItemNames: string[]; editing?: ShoppingItem | null } = $props();

	const id = $props.id();
	const listboxId = `${id}-suggestions`;
	const optionId = (index: number) => `${id}-suggestion-${index}`;

	let item = $state('');
	let quantity = $state('');
	let pending = $state(false);
	let inputRef = $state<HTMLInputElement | null>(null);
	let qtyRef = $state<HTMLInputElement | null>(null);
	let suggesting = $state(false);
	let highlightedName = $state<string | null>(null);

	// Held in its own derived: a query stops receiving updates once its handle is garbage collected.
	const catalogQuery = $derived(storeId ? getStoreCatalog(storeId) : null);
	const catalog = $derived(catalogQuery?.current);
	const suggestionNames = $derived(
		catalog ? [...catalog.basicItems, ...catalog.history].map((i) => i.name) : []
	);
	const suggestions = $derived(filterSuggestions(suggestionNames, item, openItemNames));
	const listOpen = $derived(suggesting && !editing && suggestions.length > 0);
	const highlighted = $derived(
		highlightedName === null ? -1 : suggestions.indexOf(highlightedName)
	);
	const activeOption = $derived(listOpen && highlighted >= 0 ? optionId(highlighted) : undefined);

	$effect(() => {
		item = editing?.item ?? '';
		quantity = editing?.quantity ?? '';
		if (editing) inputRef?.focus();
	});

	async function submit(event: SubmitEvent) {
		event.preventDefault();
		if (!item.trim() || pending) return;
		pending = true;
		try {
			if (editing) {
				await updateItem({ id: editing.id, item, quantity });
				editing = null;
			} else {
				await addItem({ item, quantity, storeId });
			}
			item = '';
			quantity = '';
			inputRef?.focus();
		} catch {
			toast.error(editing ? 'Could not save item' : 'Could not add item');
		} finally {
			pending = false;
		}
	}

	function closeSuggestions() {
		suggesting = false;
		highlightedName = null;
	}

	function chooseSuggestion(name: string) {
		item = name;
		closeSuggestions();
		qtyRef?.focus();
	}

	function moveHighlight(step: 1 | -1) {
		const count = suggestions.length;
		const next =
			highlighted < 0 ? (step === 1 ? 0 : count - 1) : (highlighted + step + count) % count;
		highlightedName = suggestions[next];
	}

	function handleItemInput() {
		suggesting = true;
		highlightedName = null;
	}

	function handleItemKeydown(event: KeyboardEvent) {
		if (!listOpen || event.isComposing || event.metaKey || event.ctrlKey || event.altKey) return;

		switch (event.key) {
			case 'Tab':
				moveHighlight(event.shiftKey ? -1 : 1);
				break;
			case 'ArrowDown':
				moveHighlight(1);
				break;
			case 'ArrowUp':
				moveHighlight(-1);
				break;
			case 'Enter': {
				if (highlighted < 0 || highlightedName === null) return;
				chooseSuggestion(highlightedName);
				break;
			}
			case 'Escape':
				closeSuggestions();
				break;
			default:
				return;
		}
		event.preventDefault();
		event.stopPropagation();
	}

	function cancel() {
		editing = null;
		item = '';
		quantity = '';
	}

	function handleKeydown(event: KeyboardEvent) {
		if (event.metaKey || event.ctrlKey || event.altKey) return;

		if (event.key === 'Escape' && editing) {
			event.preventDefault();
			cancel();
			return;
		}

		if (event.key !== '/') return;
		const target = event.target as HTMLElement | null;
		if (target?.isContentEditable) return;
		if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;
		event.preventDefault();
		inputRef?.focus();
	}
</script>

<svelte:window onkeydown={handleKeydown} />

<form onsubmit={submit} class="composer brand-surface" data-editing={editing ? true : undefined}>
	<div class="field">
		<input
			bind:this={inputRef}
			bind:value={item}
			placeholder="Add an item"
			autocomplete="off"
			aria-label={editing ? 'Edit item' : 'Add an item'}
			role="combobox"
			aria-autocomplete="list"
			aria-expanded={listOpen}
			aria-controls={listboxId}
			aria-activedescendant={activeOption}
			oninput={handleItemInput}
			onkeydown={handleItemKeydown}
			onblur={closeSuggestions}
		/>
		{#if !item}
			<kbd aria-hidden="true">/</kbd>
		{/if}
	</div>

	<div class="qty">
		<input
			bind:this={qtyRef}
			bind:value={quantity}
			placeholder="Qty"
			autocomplete="off"
			aria-label="Quantity"
		/>
	</div>

	<div class="actions">
		{#if editing}
			<Button
				type="button"
				variant="ghost"
				size="icon"
				class="size-10 shrink-0"
				aria-label="Cancel edit"
				onclick={cancel}
			>
				<XIcon />
			</Button>
		{/if}
		<Button
			type="submit"
			size="icon"
			class="size-10 shrink-0"
			aria-label={editing ? 'Save item' : 'Add item'}
			disabled={!item.trim() || pending}
		>
			{#if editing}<CheckIcon />{:else}<PlusIcon />{/if}
		</Button>
	</div>

	<ul
		id={listboxId}
		role="listbox"
		aria-label="Suggestions"
		hidden={!listOpen}
		class="bg-popover text-popover-foreground ring-border absolute inset-x-0 top-full z-30 mt-1.5 rounded-xl p-1 shadow-md ring-1"
	>
		{#each suggestions as name, index (name)}
			<!-- svelte-ignore a11y_click_events_have_key_events -->
			<li
				id={optionId(index)}
				role="option"
				aria-selected={index === highlighted}
				class="hover:bg-accent aria-selected:bg-primary aria-selected:text-primary-foreground h-9 cursor-default truncate rounded-lg px-2 text-sm leading-9 select-none aria-selected:font-semibold"
				onmousedown={(event) => event.preventDefault()}
				onclick={() => chooseSuggestion(name)}
			>
				{name}
			</li>
		{/each}
	</ul>
</form>

<style>
	.composer {
		position: relative;
		display: flex;
		align-items: stretch;
		gap: 0.25rem;
		height: 3rem;
		padding: 0.25rem;
		border-radius: var(--radius-xl);
		background-color: var(--background);
		transition:
			background-color 260ms ease-out,
			box-shadow 200ms ease-out;
	}

	.composer:focus-within {
		box-shadow:
			0 0 0 1px var(--ring),
			0 0 0 4px color-mix(in oklch, var(--ring) 35%, transparent);
	}

	.composer[data-editing] {
		--background: var(--brand);
		--foreground: var(--brand-deep);
		--muted: oklch(0.374 0.067 181.5 / 12%);
		--muted-foreground: oklch(0.374 0.067 181.5 / 80%);
		--border: oklch(0.374 0.067 181.5 / 30%);
		--ring: var(--brand-deep);
		--primary: var(--brand-deep);
		--primary-foreground: var(--brand);
		caret-color: var(--brand-deep);
	}

	.field {
		position: relative;
		display: flex;
		min-width: 0;
		flex: 1;
	}

	/* 0.25rem of composer padding plus 0.5rem here lands the name on the item rows' 0.75rem edge. */
	.field input {
		width: 100%;
		min-width: 0;
		padding: 0 2rem 0 0.5rem;
		border: 0;
		background: transparent;
		font-size: 1rem;
		font-weight: 500;
		color: var(--foreground);
		outline: none;
	}

	.qty {
		display: flex;
		width: 4.5rem;
		flex-shrink: 0;
		margin-block: 0.5rem;
		padding-left: 0.5rem;
		border-left: 1px solid var(--border);
	}

	.qty input {
		width: 100%;
		min-width: 0;
		border: 0;
		background: transparent;
		font-size: 1rem;
		font-variant-numeric: tabular-nums;
		color: var(--foreground);
		outline: none;
	}

	.field input::placeholder,
	.qty input::placeholder {
		font-weight: 400;
		color: var(--muted-foreground);
	}

	kbd {
		position: absolute;
		top: 50%;
		right: 0.5rem;
		display: none;
		transform: translateY(-50%);
		padding: 0.125rem 0.4rem;
		border-radius: var(--radius-md);
		background-color: var(--muted);
		font-family: inherit;
		font-size: 0.75rem;
		line-height: 1rem;
		color: var(--muted-foreground);
		pointer-events: none;
	}

	.actions {
		display: flex;
		flex-shrink: 0;
		gap: 0.25rem;
	}

	/* 16px until the layout is wide enough that iOS is no longer the target — below it, focus zooms. */
	@media (min-width: 48rem) {
		.field input,
		.qty input {
			font-size: 0.875rem;
		}
	}

	@media (min-width: 64rem) {
		kbd {
			display: block;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.composer {
			transition-duration: 1ms;
		}
	}
</style>
