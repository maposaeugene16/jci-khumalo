<script lang="ts">
  import { Users, CheckCircle2, UserPlus } from 'lucide-svelte';
  import JciRipple from '$lib/components/JciRipple.svelte';
  import type { ChapterProject } from '$lib/types';

  let { data } = $props();

  let projects = $state<ChapterProject[]>([]);
  $effect(() => {
    projects = data.projects;
  });

  let activeArea = $state('All');
  let toastMsg = $state('');

  const areas = [
    'All',
    'Community Impact',
    'Leadership Development',
    'Business & Entrepreneurship',
  ];

  const filtered = $derived(
    projects.filter((p) => activeArea === 'All' || p.opportunity_area === activeArea)
  );

  async function toggleProject(project: ChapterProject) {
    if (!data.user) {
      window.location.href = '/login';
      return;
    }
    const method = project.is_member ? 'DELETE' : 'POST';
    const res = await fetch(`/api/projects/${project.id}/join`, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: method === 'POST' ? JSON.stringify({ role_label: 'Project Volunteer' }) : undefined,
    });
    const out = await res.json();
    if (res.ok) {
      toastMsg = out.message;
      const listRes = await fetch('/api/projects');
      if (listRes.ok) {
        const listData = await listRes.json();
        projects = listData.projects;
      }
    }
  }
</script>

<svelte:head>
  <title>Our Projects | JCI Khumalo</title>
</svelte:head>

<section class="relative overflow-hidden bg-[#130F2D] py-16 text-white">
  <div class="pointer-events-none absolute -right-32 -top-32 h-[420px] w-[420px] opacity-35">
    <JciRipple tone="dark" />
  </div>
  <div class="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
    <p class="text-xs font-bold uppercase tracking-widest text-[#57BCBC]">Our Projects</p>
    <h1 class="mt-2 text-4xl font-normal text-white sm:text-5xl">Local Action with Lasting Value.</h1>
    <p class="mt-4 max-w-2xl text-base text-white/80">
      These Bulawayo initiatives reflect JCI Khumalo’s work across literacy, youth confidence,
      mental wellness, media storytelling, and enterprise growth.
    </p>
  </div>
</section>

<section class="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
  <div class="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5F5FB] pb-6">
    <div class="flex flex-wrap gap-2">
      {#each areas as area}
        <button
          type="button"
          onclick={() => (activeArea = area)}
          class={`rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
            activeArea === area
              ? 'bg-[#0097D7] text-white'
              : 'bg-[#F2FAFD] text-[#130F2D] hover:bg-[#E5F5FB]'
          }`}
        >
          {area}
        </button>
      {/each}
    </div>

    {#if toastMsg}
      <div class="inline-flex items-center gap-2 rounded-full bg-[#E5F5FB] px-4 py-1.5 text-xs font-semibold text-[#1F4789]">
        <CheckCircle2 class="h-4 w-4 text-[#0097D7]" />
        <span>{toastMsg}</span>
      </div>
    {/if}
  </div>

  <div class="mt-10 grid gap-8 md:grid-cols-2">
    {#each filtered as project}
      <article class="flex flex-col overflow-hidden rounded-2xl border border-[#E5F5FB] bg-[#F2FAFD] shadow-xs">
        <img src={project.image_url} alt={project.title} class="h-60 w-full object-cover" />
        <div class="flex flex-1 flex-col p-7">
          <div class="flex items-center justify-between gap-2">
            <span class="text-xs font-bold uppercase tracking-wider text-[#0097D7]">
              {project.category_label}
            </span>
            <span class="rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#1F4789]">
              {project.opportunity_area}
            </span>
          </div>

          <h2 class="mt-3 text-2xl font-semibold text-[#130F2D]">{project.title}</h2>
          <p class="mt-2 text-sm leading-relaxed text-[#4E4B62]">{project.description}</p>

          <div class="mt-5 grid grid-cols-2 gap-3 rounded-xl bg-white p-4 text-xs">
            <div>
              <span class="text-[#4E4B62]">Project Lead</span>
              <p class="mt-0.5 font-semibold text-[#130F2D]">{project.lead_name}</p>
            </div>
            <div>
              <span class="text-[#4E4B62]">Measured Impact</span>
              <p class="mt-0.5 font-semibold text-[#0097D7]">{project.impact_metric}</p>
            </div>
          </div>

          <div class="mt-6 flex items-center justify-between border-t border-[#E5F5FB] pt-4">
            <span class="inline-flex items-center gap-1.5 text-xs font-medium text-[#4E4B62]">
              <Users class="h-4 w-4 text-[#0097D7]" />
              {project.team_count ?? 0} chapter volunteers
            </span>

            <button
              type="button"
              onclick={() => toggleProject(project)}
              class={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
                project.is_member
                  ? 'border border-[#0097D7] bg-white text-[#0097D7] hover:bg-red-50 hover:text-red-700 hover:border-red-300'
                  : 'bg-[#0097D7] text-white hover:bg-[#1F4789]'
              }`}
            >
              <UserPlus class="h-4 w-4" />
              {project.is_member ? 'On Project Team (Leave)' : data.user ? 'Join Project Team' : 'Sign In to Volunteer'}
            </button>
          </div>
        </div>
      </article>
    {/each}
  </div>
</section>
