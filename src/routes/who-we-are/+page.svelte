<script lang="ts">
  import JciRipple from '$lib/components/JciRipple.svelte';

  let { data } = $props();

  const creedLines = [
    'That faith in God gives meaning and purpose to human life;',
    'That the brotherhood of man transcends the sovereignty of nations;',
    'That economic justice can best be won by free men through free enterprise;',
    'That government should be of laws rather than of men;',
    "That earth's great treasure lies in human personality;",
    'And that service to humanity is the best work of life.',
  ];
</script>

<svelte:head>
  <title>Who We Are | JCI Khumalo</title>
</svelte:head>

<section class="relative overflow-hidden bg-[#130F2D] py-16 text-white sm:py-20">
  <div class="pointer-events-none absolute -right-32 -top-32 h-[420px] w-[420px] opacity-35">
    <JciRipple tone="dark" />
  </div>
  <div class="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
    <p class="text-xs font-bold uppercase tracking-widest text-[#57BCBC]">Who We Are</p>
    <h1 class="mt-2 max-w-3xl text-4xl font-normal text-white sm:text-5xl">
      A Bulawayo Chapter for Young Active Citizens.
    </h1>
    <p class="mt-4 max-w-2xl text-base leading-relaxed text-white/80">
      JCI Khumalo is part of Junior Chamber International, a global leadership movement for young
      leaders aged 18–40 who learn by doing, grow by sharing, and lead by acting across Bulawayo.
    </p>
  </div>
</section>

<!-- Mission & Vision -->
<section class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
  <div class="grid gap-8 md:grid-cols-2">
    <div class="rounded-2xl border border-[#E5F5FB] bg-[#F2FAFD] p-8">
      <p class="text-xs font-bold uppercase tracking-widest text-[#0097D7]">Our Mission</p>
      <h2 class="mt-2 text-2xl font-semibold text-[#130F2D]">
        Develop Leaders Who Create Positive Change.
      </h2>
      <p class="mt-3 text-base leading-relaxed text-[#4E4B62]">
        To provide leadership development opportunities that empower young people to create positive change.
      </p>
      <div class="mt-6 grid grid-cols-3 gap-3">
        <div class="rounded-xl bg-white p-4 text-center border border-[#E5F5FB]">
          <p class="text-lg font-bold text-[#0097D7]">Lead</p>
          <p class="text-xs text-[#4E4B62]">Member Promise</p>
        </div>
        <div class="rounded-xl bg-white p-4 text-center border border-[#E5F5FB]">
          <p class="text-lg font-bold text-[#1F4789]">Serve</p>
          <p class="text-xs text-[#4E4B62]">Member Promise</p>
        </div>
        <div class="rounded-xl bg-white p-4 text-center border border-[#E5F5FB]">
          <p class="text-lg font-bold text-[#130F2D]">Grow</p>
          <p class="text-xs text-[#4E4B62]">Member Promise</p>
        </div>
      </div>
    </div>

    <div class="rounded-2xl border border-[#E5F5FB] bg-[#1F4789] p-8 text-white">
      <p class="text-xs font-bold uppercase tracking-widest text-[#57BCBC]">Our Vision</p>
      <h2 class="mt-2 text-2xl font-semibold text-white">
        To Be the Foremost Global Network of Young Leaders.
      </h2>
      <p class="mt-3 text-base leading-relaxed text-white/85">
        Expressed locally in Bulawayo through active citizens committed to building a more
        enterprising, inclusive, mentally resilient, and service-minded community.
      </p>
      <blockquote class="font-editorial mt-6 border-l-4 border-[#EFC40F] pl-4 text-lg italic text-white/95">
        “The world needs people who don’t wait for change — but create it.”
      </blockquote>
    </div>
  </div>
</section>

<!-- JCI Creed (uses Arvo per Brand Guide v1.4 page 27-28) -->
<section class="bg-[#F2FAFD] py-16">
  <div class="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
    <div class="text-center">
      <p class="text-xs font-bold uppercase tracking-widest text-[#0097D7]">JCI Creed</p>
      <h2 class="mt-2 text-3xl font-normal text-[#130F2D]">We Believe</h2>
      <p class="mt-2 text-sm text-[#4E4B62]">A shared standard for how we lead, partner, and serve.</p>
    </div>

    <div class="mt-10 grid gap-4 sm:grid-cols-2">
      {#each creedLines as line, idx}
        <div class="flex gap-4 rounded-2xl border border-[#E5F5FB] bg-white p-6">
          <span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#0097D7] text-sm font-bold text-white">
            {idx + 1}
          </span>
          <p class="font-editorial text-base leading-relaxed text-[#130F2D]">{line}</p>
        </div>
      {/each}
    </div>
  </div>
</section>

<!-- 2026 Board of Directors -->
<section class="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
  <div class="max-w-2xl">
    <p class="text-xs font-bold uppercase tracking-widest text-[#0097D7]">Leadership</p>
    <h2 class="mt-2 text-3xl font-normal text-[#130F2D] sm:text-4xl">2026 JCI Khumalo Board</h2>
    <p class="mt-3 text-base text-[#4E4B62]">
      One-year elected officers guiding member growth, community projects, entrepreneurship, and global twinning.
    </p>
  </div>

  <div class="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
    {#each data.officers as officer}
      <div class="rounded-2xl border border-[#E5F5FB] bg-[#F2FAFD] p-6">
        <div class="flex items-center justify-between">
          <span class="rounded-full bg-[#0097D7] px-3 py-1 text-xs font-semibold text-white">
            {officer.board_title}
          </span>
          <span class="text-xs font-medium text-[#4E4B62]">Since {officer.joined_year}</span>
        </div>
        <h3 class="mt-4 text-xl font-semibold text-[#130F2D]">
          {officer.first_name} {officer.last_name}
        </h3>
        <p class="text-sm font-medium text-[#1F4789]">
          {officer.occupation} · {officer.organization}
        </p>
        <p class="mt-3 text-sm leading-relaxed text-[#4E4B62]">{officer.bio}</p>
      </div>
    {/each}
  </div>
</section>
