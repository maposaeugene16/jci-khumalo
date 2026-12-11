<script lang="ts">
  import { invalidateAll } from '$app/navigation';
  import { Award, Calendar, Users, Settings, Plus, CheckCircle2, Shield, Palette, ExternalLink } from 'lucide-svelte';
  import JciLogo from '$lib/components/JciLogo.svelte';

  let { data } = $props();

  let activeTab = $state<'overview' | 'training' | 'directory' | 'brand' | 'profile'>('overview');

  // Training submission state
  let courseName = $state('');
  let track = $state('Leadership Development');
  let hours = $state(2);
  let completedDate = $state('2026-04-20');
  let facilitator = $state('JCI Khumalo Training Team');
  let trainingMsg = $state('');

  // Profile form state
  let phone = $state('');
  let occupation = $state('');
  let organization = $state('');
  let opportunityArea = $state('Leadership Development');
  let bio = $state('');
  let profileMsg = $state('');

  $effect(() => {
    phone = data.user.phone;
    occupation = data.user.occupation;
    organization = data.user.organization;
    opportunityArea = data.user.opportunity_area;
    bio = data.user.bio;
  });

  let dirSearch = $state('');
  const filteredDirectory = $derived(
    data.directory.filter((m) => {
      const q = dirSearch.trim().toLowerCase();
      if (!q) return true;
      return (
        `${m.first_name} ${m.last_name}`.toLowerCase().includes(q) ||
        m.occupation.toLowerCase().includes(q) ||
        m.organization.toLowerCase().includes(q) ||
        (m.board_title ?? '').toLowerCase().includes(q)
      );
    })
  );

  const verifiedHours = $derived(
    data.trainings
      .filter((t) => t.status === 'verified')
      .reduce((acc, t) => acc + Number(t.hours || 0), 0)
  );

  async function cancelRsvp(eventId: number) {
    const res = await fetch(`/api/events/${eventId}/register`, { method: 'DELETE' });
    if (res.ok) await invalidateAll();
  }

  async function logTraining(e: SubmitEvent) {
    e.preventDefault();
    trainingMsg = '';
    const res = await fetch('/api/member/training', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        course_name: courseName,
        track,
        hours,
        completed_date: completedDate,
        facilitator,
      }),
    });
    if (res.ok) {
      trainingMsg = 'Training record submitted for board verification.';
      courseName = '';
      await invalidateAll();
    }
  }

  async function saveProfile(e: SubmitEvent) {
    e.preventDefault();
    profileMsg = '';
    const res = await fetch('/api/auth/profile', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        phone,
        occupation,
        organization,
        opportunity_area: opportunityArea,
        bio,
      }),
    });
    if (res.ok) {
      profileMsg = 'Profile updated.';
      await invalidateAll();
    }
  }
</script>

<svelte:head>
  <title>Member Hub | JCI Khumalo</title>
</svelte:head>

<section class="bg-[#130F2D] py-10 text-white">
  <div class="mx-auto flex max-w-7xl flex-col justify-between gap-6 px-4 sm:px-6 lg:flex-row lg:items-center lg:px-8">
    <div>
      <p class="text-xs font-bold uppercase tracking-widest text-[#57BCBC]">JCI Khumalo Member Hub</p>
      <h1 class="mt-1 text-3xl font-normal text-white">
        Welcome, {data.user.first_name} {data.user.last_name}
      </h1>
      <p class="mt-1 text-sm text-white/75">
        {data.user.board_title ? data.user.board_title : 'Active Chapter Member'} · {data.user.occupation}
      </p>
    </div>

    <!-- Digital Member Pass -->
    <div class="flex items-center gap-4 rounded-2xl border border-[#0097D7]/40 bg-[#1F4789]/40 px-5 py-4">
      <div class="rounded-xl bg-[#0097D7] p-2.5 text-white">
        <Shield class="h-6 w-6" />
      </div>
      <div>
        <p class="text-[11px] font-bold uppercase tracking-wider text-[#57BCBC]">Member ID</p>
        <p class="font-mono text-sm font-bold text-white">{data.user.member_code}</p>
        <p class="text-xs text-white/75">
          Status: <span class="capitalize text-[#EFC40F] font-semibold">{data.user.membership_status}</span> · Since {data.user.joined_year}
        </p>
      </div>
    </div>
  </div>
</section>

<section class="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
  <!-- Stats Cards -->
  <div class="grid gap-4 sm:grid-cols-3">
    <div class="rounded-2xl border border-[#E5F5FB] bg-[#F2FAFD] p-5">
      <p class="text-xs font-bold uppercase tracking-wider text-[#0097D7]">Registered Events</p>
      <p class="mt-1 text-3xl font-bold text-[#130F2D]">{data.registrations.length}</p>
    </div>
    <div class="rounded-2xl border border-[#E5F5FB] bg-[#F2FAFD] p-5">
      <p class="text-xs font-bold uppercase tracking-wider text-[#0097D7]">Verified Training Hours</p>
      <p class="mt-1 text-3xl font-bold text-[#130F2D]">{verifiedHours} hrs</p>
    </div>
    <div class="rounded-2xl border border-[#E5F5FB] bg-[#F2FAFD] p-5">
      <p class="text-xs font-bold uppercase tracking-wider text-[#0097D7]">Project Teams</p>
      <p class="mt-1 text-3xl font-bold text-[#130F2D]">{data.projects.length}</p>
    </div>
  </div>

  <!-- Portal Tabs -->
  <div class="mt-8 flex flex-wrap gap-2 border-b border-[#E5F5FB] pb-4">
    <button
      type="button"
      onclick={() => (activeTab = 'overview')}
      class={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold ${activeTab === 'overview' ? 'bg-[#0097D7] text-white' : 'bg-[#F2FAFD] text-[#130F2D]'}`}
    >
      <Calendar class="h-4 w-4" /> Events &amp; Projects
    </button>
    <button
      type="button"
      onclick={() => (activeTab = 'training')}
      class={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold ${activeTab === 'training' ? 'bg-[#0097D7] text-white' : 'bg-[#F2FAFD] text-[#130F2D]'}`}
    >
      <Award class="h-4 w-4" /> Training Records
    </button>
    <button
      type="button"
      onclick={() => (activeTab = 'directory')}
      class={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold ${activeTab === 'directory' ? 'bg-[#0097D7] text-white' : 'bg-[#F2FAFD] text-[#130F2D]'}`}
    >
      <Users class="h-4 w-4" /> Member Network ({data.directory.length})
    </button>
    <button
      type="button"
      onclick={() => (activeTab = 'brand')}
      class={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold ${activeTab === 'brand' ? 'bg-[#0097D7] text-white' : 'bg-[#F2FAFD] text-[#130F2D]'}`}
    >
      <Palette class="h-4 w-4" /> Brand &amp; PR Kit
    </button>
    <button
      type="button"
      onclick={() => (activeTab = 'profile')}
      class={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold ${activeTab === 'profile' ? 'bg-[#0097D7] text-white' : 'bg-[#F2FAFD] text-[#130F2D]'}`}
    >
      <Settings class="h-4 w-4" /> Profile Settings
    </button>
  </div>

  {#if activeTab === 'overview'}
    <div class="mt-8 grid gap-8 lg:grid-cols-2">
      <!-- My Event Registrations -->
      <div class="rounded-2xl border border-[#E5F5FB] bg-white p-6">
        <div class="flex items-center justify-between">
          <h2 class="text-lg font-semibold text-[#130F2D]">My Event Registrations</h2>
          <a href="/events" class="text-xs font-semibold text-[#0097D7] hover:underline">Browse Events</a>
        </div>
        <div class="mt-4 space-y-3">
          {#if data.registrations.length === 0}
            <p class="text-sm text-[#4E4B62]">You haven’t registered for any upcoming chapter events yet.</p>
          {:else}
            {#each data.registrations as reg}
              <div class="flex items-center justify-between gap-4 rounded-xl bg-[#F2FAFD] p-4">
                <div>
                  <span class="text-[11px] font-bold uppercase text-[#0097D7]">{reg.month_label} · {reg.category}</span>
                  <p class="font-semibold text-[#130F2D]">{reg.title}</p>
                  <p class="text-xs text-[#4E4B62]">{reg.event_date} · {reg.venue}</p>
                </div>
                <button
                  type="button"
                  onclick={() => cancelRsvp(reg.event_id)}
                  class="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50"
                >
                  Cancel
                </button>
              </div>
            {/each}
          {/if}
        </div>
      </div>

      <!-- My Project Teams -->
      <div class="rounded-2xl border border-[#E5F5FB] bg-white p-6">
        <div class="flex items-center justify-between">
          <h2 class="text-lg font-semibold text-[#130F2D]">My Project Teams</h2>
          <a href="/our-projects" class="text-xs font-semibold text-[#0097D7] hover:underline">Explore Projects</a>
        </div>
        <div class="mt-4 space-y-3">
          {#if data.projects.length === 0}
            <p class="text-sm text-[#4E4B62]">Join a JCI Khumalo community or enterprise project team to build impact.</p>
          {:else}
            {#each data.projects as proj}
              <div class="rounded-xl bg-[#F2FAFD] p-4">
                <div class="flex items-center justify-between">
                  <span class="text-[11px] font-bold uppercase text-[#0097D7]">{proj.opportunity_area}</span>
                  <span class="rounded bg-white px-2 py-0.5 text-[11px] font-semibold text-[#1F4789]">{proj.role_label}</span>
                </div>
                <p class="mt-1 font-semibold text-[#130F2D]">{proj.title}</p>
                <p class="mt-1 text-xs text-[#4E4B62]">{proj.impact_metric}</p>
              </div>
            {/each}
          {/if}
        </div>
      </div>
    </div>
  {:else if activeTab === 'training'}
    <div class="mt-8 grid gap-8 lg:grid-cols-12">
      <div class="lg:col-span-7">
        <h2 class="text-lg font-semibold text-[#130F2D]">Training Passport</h2>
        <div class="mt-4 space-y-3">
          {#each data.trainings as tr}
            <div class="flex items-center justify-between rounded-xl border border-[#E5F5FB] bg-[#F2FAFD] p-4">
              <div>
                <p class="font-semibold text-[#130F2D]">{tr.course_name}</p>
                <p class="text-xs text-[#4E4B62]">{tr.track} · {tr.hours} hrs · {tr.completed_date} · {tr.facilitator}</p>
              </div>
              <span
                class={`rounded-full px-3 py-1 text-xs font-bold capitalize ${
                  tr.status === 'verified'
                    ? 'bg-[#57BCBC]/30 text-[#130F2D]'
                    : tr.status === 'in_progress'
                      ? 'bg-[#E5F5FB] text-[#0097D7]'
                      : 'bg-[#EFC40F]/30 text-[#130F2D]'
                }`}
              >
                {tr.status.replace('_', ' ')}
              </span>
            </div>
          {/each}
        </div>
      </div>

      <form onsubmit={logTraining} class="rounded-2xl border border-[#E5F5FB] bg-white p-6 lg:col-span-5">
        <h3 class="text-base font-semibold text-[#130F2D]">Log Completed JCI Training</h3>
        {#if trainingMsg}
          <div class="mt-3 flex items-center gap-2 rounded-lg bg-[#F2FAFD] p-3 text-xs font-semibold text-[#0097D7]">
            <CheckCircle2 class="h-4 w-4" />
            <span>{trainingMsg}</span>
          </div>
        {/if}
        <div class="mt-4 space-y-3">
          <input type="text" required bind:value={courseName} placeholder="Course Name (e.g. JCI Presenter)" class="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" />
          <select bind:value={track} class="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm">
            <option>Leadership Development</option>
            <option>Individual Development</option>
            <option>Community Impact</option>
            <option>Business &amp; Entrepreneurship</option>
            <option>Governance</option>
          </select>
          <div class="grid grid-cols-2 gap-3">
            <input type="number" step="0.5" min="0.5" bind:value={hours} placeholder="Hours" class="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" />
            <input type="date" bind:value={completedDate} class="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" />
          </div>
          <input type="text" bind:value={facilitator} placeholder="Facilitator" class="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" />
          <button type="submit" class="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#0097D7] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1F4789]">
            <Plus class="h-4 w-4" /> Submit for Verification
          </button>
        </div>
      </form>
    </div>
  {:else if activeTab === 'directory'}
    <div class="mt-8">
      <div class="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <h2 class="text-lg font-semibold text-[#130F2D]">JCI Khumalo Member Network</h2>
        <input
          type="search"
          bind:value={dirSearch}
          placeholder="Search members by name, role, or industry..."
          class="w-full rounded-lg border border-slate-200 px-4 py-2 text-sm sm:w-80 focus:border-[#0097D7] focus:outline-none"
        />
      </div>

      <div class="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {#each filteredDirectory as m}
          <div class="rounded-2xl border border-[#E5F5FB] bg-[#F2FAFD] p-5">
            <div class="flex items-center justify-between text-xs">
              <span class="font-mono font-semibold text-[#0097D7]">{m.member_code}</span>
              {#if m.board_title}
                <span class="rounded-full bg-[#130F2D] px-2.5 py-0.5 text-[11px] font-semibold text-white">{m.board_title}</span>
              {/if}
            </div>
            <h3 class="mt-3 text-base font-semibold text-[#130F2D]">{m.first_name} {m.last_name}</h3>
            <p class="text-xs font-medium text-[#1F4789]">{m.occupation} · {m.organization}</p>
            <p class="mt-2 text-xs text-[#4E4B62]">Focus: {m.opportunity_area}</p>
          </div>
        {/each}
      </div>
    </div>
  {:else if activeTab === 'brand'}
    <div class="mt-8 space-y-8">
      <!-- Official Logo Colourways per Brand Guide v1.4 pages 10-16 -->
      <div class="rounded-2xl border border-[#E5F5FB] bg-white p-6">
        <h2 class="text-lg font-semibold text-[#130F2D]">Official JCI Khumalo Logo Lockups (v1.4)</h2>
        <p class="mt-1 text-xs text-[#4E4B62]">
          Minimum digital height: 32px · Minimum clearspace: half shield width on all sides · Location in Plus Jakarta Sans Bold, JCI Blue.
        </p>
        <div class="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div class="flex flex-col items-center justify-center rounded-xl border border-[#E5F5FB] bg-[#F2FAFD] p-6">
            <JciLogo variant="default" height={54} showLocation={true} locationName="Khumalo" />
            <span class="mt-3 text-xs font-semibold text-[#4E4B62]">Default (Light)</span>
          </div>
          <div class="flex flex-col items-center justify-center rounded-xl bg-[#130F2D] p-6">
            <JciLogo variant="inverted" height={54} showLocation={true} locationName="Khumalo" />
            <span class="mt-3 text-xs font-semibold text-white/75">Inverted (JCI Black)</span>
          </div>
          <div class="flex flex-col items-center justify-center rounded-xl bg-[#0097D7] p-6">
            <JciLogo variant="white" height={54} showLocation={true} locationName="Khumalo" />
            <span class="mt-3 text-xs font-semibold text-white">White (JCI Blue)</span>
          </div>
          <div class="flex flex-col items-center justify-center rounded-xl border border-[#E5F5FB] bg-white p-6">
            <JciLogo variant="default" height={54} showFullName={true} />
            <span class="mt-3 text-xs font-semibold text-[#4E4B62]">Secondary Formal Lockup</span>
          </div>
        </div>
      </div>

      <!-- Color Palette & Typography -->
      <div class="grid gap-8 lg:grid-cols-2">
        <div class="rounded-2xl border border-[#E5F5FB] bg-white p-6">
          <h3 class="text-base font-semibold text-[#130F2D]">Official Brand Color Hierarchy</h3>
          <div class="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {#each [
              { name: 'JCI Blue (35%)', hex: '#0097D7', bg: 'bg-[#0097D7] text-white' },
              { name: 'JCI Black (20%)', hex: '#130F2D', bg: 'bg-[#130F2D] text-white' },
              { name: 'JCI White (20%)', hex: '#FFFFFF', bg: 'bg-white text-[#130F2D] border border-slate-200' },
              { name: 'JCI Navy (10%)', hex: '#1F4789', bg: 'bg-[#1F4789] text-white' },
              { name: 'JCI Teal (10%)', hex: '#57BCBC', bg: 'bg-[#57BCBC] text-[#130F2D]' },
              { name: 'JCI Yellow (5%)', hex: '#EFC40F', bg: 'bg-[#EFC40F] text-[#130F2D]' },
            ] as c}
              <div class={`rounded-xl p-4 ${c.bg}`}>
                <p class="text-xs font-bold">{c.name}</p>
                <p class="mt-1 font-mono text-xs opacity-90">{c.hex}</p>
              </div>
            {/each}
          </div>
        </div>

        <div class="rounded-2xl border border-[#E5F5FB] bg-[#F2FAFD] p-6">
          <h3 class="text-base font-semibold text-[#130F2D]">Official Brand Reference Resources</h3>
          <p class="mt-1 text-xs text-[#4E4B62]">
            Typefaces: <strong>Plus Jakarta Sans</strong> (Primary), <strong>Arvo</strong> (Editorial Quotes), <strong>Readex Pro</strong> (Canva Fallback).
          </p>
          <ul class="mt-4 space-y-2.5 text-sm">
            <li>
              <a href="https://jci.cc/resources/jci-branding-guidelines/" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1.5 font-semibold text-[#0097D7] hover:underline">
                JCI Corporate Branding &amp; Identity <ExternalLink class="h-3.5 w-3.5" />
              </a>
            </li>
            <li>
              <a href="https://jci.cc/wp-content/uploads/2025/07/251218_JCI_Brand-Guide-v1-4.pdf" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1.5 font-semibold text-[#0097D7] hover:underline">
                JCI Brand Guidelines v1.4 (18 Dec 2025 PDF) <ExternalLink class="h-3.5 w-3.5" />
              </a>
            </li>
            <li>
              <a href="https://jci.cc/logo-generator/" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1.5 font-semibold text-[#0097D7] hover:underline">
                JCI Local / National Logo Generator <ExternalLink class="h-3.5 w-3.5" />
              </a>
            </li>
            <li>
              <a href="https://trello.com/b/Rttm3Ywf/jci-resources" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1.5 font-semibold text-[#0097D7] hover:underline">
                JCI Trello Resources Board <ExternalLink class="h-3.5 w-3.5" />
              </a>
            </li>
          </ul>
        </div>
      </div>
    </div>
  {:else if activeTab === 'profile'}
    <form onsubmit={saveProfile} class="mt-8 max-w-2xl rounded-2xl border border-[#E5F5FB] bg-white p-6 space-y-4">
      <h2 class="text-lg font-semibold text-[#130F2D]">Update Member Profile</h2>
      {#if profileMsg}
        <div class="rounded-lg bg-[#F2FAFD] p-3 text-xs font-semibold text-[#0097D7]">{profileMsg}</div>
      {/if}
      <div class="grid gap-4 sm:grid-cols-2">
        <div>
          <label for="prof_phone" class="block text-xs font-semibold uppercase text-[#130F2D]">Phone</label>
          <input id="prof_phone" type="text" bind:value={phone} class="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" />
        </div>
        <div>
          <label for="prof_area" class="block text-xs font-semibold uppercase text-[#130F2D]">Primary Track</label>
          <select id="prof_area" bind:value={opportunityArea} class="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm">
            <option>Leadership Development</option>
            <option>Community Impact</option>
            <option>Business &amp; Entrepreneurship</option>
            <option>International Cooperation</option>
          </select>
        </div>
      </div>
      <div class="grid gap-4 sm:grid-cols-2">
        <div>
          <label for="prof_occ" class="block text-xs font-semibold uppercase text-[#130F2D]">Occupation</label>
          <input id="prof_occ" type="text" bind:value={occupation} class="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" />
        </div>
        <div>
          <label for="prof_org" class="block text-xs font-semibold uppercase text-[#130F2D]">Organization</label>
          <input id="prof_org" type="text" bind:value={organization} class="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" />
        </div>
      </div>
      <div>
        <label for="prof_bio" class="block text-xs font-semibold uppercase text-[#130F2D]">Bio</label>
        <textarea id="prof_bio" rows="3" bind:value={bio} class="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"></textarea>
      </div>
      <button type="submit" class="rounded-lg bg-[#0097D7] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1F4789]">
        Save Changes
      </button>
    </form>
  {/if}
</section>
