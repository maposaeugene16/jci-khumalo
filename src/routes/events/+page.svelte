<script lang="ts">
  import { page } from '$app/state';
  import { Calendar, MapPin, Users, Search, X, CheckCircle2 } from 'lucide-svelte';
  import JciRipple from '$lib/components/JciRipple.svelte';
  import type { ChapterEvent } from '$lib/types';

  let { data } = $props();

  let events = $state<ChapterEvent[]>([]);
  $effect(() => {
    events = data.events;
    const slug = page.url.searchParams.get('event');
    if (slug && !selectedEvent) {
      const match = data.events.find((e) => e.slug === slug);
      if (match) selectedEvent = match;
    }
  });

  let activeCategory = $state('All');
  let searchQuery = $state('');
  let selectedEvent = $state<ChapterEvent | null>(null);

  let guestName = $state('');
  let guestEmail = $state('');
  let guestPhone = $state('');
  let rsvpBusy = $state(false);
  let rsvpMsg = $state('');
  let rsvpErr = $state('');

  const categories = ['All', 'Training', 'Upcoming', 'Networking', 'Community'];

  const filteredEvents = $derived(
    events.filter((ev) => {
      const matchCat = activeCategory === 'All' || ev.category === activeCategory;
      const q = searchQuery.trim().toLowerCase();
      const matchSearch =
        !q ||
        ev.title.toLowerCase().includes(q) ||
        ev.venue.toLowerCase().includes(q) ||
        ev.opportunity_area.toLowerCase().includes(q);
      return matchCat && matchSearch;
    })
  );

  function openModal(ev: ChapterEvent) {
    selectedEvent = ev;
    rsvpMsg = '';
    rsvpErr = '';
  }

  async function refreshEvents() {
    const res = await fetch('/api/events');
    if (res.ok) {
      const json = await res.json();
      events = json.events;
      if (selectedEvent) {
        selectedEvent = events.find((e) => e.id === selectedEvent?.id) ?? null;
      }
    }
  }

  async function handleRegister(e: SubmitEvent) {
    e.preventDefault();
    if (!selectedEvent) return;
    rsvpBusy = true;
    rsvpMsg = '';
    rsvpErr = '';
    try {
      const res = await fetch(`/api/events/${selectedEvent.id}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          attendee_name: guestName,
          attendee_email: guestEmail,
          attendee_phone: guestPhone,
        }),
      });
      const out = await res.json();
      if (!res.ok) {
        rsvpErr = out.error || 'Could not complete registration.';
      } else {
        rsvpMsg = out.message;
        guestName = '';
        guestEmail = '';
        guestPhone = '';
        await refreshEvents();
      }
    } catch {
      rsvpErr = 'Network error. Please try again.';
    } finally {
      rsvpBusy = false;
    }
  }

  async function handleCancel(eventId: number) {
    rsvpBusy = true;
    rsvpMsg = '';
    rsvpErr = '';
    try {
      const res = await fetch(`/api/events/${eventId}/register`, { method: 'DELETE' });
      const out = await res.json();
      if (!res.ok) {
        rsvpErr = out.error || 'Could not cancel registration.';
      } else {
        rsvpMsg = out.message;
        await refreshEvents();
      }
    } finally {
      rsvpBusy = false;
    }
  }
</script>

<svelte:head>
  <title>Events | JCI Khumalo</title>
</svelte:head>

<section class="relative overflow-hidden bg-[#130F2D] py-16 text-white">
  <div class="pointer-events-none absolute -right-32 -top-32 h-[420px] w-[420px] opacity-35">
    <JciRipple tone="dark" />
  </div>
  <div class="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
    <p class="text-xs font-bold uppercase tracking-widest text-[#57BCBC]">Events</p>
    <h1 class="mt-2 text-4xl font-normal text-white sm:text-5xl">Meet, Learn, and Elevate.</h1>
    <p class="mt-4 max-w-2xl text-base text-white/80">
      Training sessions, orientation nights, enterprise dinners, and wellness roundtables helping
      JCI Khumalo members build confidence and practical leadership skills in Bulawayo.
    </p>
  </div>
</section>

<section class="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
  <!-- Filters & Search -->
  <div class="flex flex-col justify-between gap-4 border-b border-[#E5F5FB] pb-6 md:flex-row md:items-center">
    <div class="flex flex-wrap gap-2">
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

    <div class="relative w-full md:w-72">
      <Search class="absolute left-3.5 top-3 h-4 w-4 text-[#4E4B62]" />
      <input
        type="search"
        bind:value={searchQuery}
        placeholder="Search events or venues..."
        class="w-full rounded-lg border border-slate-200 pl-10 pr-4 py-2 text-sm focus:border-[#0097D7] focus:outline-none"
      />
    </div>
  </div>

  <!-- Events Grid -->
  <div class="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
    {#each filteredEvents as ev}
      <article class="flex flex-col overflow-hidden rounded-2xl border border-[#E5F5FB] bg-white shadow-xs transition-all hover:shadow-md">
        <div class="relative h-48">
          <img src={ev.image_url} alt={ev.title} class="h-full w-full object-cover" />
          <span class="absolute left-4 top-4 rounded-full bg-[#130F2D]/90 px-3 py-1 text-xs font-semibold text-white">
            {ev.category}
          </span>
          {#if ev.is_registered}
            <span class="absolute right-4 top-4 rounded-full bg-[#57BCBC] px-3 py-1 text-xs font-bold text-[#130F2D]">
              Registered
            </span>
          {/if}
        </div>
        <div class="flex flex-1 flex-col p-6">
          <div class="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[#0097D7]">
            <span>{ev.month_label}</span>
            <span class="text-[#1F4789]">{ev.opportunity_area}</span>
          </div>
          <h2 class="mt-2 text-lg font-semibold text-[#130F2D]">{ev.title}</h2>
          <p class="mt-2 flex-1 text-sm text-[#4E4B62]">{ev.summary}</p>
          <div class="mt-4 space-y-1.5 border-t border-[#E5F5FB] pt-4 text-xs text-[#4E4B62]">
            <div class="flex items-center gap-1.5">
              <Calendar class="h-3.5 w-3.5 text-[#0097D7]" />
              <span>{ev.event_date} · {ev.start_time}</span>
            </div>
            <div class="flex items-center gap-1.5">
              <MapPin class="h-3.5 w-3.5 text-[#0097D7]" />
              <span>{ev.venue}</span>
            </div>
            <div class="flex items-center gap-1.5">
              <Users class="h-3.5 w-3.5 text-[#0097D7]" />
              <span>{ev.registration_count ?? 0} / {ev.capacity} seats filled</span>
            </div>
          </div>

          <button
            type="button"
            onclick={() => openModal(ev)}
            class="mt-5 rounded-lg bg-[#0097D7] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1F4789]"
          >
            {ev.is_registered ? 'Manage Registration' : 'View Details & RSVP'}
          </button>
        </div>
      </article>
    {/each}
  </div>
</section>

<!-- Event Detail & Registration Modal -->
{#if selectedEvent}
  <div class="fixed inset-0 z-50 flex items-center justify-center bg-[#130F2D]/70 p-4 backdrop-blur-xs">
    <div class="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl sm:p-8">
      <div class="flex items-start justify-between gap-4">
        <div>
          <span class="rounded-full bg-[#E5F5FB] px-3 py-1 text-xs font-bold text-[#0097D7]">
            {selectedEvent.category} · {selectedEvent.month_label}
          </span>
          <h2 class="mt-3 text-2xl font-semibold text-[#130F2D]">{selectedEvent.title}</h2>
        </div>
        <button
          type="button"
          onclick={() => (selectedEvent = null)}
          class="rounded-lg p-1.5 text-[#4E4B62] hover:bg-slate-100"
          aria-label="Close modal"
        >
          <X class="h-5 w-5" />
        </button>
      </div>

      <img
        src={selectedEvent.image_url}
        alt={selectedEvent.title}
        class="mt-5 h-52 w-full rounded-xl object-cover"
      />

      <p class="mt-5 text-sm leading-relaxed text-[#4E4B62]">{selectedEvent.description}</p>

      <div class="mt-5 grid gap-3 rounded-xl bg-[#F2FAFD] p-4 text-xs text-[#130F2D] sm:grid-cols-3">
        <div><strong>Date:</strong> {selectedEvent.event_date}</div>
        <div><strong>Time:</strong> {selectedEvent.start_time}</div>
        <div><strong>Venue:</strong> {selectedEvent.venue}</div>
      </div>

      {#if rsvpMsg}
        <div class="mt-4 flex items-center gap-2 rounded-xl border border-[#57BCBC] bg-[#F2FAFD] p-3.5 text-sm font-medium text-[#130F2D]">
          <CheckCircle2 class="h-5 w-5 text-[#0097D7]" />
          <span>{rsvpMsg}</span>
        </div>
      {/if}
      {#if rsvpErr}
        <div class="mt-4 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-700">
          {rsvpErr}
        </div>
      {/if}

      <div class="mt-6 border-t border-[#E5F5FB] pt-5">
        {#if data.user}
          {#if selectedEvent.is_registered}
            <div class="flex flex-wrap items-center justify-between gap-4">
              <p class="text-sm font-medium text-[#1F4789]">
                You are registered as <strong>{data.user.first_name} {data.user.last_name}</strong>.
              </p>
              <button
                type="button"
                disabled={rsvpBusy}
                onclick={() => selectedEvent && handleCancel(selectedEvent.id)}
                class="rounded-lg border border-red-300 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-50"
              >
                Cancel RSVP
              </button>
            </div>
          {:else}
            <form onsubmit={handleRegister} class="flex flex-wrap items-center justify-between gap-4">
              <p class="text-sm text-[#4E4B62]">
                Reserve your seat as <strong>{data.user.first_name} {data.user.last_name}</strong> ({data.user.email}).
              </p>
              <button
                type="submit"
                disabled={rsvpBusy}
                class="rounded-lg bg-[#0097D7] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1F4789]"
              >
                {rsvpBusy ? 'Registering...' : 'Confirm RSVP'}
              </button>
            </form>
          {/if}
        {:else}
          <form onsubmit={handleRegister} class="space-y-3">
            <h3 class="text-sm font-semibold text-[#130F2D]">Guest Event Registration</h3>
            <div class="grid gap-3 sm:grid-cols-3">
              <input
                type="text"
                required
                bind:value={guestName}
                placeholder="Full Name"
                class="rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#0097D7] focus:outline-none"
              />
              <input
                type="email"
                required
                bind:value={guestEmail}
                placeholder="Email Address"
                class="rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#0097D7] focus:outline-none"
              />
              <input
                type="tel"
                bind:value={guestPhone}
                placeholder="Phone (optional)"
                class="rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#0097D7] focus:outline-none"
              />
            </div>
            <div class="flex items-center justify-between pt-2">
              <a href="/login" class="text-xs font-semibold text-[#0097D7] hover:underline">
                Already a member? Sign in for 1-click RSVP
              </a>
              <button
                type="submit"
                disabled={rsvpBusy}
                class="rounded-lg bg-[#0097D7] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1F4789]"
              >
                {rsvpBusy ? 'Registering...' : 'Register Seat'}
              </button>
            </div>
          </form>
        {/if}
      </div>
    </div>
  </div>
{/if}
