<script lang="ts">
  import { Mail, MapPin, Send, CheckCircle2 } from 'lucide-svelte';
  import JciRipple from '$lib/components/JciRipple.svelte';

  let fullName = $state('');
  let email = $state('');
  let inquiryType = $state('Membership');
  let subject = $state('');
  let message = $state('');
  let loading = $state(false);
  let successMsg = $state('');
  let errorMsg = $state('');

  async function handleSubmit(e: SubmitEvent) {
    e.preventDefault();
    loading = true;
    successMsg = '';
    errorMsg = '';
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          full_name: fullName,
          email,
          inquiry_type: inquiryType,
          subject,
          message,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        errorMsg = data.error || 'Could not send message.';
      } else {
        successMsg = data.message;
        fullName = '';
        email = '';
        subject = '';
        message = '';
      }
    } catch {
      errorMsg = 'Network error. Please try again.';
    } finally {
      loading = false;
    }
  }
</script>

<svelte:head>
  <title>Contact Us | JCI Khumalo</title>
</svelte:head>

<section class="relative overflow-hidden bg-[#130F2D] py-16 text-white">
  <div class="pointer-events-none absolute -right-32 -top-32 h-[420px] w-[420px] opacity-35">
    <JciRipple tone="dark" />
  </div>
  <div class="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
    <p class="text-xs font-bold uppercase tracking-widest text-[#57BCBC]">Contact Us</p>
    <h1 class="mt-2 text-4xl font-normal text-white sm:text-5xl">
      Start a Conversation with JCI Khumalo.
    </h1>
    <p class="mt-4 max-w-2xl text-base text-white/80">
      Reach out about membership, community partnerships, event attendance, media collaborations, or
      chapter administrator access.
    </p>
  </div>
</section>

<section class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
  <div class="grid gap-12 lg:grid-cols-12">
    <div class="space-y-6 lg:col-span-5">
      <div class="rounded-2xl border border-[#E5F5FB] bg-[#F2FAFD] p-6">
        <div class="flex items-start gap-3">
          <Mail class="mt-1 h-5 w-5 text-[#0097D7]" />
          <div>
            <h2 class="font-semibold text-[#130F2D]">Membership &amp; General Inquiries</h2>
            <a href="mailto:membership@jcikhumalo.org.zw" class="mt-1 block text-sm font-medium text-[#0097D7]">
              membership@jcikhumalo.org.zw
            </a>
          </div>
        </div>
      </div>

      <div class="rounded-2xl border border-[#E5F5FB] bg-[#F2FAFD] p-6">
        <div class="flex items-start gap-3">
          <Mail class="mt-1 h-5 w-5 text-[#1F4789]" />
          <div>
            <h2 class="font-semibold text-[#130F2D]">Partnerships &amp; Projects</h2>
            <a href="mailto:projects@jcikhumalo.org.zw" class="mt-1 block text-sm font-medium text-[#0097D7]">
              projects@jcikhumalo.org.zw
            </a>
          </div>
        </div>
      </div>

      <div class="rounded-2xl border border-[#E5F5FB] bg-[#F2FAFD] p-6">
        <div class="flex items-start gap-3">
          <MapPin class="mt-1 h-5 w-5 text-[#57BCBC]" />
          <div>
            <h2 class="font-semibold text-[#130F2D]">Chapter Base</h2>
            <p class="mt-1 text-sm text-[#4E4B62]">Khumalo, Bulawayo, Zimbabwe</p>
          </div>
        </div>
      </div>
    </div>

    <div class="lg:col-span-7">
      <form onsubmit={handleSubmit} class="rounded-2xl border border-[#E5F5FB] bg-white p-8 shadow-xs">
        <h2 class="text-2xl font-semibold text-[#130F2D]">Send a Message</h2>
        <p class="mt-1 text-sm text-[#4E4B62]">
          Submissions go directly to the JCI Khumalo Back Office inbox.
        </p>

        {#if successMsg}
          <div class="mt-5 flex items-center gap-2.5 rounded-xl border border-[#57BCBC] bg-[#F2FAFD] p-4 text-sm font-medium text-[#130F2D]">
            <CheckCircle2 class="h-5 w-5 shrink-0 text-[#0097D7]" />
            <span>{successMsg}</span>
          </div>
        {/if}

        {#if errorMsg}
          <div class="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {errorMsg}
          </div>
        {/if}

        <div class="mt-6 grid gap-4 sm:grid-cols-2">
          <div>
            <label for="full_name" class="block text-xs font-semibold uppercase tracking-wider text-[#130F2D]">Full Name</label>
            <input
              id="full_name"
              type="text"
              required
              bind:value={fullName}
              placeholder="e.g. Nomsa Sibanda"
              class="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#0097D7] focus:outline-none"
            />
          </div>
          <div>
            <label for="email" class="block text-xs font-semibold uppercase tracking-wider text-[#130F2D]">Email Address</label>
            <input
              id="email"
              type="email"
              required
              bind:value={email}
              placeholder="you@example.zw"
              class="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#0097D7] focus:outline-none"
            />
          </div>
        </div>

        <div class="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label for="inquiry_type" class="block text-xs font-semibold uppercase tracking-wider text-[#130F2D]">Topic</label>
            <select
              id="inquiry_type"
              bind:value={inquiryType}
              class="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#0097D7] focus:outline-none"
            >
              <option>Membership</option>
              <option>Partnerships</option>
              <option>Events</option>
              <option>Media &amp; Podcast</option>
              <option>Back Office Access</option>
            </select>
          </div>
          <div>
            <label for="subject" class="block text-xs font-semibold uppercase tracking-wider text-[#130F2D]">Subject</label>
            <input
              id="subject"
              type="text"
              required
              bind:value={subject}
              placeholder="How can we help?"
              class="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#0097D7] focus:outline-none"
            />
          </div>
        </div>

        <div class="mt-4">
          <label for="message" class="block text-xs font-semibold uppercase tracking-wider text-[#130F2D]">Message</label>
          <textarea
            id="message"
            required
            rows="5"
            bind:value={message}
            placeholder="Write your message to the JCI Khumalo leadership team..."
            class="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#0097D7] focus:outline-none"
          ></textarea>
        </div>

        <button
          type="submit"
          disabled={loading}
          class="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#0097D7] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#1F4789] disabled:opacity-60"
        >
          <Send class="h-4 w-4" />
          {loading ? 'Sending...' : 'Send Message'}
        </button>
      </form>
    </div>
  </div>
</section>
