<script lang="ts">
  import { goto, invalidateAll } from '$app/navigation';
  import { Lock, CheckCircle2 } from 'lucide-svelte';
  import JciRipple from '$lib/components/JciRipple.svelte';
  import JciLogo from '$lib/components/JciLogo.svelte';

  let email = $state('');
  let password = $state('');
  let loading = $state(false);
  let errorMsg = $state('');
  let showForgot = $state(false);
  let forgotEmail = $state('');
  let forgotSent = $state('');

  function fillDemo(type: 'admin' | 'member') {
    if (type === 'admin') {
      email = 'president@jcikhumalo.org.zw';
      password = 'KhumaloAdmin2026!';
    } else {
      email = 'member@jcikhumalo.org.zw';
      password = 'KhumaloMember2026!';
    }
  }

  async function handleLogin(e: SubmitEvent) {
    e.preventDefault();
    loading = true;
    errorMsg = '';
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        errorMsg = data.error || 'Sign in failed.';
      } else {
        await invalidateAll();
        await goto(data.user.role === 'admin' || data.user.role === 'board' ? '/admin' : '/dashboard');
      }
    } catch {
      errorMsg = 'Network error. Please try again.';
    } finally {
      loading = false;
    }
  }
  async function handleForgot(e: SubmitEvent) {
    e.preventDefault();
    const res = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        full_name: 'Member Account Recovery',
        email: forgotEmail,
        inquiry_type: 'Account Recovery',
        subject: 'Password Reset Request',
        message: `Password reset assistance requested for member account: ${forgotEmail}`,
      }),
    });
    if (res.ok) {
      forgotSent = 'Recovery request sent to the JCI Khumalo Back Office administrators.';
      forgotEmail = '';
    }
  }
</script>

<svelte:head>
  <title>Log In | JCI Khumalo</title>
</svelte:head>

<section class="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
  <div class="grid overflow-hidden rounded-3xl border border-[#E5F5FB] bg-white shadow-lg lg:grid-cols-12">
    <!-- Left Form -->
    <div class="p-8 sm:p-12 lg:col-span-6">
      <p class="text-xs font-bold uppercase tracking-widest text-[#0097D7]">Welcome Back</p>
      <h1 class="mt-2 text-3xl font-normal text-[#130F2D]">Sign In</h1>
      <p class="mt-2 text-sm text-[#4E4B62]">
        Access your member dashboard, training records, and chapter updates.
      </p>

      {#if errorMsg}
        <div class="mt-5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-700">
          {errorMsg}
        </div>
      {/if}

      <form onsubmit={handleLogin} class="mt-6 space-y-4">
        <div>
          <label for="email" class="block text-xs font-semibold uppercase tracking-wider text-[#130F2D]">
            Email Address
          </label>
          <input
            id="email"
            type="email"
            required
            bind:value={email}
            placeholder="name@jcikhumalo.org.zw"
            class="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#0097D7] focus:outline-none"
          />
        </div>

        <div>
          <div class="flex items-center justify-between">
            <label for="password" class="block text-xs font-semibold uppercase tracking-wider text-[#130F2D]">
              Password
            </label>
            <button
              type="button"
              onclick={() => {
                showForgot = true;
                forgotSent = '';
              }}
              class="text-xs font-semibold text-[#0097D7] hover:underline"
            >
              Forgot?
            </button>
          </div>
          <input
            id="password"
            type="password"
            required
            bind:value={password}
            placeholder="••••••••"
            class="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#0097D7] focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          class="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#0097D7] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#1F4789] disabled:opacity-60"
        >
          <Lock class="h-4 w-4" />
          {loading ? 'Signing In...' : 'Sign In'}
        </button>
      </form>

      <!-- Local Software Quick-Fill Credentials for Testing -->
      <div class="mt-6 rounded-xl border border-[#E5F5FB] bg-[#F2FAFD] p-4">
        <p class="text-xs font-bold uppercase tracking-wider text-[#1F4789]">Local Software Quick Demo Accounts</p>
        <div class="mt-2.5 flex flex-wrap gap-2">
          <button
            type="button"
            onclick={() => fillDemo('member')}
            class="rounded-lg border border-[#0097D7]/30 bg-white px-3 py-1.5 text-xs font-semibold text-[#130F2D] hover:border-[#0097D7]"
          >
            Fill Member (Rumbidzai)
          </button>
          <button
            type="button"
            onclick={() => fillDemo('admin')}
            class="rounded-lg bg-[#130F2D] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#1F4789]"
          >
            Fill Board President (Admin)
          </button>
        </div>
      </div>

      <p class="mt-6 text-sm text-[#4E4B62]">
        New to the platform?
        <a href="/sign-up" class="font-semibold text-[#0097D7] hover:underline">Create an Account</a>
      </p>
    </div>

    <!-- Right Brand Panel -->
    <div class="relative flex flex-col justify-between overflow-hidden bg-[#130F2D] p-8 text-white sm:p-12 lg:col-span-6">
      <div class="pointer-events-none absolute -right-28 -bottom-28 h-[420px] w-[420px] opacity-35">
        <JciRipple tone="dark" />
      </div>
      <div class="relative">
        <JciLogo variant="inverted" height={46} showLocation={true} locationName="Khumalo" />
        <p class="mt-8 text-xs font-bold uppercase tracking-widest text-[#57BCBC]">Member Access</p>
        <h2 class="mt-2 text-3xl font-normal leading-tight text-white">
          Own Your Climb.<br />Lead Better. Serve Deeper.
        </h2>
        <p class="mt-4 text-sm leading-relaxed text-white/80">
          Protected portal for JCI Khumalo members, board officers, and chapter administrators in Bulawayo.
        </p>
      </div>

      <div class="relative mt-8 space-y-2.5 text-sm text-white/90">
        <div class="flex items-center gap-2">
          <CheckCircle2 class="h-4 w-4 text-[#57BCBC]" />
          <span>Training records &amp; JCI curriculum tracking</span>
        </div>
        <div class="flex items-center gap-2">
          <CheckCircle2 class="h-4 w-4 text-[#57BCBC]" />
          <span>1-click chapter event registrations</span>
        </div>
        <div class="flex items-center gap-2">
          <CheckCircle2 class="h-4 w-4 text-[#57BCBC]" />
          <span>Bulawayo member network &amp; project teams</span>
        </div>
      </div>
    </div>
  </div>
</section>

{#if showForgot}
  <div class="fixed inset-0 z-50 flex items-center justify-center bg-[#130F2D]/70 p-4 backdrop-blur-xs">
    <div class="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
      <h3 class="text-lg font-semibold text-[#130F2D]">Reset Chapter Password</h3>
      <p class="mt-1 text-xs text-[#4E4B62]">
        Enter your member email to notify the JCI Khumalo Secretary &amp; Back Office team for a reset link.
      </p>
      {#if forgotSent}
        <p class="mt-4 rounded-xl bg-[#F2FAFD] p-3 text-xs font-semibold text-[#0097D7]">{forgotSent}</p>
      {/if}
      <form onsubmit={handleForgot} class="mt-4 space-y-3">
        <input
          type="email"
          required
          bind:value={forgotEmail}
          placeholder="member@jcikhumalo.org.zw"
          class="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#0097D7] focus:outline-none"
        />
        <div class="flex justify-end gap-2">
          <button type="button" onclick={() => (showForgot = false)} class="rounded-lg px-4 py-2 text-xs font-semibold text-[#4E4B62] hover:bg-slate-100">
            Close
          </button>
          <button type="submit" class="rounded-lg bg-[#0097D7] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1F4789]">
            Request Reset
          </button>
        </div>
      </form>
    </div>
  </div>
{/if}
