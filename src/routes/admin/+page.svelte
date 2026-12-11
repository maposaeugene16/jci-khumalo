<script lang="ts">
  import { invalidateAll } from '$app/navigation';
  import {
    ShieldCheck,
    Calendar,
    FolderKanban,
    Newspaper,
    Users,
    Image as ImageIcon,
    Mail,
    Plus,
    Trash2,
    CheckCircle2,
  } from 'lucide-svelte';

  let { data } = $props();

  let tab = $state<'overview' | 'events' | 'projects' | 'news' | 'members' | 'gallery' | 'inbox'>('overview');
  let notice = $state('');

  // Create Event form
  let evTitle = $state('');
  let evDate = $state('2026-09-19');
  let evMonth = $state('September 2026');
  let evVenue = $state('Bulawayo Civic Innovation Hall');
  let evCategory = $state('Training');
  let evArea = $state('Leadership Development');
  let evSummary = $state('');

  // Create Project form
  let prTitle = $state('');
  let prLabel = $state('Community Action');
  let prArea = $state('Community Impact');
  let prLead = $state('Bhekumuzi Tshuma');
  let prImpact = $state('2026 Bulawayo Target: 150 youth');
  let prSummary = $state('');

  // Create News form
  let nwTitle = $state('');
  let nwCategory = $state('Chapter News');
  let nwExcerpt = $state('');

  // Create Gallery form
  let glTitle = $state('');
  let glCategory = $state('Leadership');
  let glCaption = $state('');
  let glImage = $state('/images/hero-leadership.jpg');

  // Verify/Add training form
  let trUserId = $state(6);
  let trCourse = $state('');
  let trHours = $state(3);

  // Selected event registrants modal
  let attendeeModalTitle = $state('');
  let attendees = $state<Array<{ attendee_name: string; attendee_email: string; attendee_phone: string; attendance_status: string }>>([]);

  const activeMembers = $derived(
    data.members.filter((m: any) => m.membership_status === 'active' || m.membership_status === 'senator').length
  );
  const pendingMembers = $derived(
    data.members.filter((m: any) => m.membership_status === 'pending').length
  );
  const verifiedHours = $derived(
    data.trainings
      .filter((t: any) => t.status === 'verified')
      .reduce((acc: number, t: any) => acc + Number(t.hours || 0), 0)
  );
  const unreadContacts = $derived(
    data.contacts.filter((c: any) => c.status === 'new').length
  );

  function flash(msg: string) {
    notice = msg;
    setTimeout(() => (notice = ''), 4000);
  }

  async function createEvent(e: SubmitEvent) {
    e.preventDefault();
    const res = await fetch('/api/admin/events', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: evTitle,
        event_date: evDate,
        month_label: evMonth,
        venue: evVenue,
        category: evCategory,
        opportunity_area: evArea,
        summary: evSummary,
      }),
    });
    if (res.ok) {
      evTitle = '';
      evSummary = '';
      flash('Event published to public calendar.');
      await invalidateAll();
    }
  }

  async function deleteEvent(id: number) {
    await fetch(`/api/admin/events/${id}`, { method: 'DELETE' });
    flash('Event deleted.');
    await invalidateAll();
  }

  async function viewRegistrants(ev: any) {
    const res = await fetch(`/api/admin/events/${ev.id}/registrations`);
    if (res.ok) {
      const json = await res.json();
      attendees = json.registrations;
      attendeeModalTitle = ev.title;
    }
  }

  async function createProject(e: SubmitEvent) {
    e.preventDefault();
    const res = await fetch('/api/admin/projects', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: prTitle,
        category_label: prLabel,
        opportunity_area: prArea,
        lead_name: prLead,
        impact_metric: prImpact,
        summary: prSummary,
      }),
    });
    if (res.ok) {
      prTitle = '';
      prSummary = '';
      flash('Project created.');
      await invalidateAll();
    }
  }

  async function deleteProject(id: number) {
    await fetch(`/api/admin/projects/${id}`, { method: 'DELETE' });
    flash('Project deleted.');
    await invalidateAll();
  }

  async function createNews(e: SubmitEvent) {
    e.preventDefault();
    const res = await fetch('/api/admin/news', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: nwTitle,
        category: nwCategory,
        excerpt: nwExcerpt,
      }),
    });
    if (res.ok) {
      nwTitle = '';
      nwExcerpt = '';
      flash('News post published.');
      await invalidateAll();
    }
  }

  async function deleteNews(id: number) {
    await fetch(`/api/admin/news/${id}`, { method: 'DELETE' });
    flash('News post removed.');
    await invalidateAll();
  }

  async function updateMember(id: number, updates: Record<string, unknown>) {
    const res = await fetch(`/api/admin/members/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates),
    });
    if (res.ok) {
      flash('Member record updated.');
      await invalidateAll();
    }
  }

  async function verifyTraining(id: number) {
    await fetch(`/api/admin/training/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'verified' }),
    });
    flash('Training hours verified.');
    await invalidateAll();
  }

  async function addAdminTraining(e: SubmitEvent) {
    e.preventDefault();
    const res = await fetch('/api/admin/training', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        user_id: Number(trUserId),
        course_name: trCourse,
        hours: Number(trHours),
      }),
    });
    if (res.ok) {
      trCourse = '';
      flash('Verified training added to member passport.');
      await invalidateAll();
    }
  }

  async function addGallery(e: SubmitEvent) {
    e.preventDefault();
    const res = await fetch('/api/admin/gallery', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: glTitle,
        category: glCategory,
        caption: glCaption,
        image_url: glImage,
      }),
    });
    if (res.ok) {
      glTitle = '';
      glCaption = '';
      flash('Photo added to gallery.');
      await invalidateAll();
    }
  }

  async function deleteGallery(id: number) {
    await fetch(`/api/admin/gallery/${id}`, { method: 'DELETE' });
    flash('Gallery item removed.');
    await invalidateAll();
  }

  async function updateContactStatus(id: number, status: string) {
    await fetch(`/api/admin/contacts/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    flash('Contact status updated.');
    await invalidateAll();
  }
</script>

<svelte:head>
  <title>Back Office | JCI Khumalo</title>
</svelte:head>

<section class="bg-[#130F2D] py-10 text-white">
  <div class="mx-auto flex max-w-7xl flex-col justify-between gap-4 px-4 sm:px-6 lg:flex-row lg:items-center lg:px-8">
    <div>
      <p class="text-xs font-bold uppercase tracking-widest text-[#57BCBC]">Chapter Back Office</p>
      <h1 class="mt-1 text-3xl font-normal text-white">JCI Khumalo Operations Console</h1>
      <p class="mt-1 text-sm text-white/75">
        Signed in as {data.user.first_name} {data.user.last_name} ({data.user.board_title ?? data.user.role})
      </p>
    </div>

    {#if notice}
      <div class="inline-flex items-center gap-2 rounded-xl bg-[#57BCBC] px-4 py-2 text-xs font-bold text-[#130F2D]">
        <CheckCircle2 class="h-4 w-4" />
        <span>{notice}</span>
      </div>
    {/if}
  </div>
</section>

<section class="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
  <!-- Tabs -->
  <div class="flex flex-wrap gap-2 border-b border-[#E5F5FB] pb-4">
    <button type="button" onclick={() => (tab = 'overview')} class={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold ${tab === 'overview' ? 'bg-[#0097D7] text-white' : 'bg-[#F2FAFD] text-[#130F2D]'}`}>
      <ShieldCheck class="h-4 w-4" /> SPI Overview
    </button>
    <button type="button" onclick={() => (tab = 'events')} class={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold ${tab === 'events' ? 'bg-[#0097D7] text-white' : 'bg-[#F2FAFD] text-[#130F2D]'}`}>
      <Calendar class="h-4 w-4" /> Events ({data.events.length})
    </button>
    <button type="button" onclick={() => (tab = 'projects')} class={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold ${tab === 'projects' ? 'bg-[#0097D7] text-white' : 'bg-[#F2FAFD] text-[#130F2D]'}`}>
      <FolderKanban class="h-4 w-4" /> Projects ({data.projects.length})
    </button>
    <button type="button" onclick={() => (tab = 'news')} class={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold ${tab === 'news' ? 'bg-[#0097D7] text-white' : 'bg-[#F2FAFD] text-[#130F2D]'}`}>
      <Newspaper class="h-4 w-4" /> News ({data.posts.length})
    </button>
    <button type="button" onclick={() => (tab = 'members')} class={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold ${tab === 'members' ? 'bg-[#0097D7] text-white' : 'bg-[#F2FAFD] text-[#130F2D]'}`}>
      <Users class="h-4 w-4" /> Members &amp; Training ({data.members.length})
    </button>
    <button type="button" onclick={() => (tab = 'gallery')} class={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold ${tab === 'gallery' ? 'bg-[#0097D7] text-white' : 'bg-[#F2FAFD] text-[#130F2D]'}`}>
      <ImageIcon class="h-4 w-4" /> Gallery ({data.gallery.length})
    </button>
    <button type="button" onclick={() => (tab = 'inbox')} class={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold ${tab === 'inbox' ? 'bg-[#0097D7] text-white' : 'bg-[#F2FAFD] text-[#130F2D]'}`}>
      <Mail class="h-4 w-4" /> Inbox ({unreadContacts} new)
    </button>
  </div>

  {#if tab === 'overview'}
    <div class="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <div class="rounded-2xl border border-[#E5F5FB] bg-[#F2FAFD] p-5">
        <p class="text-xs font-bold uppercase text-[#0097D7]">Active Members</p>
        <p class="mt-1 text-3xl font-bold text-[#130F2D]">{activeMembers}</p>
        <p class="mt-1 text-xs text-[#4E4B62]">{pendingMembers} pending approval</p>
      </div>
      <div class="rounded-2xl border border-[#E5F5FB] bg-[#F2FAFD] p-5">
        <p class="text-xs font-bold uppercase text-[#0097D7]">Verified Training</p>
        <p class="mt-1 text-3xl font-bold text-[#130F2D]">{verifiedHours} hrs</p>
        <p class="mt-1 text-xs text-[#4E4B62]">{data.trainings.length} total records</p>
      </div>
      <div class="rounded-2xl border border-[#E5F5FB] bg-[#F2FAFD] p-5">
        <p class="text-xs font-bold uppercase text-[#0097D7]">Active Projects</p>
        <p class="mt-1 text-3xl font-bold text-[#130F2D]">{data.projects.length}</p>
        <p class="mt-1 text-xs text-[#4E4B62]">{data.events.length} chapter events</p>
      </div>
      <div class="rounded-2xl border border-[#E5F5FB] bg-[#F2FAFD] p-5">
        <p class="text-xs font-bold uppercase text-[#0097D7]">Newsletter &amp; Inbox</p>
        <p class="mt-1 text-3xl font-bold text-[#130F2D]">{data.subscribers.length}</p>
        <p class="mt-1 text-xs text-[#4E4B62]">{unreadContacts} unread contact inquiries</p>
      </div>
    </div>

    <div class="mt-8 rounded-2xl border border-[#E5F5FB] bg-white p-6">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <h2 class="text-lg font-semibold text-[#130F2D]">JCI Standard Performance Indicator (SPI) Alignment (1–7)</h2>
        <span class="rounded-full bg-[#E5F5FB] px-3 py-1 text-xs font-bold text-[#0097D7]">100% Weighted Score</span>
      </div>
      <div class="mt-5 grid gap-4 md:grid-cols-2">
        {#each [
          { code: 'Standard 1 (20%)', label: 'Chapter Organization Assessment & Governance', pct: 92 },
          { code: 'Standard 2 (10%)', label: 'Annual Membership Payment & Dues', pct: 88 },
          { code: 'Standard 3 (15%)', label: 'Local Organization Growth & Retention', pct: Math.min(100, activeMembers * 14) },
          { code: 'Standard 4 (15%)', label: 'JCI Membership Feedback Surveys', pct: 80 },
          { code: 'Standard 5 (15%)', label: 'International Programs (TOYP, CYE, JCI RISE)', pct: Math.min(100, data.projects.length * 18) },
          { code: 'Standard 6 (10%)', label: 'Implementation of 2026 Plan of Action', pct: Math.min(100, Math.round(verifiedHours * 4)) },
          { code: 'Standard 7 (15%)', label: 'JCI Awards & Recognition Participation', pct: 85 },
        ] as spi}
          <div class="rounded-xl bg-[#F2FAFD] p-4">
            <div class="flex items-center justify-between text-xs font-bold">
              <span class="text-[#1F4789]">{spi.code} · {spi.label}</span>
              <span class="text-[#0097D7]">{spi.pct}%</span>
            </div>
            <div class="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-white">
              <div class="h-full rounded-full bg-[#0097D7]" style={`width: ${spi.pct}%`}></div>
            </div>
          </div>
        {/each}
      </div>
    </div>
  {:else if tab === 'events'}
    <div class="mt-8 grid gap-8 lg:grid-cols-12">
      <form onsubmit={createEvent} class="rounded-2xl border border-[#E5F5FB] bg-white p-6 space-y-3 lg:col-span-4">
        <h2 class="text-base font-semibold text-[#130F2D]">Create Chapter Event</h2>
        <input type="text" required bind:value={evTitle} placeholder="Event Title" class="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" />
        <div class="grid grid-cols-2 gap-2">
          <input type="date" bind:value={evDate} class="rounded-lg border border-slate-200 px-3 py-2 text-sm" />
          <input type="text" bind:value={evMonth} placeholder="Month Label" class="rounded-lg border border-slate-200 px-3 py-2 text-sm" />
        </div>
        <input type="text" bind:value={evVenue} placeholder="Venue in Bulawayo" class="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" />
        <div class="grid grid-cols-2 gap-2">
          <select bind:value={evCategory} class="rounded-lg border border-slate-200 px-3 py-2 text-sm">
            <option>Training</option>
            <option>Upcoming</option>
            <option>Networking</option>
            <option>Community</option>
          </select>
          <select bind:value={evArea} class="rounded-lg border border-slate-200 px-3 py-2 text-sm">
            <option>Leadership Development</option>
            <option>Community Impact</option>
            <option>Business &amp; Entrepreneurship</option>
            <option>International Cooperation</option>
          </select>
        </div>
        <textarea required rows="3" bind:value={evSummary} placeholder="Summary" class="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"></textarea>
        <button type="submit" class="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#0097D7] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1F4789]">
          <Plus class="h-4 w-4" /> Publish Event
        </button>
      </form>

      <div class="space-y-3 lg:col-span-8">
        {#each data.events as ev}
          <div class="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#E5F5FB] bg-[#F2FAFD] p-4">
            <div>
              <span class="text-xs font-bold uppercase text-[#0097D7]">{ev.month_label} · {ev.category}</span>
              <p class="font-semibold text-[#130F2D]">{ev.title}</p>
              <p class="text-xs text-[#4E4B62]">{ev.venue} · {ev.registration_count ?? 0} / {ev.capacity} registered</p>
            </div>
            <div class="flex items-center gap-2">
              <button type="button" onclick={() => viewRegistrants(ev)} class="rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-[#1F4789] border border-[#E5F5FB]">
                Attendees ({ev.registration_count ?? 0})
              </button>
              <button type="button" onclick={() => deleteEvent(ev.id)} class="rounded-lg p-2 text-red-600 hover:bg-red-50" title="Delete event">
                <Trash2 class="h-4 w-4" />
              </button>
            </div>
          </div>
        {/each}
      </div>
    </div>
  {:else if tab === 'projects'}
    <div class="mt-8 grid gap-8 lg:grid-cols-12">
      <form onsubmit={createProject} class="rounded-2xl border border-[#E5F5FB] bg-white p-6 space-y-3 lg:col-span-4">
        <h2 class="text-base font-semibold text-[#130F2D]">Add Chapter Project</h2>
        <input type="text" required bind:value={prTitle} placeholder="Project Title" class="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" />
        <input type="text" bind:value={prLabel} placeholder="Category Label" class="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" />
        <select bind:value={prArea} class="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm">
          <option>Community Impact</option>
          <option>Leadership Development</option>
          <option>Business &amp; Entrepreneurship</option>
          <option>International Cooperation</option>
        </select>
        <input type="text" bind:value={prLead} placeholder="Project Lead" class="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" />
        <input type="text" bind:value={prImpact} placeholder="Impact Metric" class="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" />
        <textarea required rows="3" bind:value={prSummary} placeholder="Summary" class="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"></textarea>
        <button type="submit" class="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#0097D7] px-4 py-2.5 text-sm font-semibold text-white">
          <Plus class="h-4 w-4" /> Add Project
        </button>
      </form>

      <div class="space-y-3 lg:col-span-8">
        {#each data.projects as pr}
          <div class="flex items-center justify-between gap-4 rounded-xl border border-[#E5F5FB] bg-[#F2FAFD] p-4">
            <div>
              <span class="text-xs font-bold uppercase text-[#0097D7]">{pr.opportunity_area} · Lead: {pr.lead_name}</span>
              <p class="font-semibold text-[#130F2D]">{pr.title}</p>
              <p class="text-xs text-[#4E4B62]">{pr.impact_metric} · {pr.team_count ?? 0} volunteers</p>
            </div>
            <button type="button" onclick={() => deleteProject(pr.id)} class="rounded-lg p-2 text-red-600 hover:bg-red-50">
              <Trash2 class="h-4 w-4" />
            </button>
          </div>
        {/each}
      </div>
    </div>
  {:else if tab === 'news'}
    <div class="mt-8 grid gap-8 lg:grid-cols-12">
      <form onsubmit={createNews} class="rounded-2xl border border-[#E5F5FB] bg-white p-6 space-y-3 lg:col-span-4">
        <h2 class="text-base font-semibold text-[#130F2D]">Publish Chapter News</h2>
        <input type="text" required bind:value={nwTitle} placeholder="Headline" class="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" />
        <select bind:value={nwCategory} class="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm">
          <option>Chapter News</option>
          <option>Partnerships</option>
          <option>Leadership</option>
          <option>Member Spotlight</option>
        </select>
        <textarea required rows="4" bind:value={nwExcerpt} placeholder="Story summary & body..." class="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"></textarea>
        <button type="submit" class="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#0097D7] px-4 py-2.5 text-sm font-semibold text-white">
          <Plus class="h-4 w-4" /> Publish Story
        </button>
      </form>

      <div class="space-y-3 lg:col-span-8">
        {#each data.posts as post}
          <div class="flex items-center justify-between gap-4 rounded-xl border border-[#E5F5FB] bg-[#F2FAFD] p-4">
            <div>
              <span class="text-xs font-bold uppercase text-[#0097D7]">{post.category} · {post.published_date}</span>
              <p class="font-semibold text-[#130F2D]">{post.title}</p>
              <p class="text-xs text-[#4E4B62]">By {post.author_name}</p>
            </div>
            <button type="button" onclick={() => deleteNews(post.id)} class="rounded-lg p-2 text-red-600 hover:bg-red-50">
              <Trash2 class="h-4 w-4" />
            </button>
          </div>
        {/each}
      </div>
    </div>
  {:else if tab === 'members'}
    <div class="mt-8 space-y-8">
      <div class="rounded-2xl border border-[#E5F5FB] bg-white p-6">
        <h2 class="text-lg font-semibold text-[#130F2D]">Member Roster &amp; Board Role Governance</h2>
        <div class="mt-4 overflow-x-auto">
          <table class="w-full text-left text-sm">
            <thead class="border-b border-[#E5F5FB] text-xs uppercase text-[#4E4B62]">
              <tr>
                <th class="py-3 pr-4">Member</th>
                <th class="py-3 pr-4">Status</th>
                <th class="py-3 pr-4">Role</th>
                <th class="py-3 pr-4">Board Title</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-[#E5F5FB]">
              {#each data.members as m}
                <tr>
                  <td class="py-3 pr-4">
                    <p class="font-semibold text-[#130F2D]">{m.first_name} {m.last_name}</p>
                    <p class="text-xs text-[#4E4B62]">{m.member_code} · {m.email}</p>
                  </td>
                  <td class="py-3 pr-4">
                    <select
                      value={m.membership_status}
                      onchange={(e) => updateMember(m.id, { membership_status: (e.currentTarget as HTMLSelectElement).value })}
                      class="rounded border border-slate-200 px-2 py-1 text-xs"
                    >
                      <option value="active">active</option>
                      <option value="pending">pending</option>
                      <option value="senator">senator</option>
                      <option value="alumni">alumni</option>
                    </select>
                  </td>
                  <td class="py-3 pr-4">
                    <select
                      value={m.role}
                      onchange={(e) => updateMember(m.id, { role: (e.currentTarget as HTMLSelectElement).value })}
                      class="rounded border border-slate-200 px-2 py-1 text-xs"
                    >
                      <option value="member">member</option>
                      <option value="board">board</option>
                      <option value="admin">admin</option>
                    </select>
                  </td>
                  <td class="py-3 pr-4">
                    <input
                      type="text"
                      value={m.board_title ?? ''}
                      onblur={(e) => updateMember(m.id, { board_title: (e.currentTarget as HTMLInputElement).value })}
                      placeholder="None"
                      class="w-48 rounded border border-slate-200 px-2 py-1 text-xs"
                    />
                  </td>
                </tr>
              {/each}
            </tbody>
          </table>
        </div>
      </div>

      <div class="grid gap-8 lg:grid-cols-12">
        <div class="rounded-2xl border border-[#E5F5FB] bg-white p-6 lg:col-span-7">
          <h3 class="text-base font-semibold text-[#130F2D]">Training Verification Queue</h3>
          <div class="mt-4 space-y-2.5">
            {#each data.trainings as tr}
              <div class="flex items-center justify-between rounded-xl bg-[#F2FAFD] p-3 text-xs">
                <div>
                  <p class="font-semibold text-[#130F2D]">{tr.first_name} {tr.last_name} — {tr.course_name}</p>
                  <p class="text-[#4E4B62]">{tr.track} · {tr.hours} hrs · {tr.completed_date}</p>
                </div>
                {#if tr.status !== 'verified'}
                  <button type="button" onclick={() => verifyTraining(tr.id)} class="rounded-lg bg-[#0097D7] px-3 py-1.5 font-semibold text-white">
                    Verify
                  </button>
                {:else}
                  <span class="font-bold text-[#1F4789]">Verified</span>
                {/if}
              </div>
            {/each}
          </div>
        </div>

        <form onsubmit={addAdminTraining} class="rounded-2xl border border-[#E5F5FB] bg-white p-6 space-y-3 lg:col-span-5">
          <h3 class="text-base font-semibold text-[#130F2D]">Award Verified Training Hours</h3>
          <select bind:value={trUserId} class="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm">
            {#each data.members as m}
              <option value={m.id}>{m.first_name} {m.last_name} ({m.member_code})</option>
            {/each}
          </select>
          <input type="text" required bind:value={trCourse} placeholder="Course Name (e.g. JCI Discover)" class="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" />
          <input type="number" step="0.5" min="0.5" bind:value={trHours} class="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" />
          <button type="submit" class="w-full rounded-lg bg-[#0097D7] px-4 py-2.5 text-sm font-semibold text-white">
            Record Verified Hours
          </button>
        </form>
      </div>
    </div>
  {:else if tab === 'gallery'}
    <div class="mt-8 grid gap-8 lg:grid-cols-12">
      <form onsubmit={addGallery} class="rounded-2xl border border-[#E5F5FB] bg-white p-6 space-y-3 lg:col-span-4">
        <h2 class="text-base font-semibold text-[#130F2D]">Add Gallery Moment</h2>
        <input type="text" required bind:value={glTitle} placeholder="Photo Title" class="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" />
        <input type="text" bind:value={glCategory} placeholder="Category" class="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" />
        <select bind:value={glImage} class="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm">
          <option value="/images/hero-leadership.jpg">Leadership Session</option>
          <option value="/images/project-community.jpg">Community Library</option>
          <option value="/images/project-entrepreneurship.jpg">Entrepreneurship Pitch</option>
          <option value="/images/project-wellness.jpg">Ukuvuleka Wellness</option>
          <option value="/images/project-podcast.jpg">Becoming Podcast</option>
        </select>
        <textarea required rows="3" bind:value={glCaption} placeholder="Caption" class="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"></textarea>
        <button type="submit" class="w-full rounded-lg bg-[#0097D7] px-4 py-2.5 text-sm font-semibold text-white">Add to Gallery</button>
      </form>

      <div class="grid gap-4 sm:grid-cols-2 lg:col-span-8">
        {#each data.gallery as item}
          <div class="overflow-hidden rounded-xl border border-[#E5F5FB] bg-[#F2FAFD]">
            <img src={item.image_url} alt={item.title} class="h-36 w-full object-cover" />
            <div class="flex items-center justify-between p-4">
              <div>
                <p class="text-sm font-semibold text-[#130F2D]">{item.title}</p>
                <p class="text-xs text-[#4E4B62]">{item.category}</p>
              </div>
              <button type="button" onclick={() => deleteGallery(item.id)} class="rounded p-1.5 text-red-600 hover:bg-red-50">
                <Trash2 class="h-4 w-4" />
              </button>
            </div>
          </div>
        {/each}
      </div>
    </div>
  {:else if tab === 'inbox'}
    <div class="mt-8 grid gap-8 lg:grid-cols-12">
      <div class="space-y-3 lg:col-span-8">
        <h2 class="text-lg font-semibold text-[#130F2D]">Contact Submissions</h2>
        {#each data.contacts as c}
          <div class="rounded-xl border border-[#E5F5FB] bg-[#F2FAFD] p-5">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span class="rounded bg-white px-2 py-0.5 text-[11px] font-bold text-[#0097D7]">{c.inquiry_type}</span>
                <span class="ml-2 font-semibold text-[#130F2D]">{c.subject}</span>
              </div>
              <select
                value={c.status}
                onchange={(e) => updateContactStatus(c.id, (e.currentTarget as HTMLSelectElement).value)}
                class="rounded border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold"
              >
                <option value="new">new</option>
                <option value="in_review">in_review</option>
                <option value="resolved">resolved</option>
              </select>
            </div>
            <p class="mt-2 text-xs text-[#4E4B62]">From: {c.full_name} ({c.email})</p>
            <p class="mt-2 text-sm text-[#130F2D]">{c.message}</p>
          </div>
        {/each}
      </div>

      <div class="rounded-2xl border border-[#E5F5FB] bg-white p-6 lg:col-span-4">
        <h2 class="text-lg font-semibold text-[#130F2D]">Newsletter Subscribers ({data.subscribers.length})</h2>
        <ul class="mt-4 space-y-2 text-sm text-[#4E4B62]">
          {#each data.subscribers as sub}
            <li class="rounded-lg bg-[#F2FAFD] px-3 py-2">{sub.email}</li>
          {/each}
        </ul>
      </div>
    </div>
  {/if}
</section>

{#if attendeeModalTitle}
  <div class="fixed inset-0 z-50 flex items-center justify-center bg-[#130F2D]/70 p-4">
    <div class="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">
      <div class="flex items-center justify-between">
        <h3 class="text-lg font-semibold text-[#130F2D]">Registrants: {attendeeModalTitle}</h3>
        <button type="button" onclick={() => (attendeeModalTitle = '')} class="text-sm font-semibold text-[#0097D7]">Close</button>
      </div>
      <div class="mt-4 space-y-2 max-h-80 overflow-y-auto">
        {#if attendees.length === 0}
          <p class="text-sm text-[#4E4B62]">No registrations yet.</p>
        {:else}
          {#each attendees as a}
            <div class="flex items-center justify-between rounded-lg bg-[#F2FAFD] p-3 text-xs">
              <div>
                <p class="font-semibold text-[#130F2D]">{a.attendee_name}</p>
                <p class="text-[#4E4B62]">{a.attendee_email} {a.attendee_phone ? `· ${a.attendee_phone}` : ''}</p>
              </div>
              <span class="rounded bg-white px-2 py-0.5 font-semibold capitalize text-[#1F4789]">{a.attendance_status}</span>
            </div>
          {/each}
        {/if}
      </div>
    </div>
  </div>
{/if}
