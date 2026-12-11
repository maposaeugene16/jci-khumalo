<script lang="ts">
  import { page } from '$app/state';
  import { goto, invalidateAll } from '$app/navigation';
  import { Menu, X, ShieldCheck, LayoutDashboard, LogOut } from 'lucide-svelte';
  import JciLogo from './JciLogo.svelte';
  import type { UserProfile } from '$lib/types';

  interface Props {
    user: UserProfile | null;
  }

  let { user }: Props = $props();
  let mobileOpen = $state(false);

  const navLinks = [
    { href: '/', label: 'Home' },
    { href: '/who-we-are', label: 'Who We Are' },
    { href: '/what-we-do', label: 'What We Do' },
    { href: '/events', label: 'Events' },
    { href: '/our-projects', label: 'Our Projects' },
    { href: '/news', label: 'News' },
    { href: '/our-gallery', label: 'Gallery' },
    { href: '/contact-us', label: 'Contact Us' },
  ];

  function isActive(href: string): boolean {
    if (href === '/') return page.url.pathname === '/';
    return page.url.pathname.startsWith(href);
  }

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    mobileOpen = false;
    await invalidateAll();
    await goto('/');
  }
</script>

<header class="sticky top-0 z-40 border-b border-[#E5F5FB] bg-white/95 backdrop-blur-md">
  <div class="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
    <!-- Top-left preferred logo placement with clearspace per Brand Guide v1.4 p.14 & p.30 -->
    <a href="/" class="flex items-center px-1.5 py-1 transition-opacity hover:opacity-90" aria-label="JCI Khumalo Home">
      <JciLogo variant="default" height={48} showLocation={true} locationName="Khumalo" />
    </a>

    <!-- Primary Navigation (Golf 2027 removed per user instruction) -->
    <nav class="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
      {#each navLinks as link}
        <a
          href={link.href}
          class={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
            isActive(link.href)
              ? 'bg-[#E5F5FB] text-[#0097D7] font-semibold'
              : 'text-[#130F2D] hover:bg-[#F2FAFD] hover:text-[#0097D7]'
          }`}
        >
          {link.label}
        </a>
      {/each}
    </nav>

    <!-- Auth / Portal Actions -->
    <div class="hidden items-center gap-2.5 lg:flex">
      {#if user}
        <a
          href="/dashboard"
          class="inline-flex items-center gap-1.5 rounded-lg border border-[#0097D7]/30 bg-[#F2FAFD] px-3.5 py-2 text-sm font-semibold text-[#130F2D] transition-colors hover:border-[#0097D7] hover:text-[#0097D7]"
        >
          <LayoutDashboard class="h-4 w-4 text-[#0097D7]" />
          Member Hub
        </a>
        {#if user.role === 'admin' || user.role === 'board'}
          <a
            href="/admin"
            class="inline-flex items-center gap-1.5 rounded-lg bg-[#130F2D] px-3.5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#1F4789]"
          >
            <ShieldCheck class="h-4 w-4 text-[#57BCBC]" />
            Back Office
          </a>
        {/if}
        <button
          type="button"
          onclick={handleLogout}
          class="inline-flex items-center gap-1 rounded-lg px-2.5 py-2 text-sm font-medium text-[#4E4B62] transition-colors hover:bg-slate-100 hover:text-[#130F2D]"
          title="Sign Out"
        >
          <LogOut class="h-4 w-4" />
        </button>
      {:else}
        <a
          href="/login"
          class="rounded-lg px-3.5 py-2 text-sm font-semibold text-[#130F2D] transition-colors hover:bg-[#F2FAFD] hover:text-[#0097D7]"
        >
          Log In
        </a>
        <a
          href="/sign-up"
          class="rounded-lg bg-[#0097D7] px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#1F4789]"
        >
          Sign Up
        </a>
      {/if}
    </div>

    <!-- Mobile toggle -->
    <button
      type="button"
      onclick={() => (mobileOpen = !mobileOpen)}
      class="inline-flex items-center justify-center rounded-lg border border-[#E5F5FB] p-2 text-[#130F2D] lg:hidden"
      aria-label="Toggle navigation menu"
    >
      {#if mobileOpen}
        <X class="h-5 w-5" />
      {:else}
        <Menu class="h-5 w-5" />
      {/if}
    </button>
  </div>

  <!-- Mobile Drawer -->
  {#if mobileOpen}
    <div class="border-t border-[#E5F5FB] bg-white px-4 py-4 lg:hidden">
      <div class="flex flex-col gap-1">
        {#each navLinks as link}
          <a
            href={link.href}
            onclick={() => (mobileOpen = false)}
            class={`rounded-lg px-3 py-2.5 text-sm font-medium ${
              isActive(link.href)
                ? 'bg-[#E5F5FB] text-[#0097D7] font-semibold'
                : 'text-[#130F2D] hover:bg-[#F2FAFD]'
            }`}
          >
            {link.label}
          </a>
        {/each}
      </div>
      <div class="mt-4 flex flex-col gap-2 border-t border-[#E5F5FB] pt-4">
        {#if user}
          <a
            href="/dashboard"
            onclick={() => (mobileOpen = false)}
            class="rounded-lg bg-[#F2FAFD] px-4 py-2.5 text-center text-sm font-semibold text-[#130F2D]"
          >
            Member Hub ({user.first_name})
          </a>
          {#if user.role === 'admin' || user.role === 'board'}
            <a
              href="/admin"
              onclick={() => (mobileOpen = false)}
              class="rounded-lg bg-[#130F2D] px-4 py-2.5 text-center text-sm font-semibold text-white"
            >
              Chapter Back Office
            </a>
          {/if}
          <button
            type="button"
            onclick={handleLogout}
            class="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-[#130F2D]"
          >
            Sign Out
          </button>
        {:else}
          <a
            href="/login"
            onclick={() => (mobileOpen = false)}
            class="rounded-lg border border-[#0097D7]/30 px-4 py-2.5 text-center text-sm font-semibold text-[#130F2D]"
          >
            Log In
          </a>
          <a
            href="/sign-up"
            onclick={() => (mobileOpen = false)}
            class="rounded-lg bg-[#0097D7] px-4 py-2.5 text-center text-sm font-semibold text-white"
          >
            Sign Up
          </a>
        {/if}
      </div>
    </div>
  {/if}
</header>
