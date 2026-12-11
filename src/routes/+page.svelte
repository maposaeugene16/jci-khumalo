<script lang="ts">
  import { ArrowUpRight, Compass, Users, Briefcase, Globe2, Calendar, MapPin } from 'lucide-svelte';
  import JciRipple from '$lib/components/JciRipple.svelte';

  let { data } = $props();

  const opportunityAreas = [
    {
      title: 'Leadership Development',
      icon: Compass,
      accent: 'bg-[#0097D7] text-white',
      desc: 'Practical training, board service, public speaking, mentorship, and one-year leadership roles that help members grow by doing.',
    },
    {
      title: 'Community Impact',
      icon: Users,
      accent: 'bg-[#57BCBC] text-[#130F2D]',
      desc: 'Projects that respond to local needs across Bulawayo in literacy, mental wellness, youth development, and sustainable action.',
    },
    {
      title: 'Business & Entrepreneurship',
      icon: Briefcase,
      accent: 'bg-[#1F4789] text-white',
      desc: 'Spaces for young professionals and founders to connect, learn, pitch, partner, and build resilient enterprises.',
    },
    {
      title: 'International Cooperation',
      icon: Globe2,
      accent: 'bg-[#130F2D] text-white',
      desc: 'A bridge from Bulawayo into the wider JCI network, creating friendships, twinning exchanges, conferences, and shared action.',
    },
  ];
</script>

<svelte:head>
  <title>JCI Khumalo | Young Active Citizens in Bulawayo, Zimbabwe</title>
</svelte:head>

<!-- Hero Section: JCI Black (#130F2D) + JCI Ripple Motif (Brand Guidelines v1.4) -->
<section class="relative overflow-hidden bg-[#130F2D] text-white">
  <div class="pointer-events-none absolute -right-40 -top-36 h-[680px] w-[680px] opacity-40">
    <JciRipple tone="dark" />
  </div>

  <div class="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-24">
    <div class="lg:col-span-7">
      <div class="inline-flex items-center gap-2 rounded-full border border-[#0097D7]/40 bg-[#1F4789]/40 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-[#57BCBC]">
        <span class="h-2 w-2 rounded-full bg-[#EFC40F]"></span>
        JCI Khumalo · Bulawayo · 2026
      </div>

      <h1 class="mt-6 text-4xl font-normal leading-[1.15] tracking-tight text-white sm:text-5xl lg:text-6xl">
        Own Your Climb.<br />
        <span class="font-bold text-[#0097D7]">Become the Change.</span>
      </h1>

      <p class="mt-6 max-w-2xl text-lg font-light leading-relaxed text-white/85">
        One chapter. One city. Limitless potential for growth, ethical leadership, and measurable
        impact across Bulawayo — uniting young active citizens aged 18–40 under JCI’s 2026 call to
        <span class="font-medium text-white">Lead. Connect. Evolve.</span>
      </p>

      <div class="mt-8 flex flex-wrap items-center gap-4">
        <a
          href="/sign-up"
          class="inline-flex items-center gap-2 rounded-lg bg-[#0097D7] px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#0097D7]/25 transition-colors hover:bg-[#57BCBC] hover:text-[#130F2D]"
        >
          Become a Member
          <ArrowUpRight class="h-4 w-4" />
        </a>
        <a
          href="/what-we-do"
          class="inline-flex items-center gap-2 rounded-lg border border-white/25 bg-white/5 px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:border-[#0097D7] hover:bg-white/10"
        >
          Explore What We Do
        </a>
      </div>
    </div>

    <div class="lg:col-span-5">
      <div class="relative overflow-hidden rounded-2xl border border-white/15 bg-[#1F4789]/30 p-2 shadow-2xl">
        <img
          src="/images/hero-leadership.jpg"
          alt="JCI Khumalo young leaders collaborating in Bulawayo"
          class="h-[340px] w-full rounded-xl object-cover sm:h-[400px]"
        />
        <div class="mt-3 flex items-center justify-between rounded-xl bg-[#130F2D]/90 px-4 py-3 text-xs text-white/85">
          <span>2026 Theme: <strong class="text-[#57BCBC]">Lead. Connect. Evolve.</strong></span>
          <span class="rounded bg-[#EFC40F] px-2 py-0.5 font-bold text-[#130F2D]">Bulawayo, ZW</span>
        </div>
      </div>
    </div>
  </div>
</section>

<!-- Impact Counters -->
<section class="border-b border-[#E5F5FB] bg-[#F2FAFD]">
  <div class="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-10 sm:px-6 lg:grid-cols-4 lg:px-8">
    <div class="rounded-2xl bg-white p-6 shadow-xs border border-[#E5F5FB]">
      <p class="text-3xl font-bold text-[#0097D7]">{data.stats.countries}</p>
      <p class="mt-1 text-sm font-medium text-[#130F2D]">Countries in the JCI Movement</p>
    </div>
    <div class="rounded-2xl bg-white p-6 shadow-xs border border-[#E5F5FB]">
      <p class="text-3xl font-bold text-[#0097D7]">{data.stats.communities}</p>
      <p class="mt-1 text-sm font-medium text-[#130F2D]">Communities Connected Globally</p>
    </div>
    <div class="rounded-2xl bg-white p-6 shadow-xs border border-[#E5F5FB]">
      <p class="text-3xl font-bold text-[#1F4789]">{data.stats.areasOfOpportunity}</p>
      <p class="mt-1 text-sm font-medium text-[#130F2D]">Areas of Opportunity</p>
    </div>
    <div class="rounded-2xl bg-white p-6 shadow-xs border border-[#E5F5FB]">
      <p class="text-3xl font-bold text-[#130F2D]">{data.stats.activeMembers}</p>
      <p class="mt-1 text-sm font-medium text-[#130F2D]">Active Khumalo Leaders &amp; Board</p>
    </div>
  </div>
</section>

<!-- Four Areas of Opportunity -->
<section class="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
  <div class="max-w-2xl">
    <p class="text-xs font-bold uppercase tracking-widest text-[#0097D7]">Built for Purpose</p>
    <h2 class="mt-2 text-3xl font-normal text-[#130F2D] sm:text-4xl">
      Four Areas of Opportunity, One Local Chapter.
    </h2>
    <p class="mt-3 text-base text-[#4E4B62]">
      Developing leaders for a changing world through hands-on project execution, civic duty, and enterprise.
    </p>
  </div>

  <div class="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
    {#each opportunityAreas as area}
      {@const Icon = area.icon}
      <div class="flex flex-col rounded-2xl border border-[#E5F5FB] bg-[#F2FAFD] p-6 transition-all hover:-translate-y-0.5 hover:border-[#0097D7]/40 hover:shadow-md">
        <div class={`inline-flex h-11 w-11 items-center justify-center rounded-xl ${area.accent}`}>
          <Icon class="h-5 w-5" />
        </div>
        <h3 class="mt-5 text-lg font-semibold text-[#130F2D]">{area.title}</h3>
        <p class="mt-2.5 text-sm leading-relaxed text-[#4E4B62]">{area.desc}</p>
      </div>
    {/each}
  </div>
</section>

<!-- Upcoming Chapter Moments (Events) -->
<section class="bg-[#F2FAFD] py-20">
  <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
    <div class="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div>
        <p class="text-xs font-bold uppercase tracking-widest text-[#0097D7]">Meet. Learn. Elevate.</p>
        <h2 class="mt-2 text-3xl font-normal text-[#130F2D] sm:text-4xl">Upcoming Chapter Moments</h2>
      </div>
      <a
        href="/events"
        class="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0097D7] hover:text-[#1F4789]"
      >
        View All Events
        <ArrowUpRight class="h-4 w-4" />
      </a>
    </div>

    <div class="mt-10 grid gap-6 md:grid-cols-3">
      {#each data.events as event}
        <article class="group flex flex-col overflow-hidden rounded-2xl border border-[#E5F5FB] bg-white shadow-xs transition-all hover:shadow-md">
          <div class="relative h-48 overflow-hidden">
            <img
              src={event.image_url}
              alt={event.title}
              class="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
            <span class="absolute left-4 top-4 rounded-full bg-[#130F2D]/90 px-3 py-1 text-xs font-semibold text-white">
              {event.category}
            </span>
          </div>
          <div class="flex flex-1 flex-col p-6">
            <p class="text-xs font-bold uppercase tracking-wider text-[#0097D7]">{event.month_label}</p>
            <h3 class="mt-2 text-lg font-semibold text-[#130F2D]">{event.title}</h3>
            <p class="mt-2 flex-1 text-sm leading-relaxed text-[#4E4B62]">{event.summary}</p>
            <div class="mt-4 space-y-1.5 border-t border-[#E5F5FB] pt-4 text-xs text-[#4E4B62]">
              <div class="flex items-center gap-1.5">
                <Calendar class="h-3.5 w-3.5 text-[#0097D7]" />
                <span>{event.event_date} · {event.start_time}</span>
              </div>
              <div class="flex items-center gap-1.5">
                <MapPin class="h-3.5 w-3.5 text-[#0097D7]" />
                <span>{event.venue}</span>
              </div>
            </div>
            <a
              href={`/events?event=${event.slug}`}
              class="mt-5 inline-flex items-center justify-center rounded-lg bg-[#F2FAFD] px-4 py-2 text-sm font-semibold text-[#0097D7] transition-colors hover:bg-[#0097D7] hover:text-white"
            >
              Details &amp; RSVP
            </a>
          </div>
        </article>
      {/each}
    </div>
  </div>
</section>

<!-- Impact in Action (Projects — Golf 2027 excluded) -->
<section class="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
  <div class="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
    <div class="max-w-2xl">
      <p class="text-xs font-bold uppercase tracking-widest text-[#0097D7]">Impact in Action</p>
      <h2 class="mt-2 text-3xl font-normal text-[#130F2D] sm:text-4xl">
        Projects Shaped by Local Needs.
      </h2>
      <p class="mt-3 text-base text-[#4E4B62]">
        From community literacy and mental wellness indabas to youth public speaking and Bulawayo
        enterprise clinics, our initiatives turn intentions into measurable impact.
      </p>
    </div>
    <a
      href="/our-projects"
      class="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0097D7] hover:text-[#1F4789]"
    >
      Explore Our Projects
      <ArrowUpRight class="h-4 w-4" />
    </a>
  </div>

  <div class="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
    {#each data.projects as project}
      <article class="flex flex-col overflow-hidden rounded-2xl border border-[#E5F5FB] bg-[#F2FAFD] transition-all hover:border-[#0097D7]/40 hover:shadow-md">
        <img src={project.image_url} alt={project.title} class="h-44 w-full object-cover" />
        <div class="flex flex-1 flex-col p-5">
          <span class="text-xs font-bold uppercase tracking-wider text-[#0097D7]">
            {project.category_label}
          </span>
          <h3 class="mt-1.5 text-base font-semibold text-[#130F2D]">{project.title}</h3>
          <p class="mt-2 flex-1 text-sm text-[#4E4B62]">{project.summary}</p>
          <p class="mt-4 rounded-lg bg-white px-3 py-2 text-xs font-semibold text-[#1F4789]">
            {project.impact_metric}
          </p>
        </div>
      </article>
    {/each}
  </div>
</section>

<!-- Latest News -->
<section class="bg-[#F2FAFD] py-20">
  <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
    <div class="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div>
        <p class="text-xs font-bold uppercase tracking-widest text-[#0097D7]">Latest from JCI Khumalo</p>
        <h2 class="mt-2 text-3xl font-normal text-[#130F2D] sm:text-4xl">Chapter News and Stories</h2>
      </div>
      <a
        href="/news"
        class="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0097D7] hover:text-[#1F4789]"
      >
        View All News
        <ArrowUpRight class="h-4 w-4" />
      </a>
    </div>

    <div class="mt-10 grid gap-6 md:grid-cols-3">
      {#each data.news as post}
        <article class="flex flex-col overflow-hidden rounded-2xl border border-[#E5F5FB] bg-white">
          <img src={post.image_url} alt={post.title} class="h-48 w-full object-cover" />
          <div class="flex flex-1 flex-col p-6">
            <div class="flex items-center justify-between text-xs">
              <span class="font-bold uppercase tracking-wider text-[#0097D7]">{post.category}</span>
              <span class="text-[#4E4B62]">{post.published_date}</span>
            </div>
            <h3 class="mt-2 text-lg font-semibold text-[#130F2D]">{post.title}</h3>
            <p class="mt-2 flex-1 text-sm leading-relaxed text-[#4E4B62]">{post.excerpt}</p>
            <a href={`/news?article=${post.slug}`} class="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-[#1F4789] hover:text-[#0097D7]">
              Read Story <ArrowUpRight class="h-4 w-4" />
            </a>
          </div>
        </article>
      {/each}
    </div>
  </div>
</section>

<!-- Join Us CTA Banner (JCI Blue #0097D7 with dark ripple per Brand Guide v1.4 p.18/29) -->
<section class="relative overflow-hidden bg-[#0097D7] text-white">
  <div class="pointer-events-none absolute -right-44 -bottom-44 h-[520px] w-[520px] opacity-35">
    <JciRipple tone="blue" />
  </div>
  <div class="relative mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 px-4 py-16 sm:px-6 lg:flex-row lg:items-center lg:px-8">
    <div class="max-w-2xl">
      <p class="text-xs font-bold uppercase tracking-widest text-[#130F2D]">Join Us</p>
      <h2 class="mt-2 text-3xl font-normal text-white sm:text-4xl">
        Ready to Lead? Your Chapter Is Waiting.
      </h2>
      <p class="mt-3 text-base text-white/95">
        Connect with a community of young leaders aged 18–40 committed to making Bulawayo — and the
        world — a better place through action, training, and lifelong fellowship.
      </p>
    </div>
    <div class="flex flex-wrap gap-3">
      <a
        href="/sign-up"
        class="rounded-lg bg-[#130F2D] px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#1F4789]"
      >
        Apply for Membership
      </a>
      <a
        href="/who-we-are"
        class="rounded-lg bg-white px-6 py-3.5 text-sm font-semibold text-[#130F2D] transition-colors hover:bg-[#E5F5FB]"
      >
        Learn More
      </a>
    </div>
  </div>
</section>

<!-- Life at JCI Khumalo (Gallery Preview) -->
<section class="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
  <div class="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
    <div>
      <p class="text-xs font-bold uppercase tracking-widest text-[#0097D7]">Life at JCI Khumalo</p>
      <h2 class="mt-2 text-3xl font-normal text-[#130F2D] sm:text-4xl">Chapter Moments</h2>
    </div>
    <a
      href="/our-gallery"
      class="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0097D7] hover:text-[#1F4789]"
    >
      View Gallery
      <ArrowUpRight class="h-4 w-4" />
    </a>
  </div>

  <div class="mt-10 grid grid-cols-2 gap-4 md:grid-cols-4">
    {#each data.gallery as item}
      <a href="/our-gallery" class="group relative overflow-hidden rounded-2xl">
        <img
          src={item.image_url}
          alt={item.title}
          class="h-52 w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <div class="absolute inset-0 flex items-end bg-gradient-to-t from-[#130F2D]/85 via-transparent p-4 opacity-90">
          <div>
            <p class="text-[11px] font-bold uppercase tracking-wider text-[#57BCBC]">{item.category}</p>
            <p class="text-sm font-semibold text-white">{item.title}</p>
          </div>
        </div>
      </a>
    {/each}
  </div>
</section>
