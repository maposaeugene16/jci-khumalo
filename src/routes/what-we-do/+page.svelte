<script lang="ts">
  import { Compass, Users, Briefcase, Globe2, CheckCircle2, ArrowUpRight } from 'lucide-svelte';
  import JciRipple from '$lib/components/JciRipple.svelte';

  let { data } = $props();

  const pillars = [
    {
      title: 'Leadership Development',
      icon: Compass,
      desc: 'Practical training (JCI Discover, JCI Explore, Parliamentary Procedure), board service, public speaking, and mentorship.',
    },
    {
      title: 'Community Impact',
      icon: Users,
      desc: 'Sustainable grassroots initiatives addressing literacy, mental health (Ukuvuleka), and youth inclusion across Bulawayo.',
    },
    {
      title: 'Business & Entrepreneurship',
      icon: Briefcase,
      desc: 'JCI Biz roundtables, Creative Young Entrepreneur (CYE) pitch clinics, and founder networking across Matabeleland.',
    },
    {
      title: 'International Cooperation',
      icon: Globe2,
      desc: 'Bridging Bulawayo with JCI Africa & the Middle East (Area A) conferences, twinning chapters, and global exchanges.',
    },
  ];

  const actionFramework = [
    { step: '01', name: 'Analyze', detail: 'Assess genuine community needs in Bulawayo with local stakeholders.' },
    { step: '02', name: 'Develop', detail: 'Formulate sustainable solutions and clear measurable impact targets.' },
    { step: '03', name: 'Execute', detail: 'Mobilize chapter members, partners, and young citizens into action.' },
    { step: '04', name: 'Review', detail: 'Evaluate outcomes against JCI Standard Performance Indicators (SPI).' },
  ];
</script>

<svelte:head>
  <title>What We Do | JCI Khumalo</title>
</svelte:head>

<section class="relative overflow-hidden bg-[#130F2D] py-16 text-white sm:py-20">
  <div class="pointer-events-none absolute -right-32 -top-32 h-[420px] w-[420px] opacity-35">
    <JciRipple tone="dark" />
  </div>
  <div class="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
    <p class="text-xs font-bold uppercase tracking-widest text-[#57BCBC]">What We Do</p>
    <h1 class="mt-2 max-w-3xl text-4xl font-normal text-white sm:text-5xl">
      We Turn Leadership into Practical Action.
    </h1>
    <p class="mt-4 max-w-2xl text-base leading-relaxed text-white/80">
      Inspired by JCI’s global model, JCI Khumalo works through four opportunity areas — uniting
      a public chapter storefront with an integrated member portal and administrative back office.
    </p>
  </div>
</section>

<section class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
  <div class="grid gap-6 md:grid-cols-2">
    {#each pillars as p}
      {@const Icon = p.icon}
      <div class="rounded-2xl border border-[#E5F5FB] bg-[#F2FAFD] p-8">
        <div class="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[#0097D7] text-white">
          <Icon class="h-6 w-6" />
        </div>
        <h2 class="mt-4 text-xl font-semibold text-[#130F2D]">{p.title}</h2>
        <p class="mt-2 text-sm leading-relaxed text-[#4E4B62]">{p.desc}</p>
      </div>
    {/each}
  </div>
</section>

<!-- JCI Action Framework & Our Digital Model -->
<section class="bg-[#F2FAFD] py-16">
  <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
    <div class="grid gap-10 lg:grid-cols-12 lg:items-center">
      <div class="lg:col-span-5">
        <p class="text-xs font-bold uppercase tracking-widest text-[#0097D7]">Our Model</p>
        <h2 class="mt-2 text-3xl font-normal text-[#130F2D]">Learn by Leading. Grow by Serving.</h2>
        <p class="mt-4 text-base leading-relaxed text-[#4E4B62]">
          Our local chapter platform manages events, projects, member roles, training records,
          gallery media, news posts, and contact submissions in the Back Office while sharing our
          story outwardly.
        </p>
        <ul class="mt-6 space-y-2.5 text-sm text-[#130F2D]">
          <li class="flex items-center gap-2">
            <CheckCircle2 class="h-4 w-4 text-[#0097D7]" />
            <span>Live event RSVPs &amp; member training record tracking</span>
          </li>
          <li class="flex items-center gap-2">
            <CheckCircle2 class="h-4 w-4 text-[#0097D7]" />
            <span>JCI Standard Performance Indicator (SPI) chapter telemetry</span>
          </li>
          <li class="flex items-center gap-2">
            <CheckCircle2 class="h-4 w-4 text-[#0097D7]" />
            <span>Role-based governance for local board officers</span>
          </li>
        </ul>
        <div class="mt-7 flex gap-3">
          <a href="/login" class="rounded-lg bg-[#0097D7] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1F4789]">
            Member Portal
          </a>
          <a href="/our-projects" class="rounded-lg border border-[#0097D7] px-5 py-2.5 text-sm font-semibold text-[#0097D7] hover:bg-white">
            View Projects
          </a>
        </div>
      </div>

      <div class="grid gap-4 sm:grid-cols-2 lg:col-span-7">
        {#each actionFramework as item}
          <div class="rounded-2xl border border-[#E5F5FB] bg-white p-6">
            <span class="text-xs font-bold uppercase tracking-widest text-[#0097D7]">Step {item.step}</span>
            <h3 class="mt-1 text-lg font-semibold text-[#130F2D]">{item.name}</h3>
            <p class="mt-2 text-sm text-[#4E4B62]">{item.detail}</p>
          </div>
        {/each}
      </div>
    </div>
  </div>
</section>

<!-- Active Chapter Programs Preview -->
<section class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
  <div class="flex items-end justify-between">
    <h2 class="text-2xl font-semibold text-[#130F2D]">Flagship Initiatives</h2>
    <a href="/our-projects" class="inline-flex items-center gap-1 text-sm font-semibold text-[#0097D7]">
      All Projects <ArrowUpRight class="h-4 w-4" />
    </a>
  </div>
  <div class="mt-8 grid gap-6 md:grid-cols-3">
    {#each data.projects.slice(0, 3) as project}
      <div class="rounded-2xl border border-[#E5F5FB] bg-[#F2FAFD] p-6">
        <span class="text-xs font-bold uppercase tracking-wider text-[#0097D7]">{project.category_label}</span>
        <h3 class="mt-2 text-lg font-semibold text-[#130F2D]">{project.title}</h3>
        <p class="mt-2 text-sm text-[#4E4B62]">{project.summary}</p>
      </div>
    {/each}
  </div>

  <!-- Global JCI Programs Alignment (from JCI Trello Resources) -->
  <div class="mt-16 rounded-3xl bg-[#130F2D] p-8 text-white sm:p-10">
    <p class="text-xs font-bold uppercase tracking-widest text-[#57BCBC]">Global JCI Alignment</p>
    <h2 class="mt-2 text-2xl font-normal text-white sm:text-3xl">
      International Programs &amp; 2023–2027 Strategic Plan
    </h2>
    <div class="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <div class="rounded-2xl border border-white/10 bg-white/5 p-5">
        <p class="text-xs font-bold uppercase text-[#EFC40F]">JCI TOYP</p>
        <p class="mt-1.5 font-semibold text-white">Ten Outstanding Young Persons</p>
        <p class="mt-1.5 text-xs text-white/75">Honoring young Bulawayo leaders creating exceptional civic and professional impact.</p>
      </div>
      <div class="rounded-2xl border border-white/10 bg-white/5 p-5">
        <p class="text-xs font-bold uppercase text-[#57BCBC]">JCI CYE</p>
        <p class="mt-1.5 font-semibold text-white">Creative Young Entrepreneur</p>
        <p class="mt-1.5 text-xs text-white/75">Supporting innovative Matabeleland startups to compete nationally and globally.</p>
      </div>
      <div class="rounded-2xl border border-white/10 bg-white/5 p-5">
        <p class="text-xs font-bold uppercase text-[#0097D7]">JCI RISE</p>
        <p class="mt-1.5 font-semibold text-white">Rebuild, Invest, Sustain, Evolve</p>
        <p class="mt-1.5 text-xs text-white/75">Strengthening local SMEs, workforce readiness, and community mental health resilience.</p>
      </div>
      <div class="rounded-2xl border border-white/10 bg-white/5 p-5">
        <p class="text-xs font-bold uppercase text-[#57BCBC]">2026 PoA</p>
        <p class="mt-1.5 font-semibold text-white">Lead. Connect. Evolve.</p>
        <p class="mt-1.5 text-xs text-white/75">Executing the 2026 JCI Plan of Action through measurable SPI-aligned local projects.</p>
      </div>
    </div>
  </div>
</section>
