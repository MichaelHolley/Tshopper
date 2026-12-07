<script lang="ts" module>
	export const views = [
		{ href: '/', label: 'List' },
		{ href: '/basics', label: 'Basics' }
	] as const;
</script>

<script lang="ts">
	import { page } from '$app/state';
	import { cn } from '#lib/utils.js';

	let { class: className }: { class?: string } = $props();
</script>

<nav aria-label="View" class={cn('bg-muted inline-flex self-start rounded-lg p-0.5', className)}>
	{#each views as view (view.href)}
		{@const active = page.url.pathname === view.href}
		<a
			href={view.href}
			aria-current={active ? 'page' : undefined}
			class={[
				'rounded-md px-3 py-1 text-sm font-medium transition-colors',
				active
					? 'bg-secondary text-secondary-foreground dark:bg-primary dark:text-primary-foreground shadow-sm'
					: 'text-muted-foreground hover:text-secondary dark:hover:text-primary'
			]}
		>
			{view.label}
		</a>
	{/each}
</nav>
