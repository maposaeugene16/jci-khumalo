<script lang="ts">
  import { X } from 'lucide-svelte';
  import JciRipple from '$lib/components/JciRipple.svelte';
  import type { GalleryItem } from '$lib/types';

  let { data } = $props();

  let activeCat = $state('All');
  let lightbox = $state<GalleryItem | null>(null);

  const categories = $derived(['All', ...Array.from(new Set(data.items.map((i) => i.category)))]);
  const filtered = $derived(
    data.items.filter((i) => activeCat === 'All' || i.category === activeCat)
  );
</script>

<svelte:head>
  <title>Gallery | JCI Khumalo</title>
</svelte:head>

<section class="relative overflow-hidden bg-[#130F2D] py-16 text-white">
  <div class="pointer-events-none absolute -right-32 -top-32 h-[420px] w-[420px] opacity-35">
    <JciRipple tone="dark" />
  </div>
  <div class="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
    <p class="text-xs font-bold uppercase tracking-widest text-[#57BCBC]">Our Gallery</p>
    <h1 class="mt-2 text-4xl font-normal text-white sm:text-5xl">Chapter Life in Pictures.</h1>
    <p class="mt-4 max-w-2xl text-base text-white/80">
      A visual record of the young leaders, projects, trainings, and community moments that bring
      JCI Khumalo to life in Bulawayo.
    </p>
  </div>
</section>

<section class="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
  <div class="flex flex-wrap gap-2 border-b border-[#E5F5FB] pb-6">
    {#each categories as cat}
      <button
        type="button"
        onclick={() => (activeCat = cat)}
        class={`rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
          activeCat === cat
            ? 'bg-[#0097D7] text-white'
            : 'bg-[#F2FAFD] text-[#130F2D] hover:bg-[#E5F5FB]'
        }`}
      >
        {cat}
      </button>
    {/each}
  </div>

  <div class="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
    {#each filtered as item}
      <button
        type="button"
        onclick={() => (lightbox = item)}
        class="group overflow-hidden rounded-2xl border border-[#E5F5FB] bg-[#F2FAFD] text-left transition-all hover:shadow-md"
      >
        <div class="overflow-hidden">
          <img
            src={item.image_url}
            alt={item.title}
            class="h-56 w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        </div>
        <div class="p-5">
          <div class="flex items-center justify-between text-xs">
            <span class="font-bold uppercase tracking-wider text-[#0097D7]">{item.category}</span>
            <span class="text-[#4E4B62]">{item.captured_date}</span>
          </div>
          <h2 class="mt-1.5 text-base font-semibold text-[#130F2D]">{item.title}</h2>
          <p class="mt-1 text-xs text-[#4E4B62]">{item.caption}</p>
        </div>
      </button>
    {/each}
  </div>
</section>

{#if lightbox}
  <div class="fixed inset-0 z-50 flex items-center justify-center bg-[#130F2D]/85 p-4 backdrop-blur-xs">
    <div class="w-full max-w-3xl overflow-hidden rounded-2xl bg-white shadow-2xl">
      <div class="relative">
        <img src={lightbox.image_url} alt={lightbox.title} class="max-h-[70vh] w-full object-cover" />
        <button
          type="button"
          onclick={() => (lightbox = null)}
          class="absolute right-4 top-4 rounded-full bg-[#130F2D]/80 p-2 text-white hover:bg-[#130F2D]"
          aria-label="Close lightbox"
        >
          <X class="h-5 w-5" />
        </button>
      </div>
      <div class="p-6">
        <span class="text-xs font-bold uppercase tracking-wider text-[#0097D7]">
          {lightbox.category} · {lightbox.captured_date}
        </span>
        <h3 class="mt-1 text-xl font-semibold text-[#130F2D]">{lightbox.title}</h3>
        <p class="mt-2 text-sm text-[#4E4B62]">{lightbox.caption}</p>
      </div>
    </div>
  </div>
{/if}
