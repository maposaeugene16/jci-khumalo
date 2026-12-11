<script lang="ts">
  import { page } from '$app/state';
  import { X, ArrowUpRight } from 'lucide-svelte';
  import JciRipple from '$lib/components/JciRipple.svelte';
  import type { NewsPost } from '$lib/types';

  let { data } = $props();

  let activeCategory = $state('All');
  let selectedPost = $state<NewsPost | null>(null);

  $effect(() => {
    const slug = page.url.searchParams.get('article');
    if (slug && !selectedPost) {
      const match = data.posts.find((p) => p.slug === slug);
      if (match) selectedPost = match;
    }
  });

  const categories = ['All', 'Chapter News', 'Partnerships', 'Leadership', 'Member Spotlight'];

  const filteredPosts = $derived(
    data.posts.filter((p) => activeCategory === 'All' || p.category === activeCategory)
  );
</script>

<svelte:head>
  <title>News | JCI Khumalo</title>
</svelte:head>

<section class="relative overflow-hidden bg-[#130F2D] py-16 text-white">
  <div class="pointer-events-none absolute -right-32 -top-32 h-[420px] w-[420px] opacity-35">
    <JciRipple tone="dark" />
  </div>
  <div class="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
    <p class="text-xs font-bold uppercase tracking-widest text-[#57BCBC]">News</p>
    <h1 class="mt-2 text-4xl font-normal text-white sm:text-5xl">Latest from JCI Khumalo.</h1>
    <p class="mt-4 max-w-2xl text-base text-white/80">
      Chapter updates, Bulawayo partnership moments, member spotlights, and regional JCI
      leadership stories.
    </p>
  </div>
</section>

<section class="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
  <div class="flex flex-wrap gap-2 border-b border-[#E5F5FB] pb-6">
    {#each categories as cat}
      <button
        type="button"
        onclick={() => (activeCategory = cat)}
        class={`rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
          activeCategory === cat
            ? 'bg-[#0097D7] text-white'
            : 'bg-[#F2FAFD] text-[#130F2D] hover:bg-[#E5F5FB]'
        }`}
      >
        {cat}
      </button>
    {/each}
  </div>

  <div class="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
    {#each filteredPosts as post}
      <article class="flex flex-col overflow-hidden rounded-2xl border border-[#E5F5FB] bg-white shadow-xs">
        <img src={post.image_url} alt={post.title} class="h-48 w-full object-cover" />
        <div class="flex flex-1 flex-col p-6">
          <div class="flex items-center justify-between text-xs">
            <span class="font-bold uppercase tracking-wider text-[#0097D7]">{post.category}</span>
            <span class="text-[#4E4B62]">{post.published_date}</span>
          </div>
          <h2 class="mt-2 text-lg font-semibold text-[#130F2D]">{post.title}</h2>
          <p class="mt-2 flex-1 text-sm text-[#4E4B62]">{post.excerpt}</p>
          <div class="mt-5 flex items-center justify-between border-t border-[#E5F5FB] pt-4 text-xs">
            <span class="text-[#4E4B62]">By {post.author_name}</span>
            <button
              type="button"
              onclick={() => (selectedPost = post)}
              class="inline-flex items-center gap-1 font-semibold text-[#0097D7] hover:text-[#1F4789]"
            >
              Read Full Story <ArrowUpRight class="h-4 w-4" />
            </button>
          </div>
        </div>
      </article>
    {/each}
  </div>
</section>

{#if selectedPost}
  <div class="fixed inset-0 z-50 flex items-center justify-center bg-[#130F2D]/70 p-4 backdrop-blur-xs">
    <div class="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl sm:p-8">
      <div class="flex items-start justify-between gap-4">
        <div>
          <span class="text-xs font-bold uppercase tracking-wider text-[#0097D7]">
            {selectedPost.category} · {selectedPost.published_date}
          </span>
          <h2 class="mt-2 text-2xl font-semibold text-[#130F2D]">{selectedPost.title}</h2>
          <p class="mt-1 text-xs text-[#4E4B62]">By {selectedPost.author_name}</p>
        </div>
        <button
          type="button"
          onclick={() => (selectedPost = null)}
          class="rounded-lg p-1.5 text-[#4E4B62] hover:bg-slate-100"
          aria-label="Close article"
        >
          <X class="h-5 w-5" />
        </button>
      </div>

      <img src={selectedPost.image_url} alt={selectedPost.title} class="mt-5 h-56 w-full rounded-xl object-cover" />

      <blockquote class="font-editorial mt-6 border-l-4 border-[#0097D7] bg-[#F2FAFD] p-4 text-base italic text-[#130F2D]">
        {selectedPost.excerpt}
      </blockquote>

      <p class="mt-5 text-sm leading-relaxed text-[#4E4B62]">{selectedPost.content}</p>
    </div>
  </div>
{/if}
