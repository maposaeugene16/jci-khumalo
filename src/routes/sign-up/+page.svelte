<script lang="ts">
  import { goto, invalidateAll } from '$app/navigation';
  import { UserPlus, CheckCircle2 } from 'lucide-svelte';
  import JciRipple from '$lib/components/JciRipple.svelte';
  import JciLogo from '$lib/components/JciLogo.svelte';

  let firstName = $state('');
  let lastName = $state('');
  let email = $state('');
  let phone = $state('');
  let occupation = $state('');
  let organization = $state('');
  let opportunityArea = $state('Leadership Development');
  let password = $state('');
  let confirmPassword = $state('');
  let acceptedPrivacy = $state(true);
  let loading = $state(false);
  let errorMsg = $state('');

  async function handleSignup(e: SubmitEvent) {
    e.preventDefault();
    errorMsg = '';
    if (password !== confirmPassword) {
      errorMsg = 'Passwords do not match.';
      return;
    }
    if (!acceptedPrivacy) {
      errorMsg = 'Please accept the Privacy Policy to create your chapter profile.';
      return;
    }

    loading = true;
    try {
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          first_name: firstName,
          last_name: lastName,
          email,
          phone,
          occupation,
          organization,
          opportunity_area: opportunityArea,
          password,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        errorMsg = data.error || 'Could not create account.';
      } else {
        await invalidateAll();
        await goto('/dashboard');
      }
    } catch {
      errorMsg = 'Network error. Please try again.';
    } finally {
      loading = false;
    }
  }
</script>

<svelte:head>
  <title>Sign Up | JCI Khumalo</title>
</svelte:head>

<section class="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
  <div class="grid overflow-hidden rounded-3xl border border-[#E5F5FB] bg-white shadow-lg lg:grid-cols-12">
    <div class="p-8 sm:p-10 lg:col-span-7">
      <p class="text-xs font-bold uppercase tracking-widest text-[#0097D7]">Join the Chapter</p>
      <h1 class="mt-2 text-3xl font-normal text-[#130F2D]">Create Account</h1>
      <p class="mt-2 text-sm text-[#4E4B62]">
        Start your JCI Khumalo profile and connect with leadership, projects, and chapter opportunities in Bulawayo.
      </p>

      {#if errorMsg}
        <div class="mt-5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-700">
          {errorMsg}
        </div>
      {/if}

      <form onsubmit={handleSignup} class="mt-6 space-y-4">
        <div class="grid gap-4 sm:grid-cols-2">
          <div>
            <label for="first_name" class="block text-xs font-semibold uppercase tracking-wider text-[#130F2D]">First Name</label>
            <input id="first_name" type="text" required bind:value={firstName} class="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2 text-sm focus:border-[#0097D7] focus:outline-none" />
          </div>
          <div>
            <label for="last_name" class="block text-xs font-semibold uppercase tracking-wider text-[#130F2D]">Last Name</label>
            <input id="last_name" type="text" required bind:value={lastName} class="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2 text-sm focus:border-[#0097D7] focus:outline-none" />
          </div>
        </div>

        <div class="grid gap-4 sm:grid-cols-2">
          <div>
            <label for="email" class="block text-xs font-semibold uppercase tracking-wider text-[#130F2D]">Email Address</label>
            <input id="email" type="email" required bind:value={email} class="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2 text-sm focus:border-[#0097D7] focus:outline-none" />
          </div>
          <div>
            <label for="phone" class="block text-xs font-semibold uppercase tracking-wider text-[#130F2D]">Phone Number</label>
            <input id="phone" type="tel" bind:value={phone} placeholder="+263 77..." class="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2 text-sm focus:border-[#0097D7] focus:outline-none" />
          </div>
        </div>

        <div class="grid gap-4 sm:grid-cols-3">
          <div>
            <label for="occupation" class="block text-xs font-semibold uppercase tracking-wider text-[#130F2D]">Role / Profession</label>
            <input id="occupation" type="text" bind:value={occupation} placeholder="e.g. Engineer" class="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2 text-sm focus:border-[#0097D7] focus:outline-none" />
          </div>
          <div>
            <label for="organization" class="block text-xs font-semibold uppercase tracking-wider text-[#130F2D]">Organization</label>
            <input id="organization" type="text" bind:value={organization} placeholder="Company / Venture" class="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2 text-sm focus:border-[#0097D7] focus:outline-none" />
          </div>
          <div>
            <label for="opportunity_area" class="block text-xs font-semibold uppercase tracking-wider text-[#130F2D]">Primary Track</label>
            <select id="opportunity_area" bind:value={opportunityArea} class="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#0097D7] focus:outline-none">
              <option>Leadership Development</option>
              <option>Community Impact</option>
              <option>Business &amp; Entrepreneurship</option>
              <option>International Cooperation</option>
            </select>
          </div>
        </div>

        <div class="grid gap-4 sm:grid-cols-2">
          <div>
            <label for="password" class="block text-xs font-semibold uppercase tracking-wider text-[#130F2D]">Password (8+ chars)</label>
            <input id="password" type="password" required minlength="8" bind:value={password} class="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2 text-sm focus:border-[#0097D7] focus:outline-none" />
          </div>
          <div>
            <label for="confirm_password" class="block text-xs font-semibold uppercase tracking-wider text-[#130F2D]">Confirm Password</label>
            <input id="confirm_password" type="password" required minlength="8" bind:value={confirmPassword} class="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2 text-sm focus:border-[#0097D7] focus:outline-none" />
          </div>
        </div>

        <label class="flex items-start gap-2.5 text-xs text-[#4E4B62]">
          <input type="checkbox" bind:checked={acceptedPrivacy} class="mt-0.5 accent-[#0097D7]" />
          <span>
            I agree to receive chapter updates from JCI Khumalo and accept the
            <a href="/privacy-policy" class="font-semibold text-[#0097D7] underline">Privacy Policy</a>.
          </span>
        </label>

        <button
          type="submit"
          disabled={loading}
          class="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#0097D7] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#1F4789] disabled:opacity-60"
        >
          <UserPlus class="h-4 w-4" />
          {loading ? 'Creating Profile...' : 'Create Account'}
        </button>
      </form>

      <p class="mt-5 text-sm text-[#4E4B62]">
        Already have an account?
        <a href="/login" class="font-semibold text-[#0097D7] hover:underline">Sign In</a>
      </p>
    </div>

    <div class="relative flex flex-col justify-between overflow-hidden bg-[#1F4789] p-8 text-white sm:p-10 lg:col-span-5">
      <div class="pointer-events-none absolute -right-28 -bottom-28 h-[400px] w-[400px] opacity-30">
        <JciRipple tone="dark" />
      </div>
      <div class="relative">
        <JciLogo variant="white" height={44} showLocation={true} locationName="Khumalo" />
        <p class="mt-8 text-xs font-bold uppercase tracking-widest text-[#57BCBC]">Onboarding</p>
        <h2 class="mt-2 text-3xl font-normal text-white">Meet. Learn. Elevate.<br />Your Chapter Is Waiting.</h2>
        <p class="mt-4 text-sm leading-relaxed text-white/85">
          Join young active citizens building leadership, enterprise, community impact, and
          international cooperation from Bulawayo into the wider JCI network.
        </p>
      </div>
      <div class="relative mt-8 space-y-2.5 text-sm text-white/90">
        <div class="flex items-center gap-2"><CheckCircle2 class="h-4 w-4 text-[#EFC40F]" /><span>Leadership training</span></div>
        <div class="flex items-center gap-2"><CheckCircle2 class="h-4 w-4 text-[#EFC40F]" /><span>Community projects</span></div>
        <div class="flex items-center gap-2"><CheckCircle2 class="h-4 w-4 text-[#EFC40F]" /><span>Global network</span></div>
      </div>
    </div>
  </div>
</section>
