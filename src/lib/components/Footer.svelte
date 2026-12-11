<script lang="ts">
  import JciLogo from './JciLogo.svelte';
  import JciRipple from './JciRipple.svelte';

  let newsletterEmail = $state('');
  let newsletterMsg = $state('');
  let newsletterError = $state('');
  let submitting = $state(false);

  async function subscribe(e: SubmitEvent) {
    e.preventDefault();
    newsletterMsg = '';
    newsletterError = '';
    submitting = true;
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: newsletterEmail }),
      });
      const data = await res.json();
      if (!res.ok) {
        newsletterError = data.error || 'Could not subscribe.';
      } else {
        newsletterMsg = data.message || 'Subscribed!';
        newsletterEmail = '';
      }
    } catch {
      newsletterError = 'Network error. Please try again.';
    } finally {
      submitting = false;
    }
  }
</script>

<footer class="relative overflow-hidden bg-[#130F2D] text-white">
  <div class="pointer-events-none absolute -right-44 -top-44 h-[460px] w-[460px] opacity-25">
    <JciRipple tone="dark" />
  </div>

  <div class="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
    <div class="grid gap-12 lg:grid-cols-12">
      <!-- Brand & Newsletter -->
      <div class="lg:col-span-5">
        <div class="mb-5">
          <JciLogo variant="inverted" height={54} showLocation={true} locationName="Khumalo" />
        </div>
        <p class="max-w-md text-sm leading-relaxed text-white/80">
          Young active citizens creating positive change in Bulawayo and beyond. A local chapter of
          Junior Chamber International aligned to the 2026 theme <span class="text-[#57BCBC] font-medium">Lead. Connect. Evolve.</span>
        </p>

        <div class="mt-8">
          <h3 class="text-sm font-semibold uppercase tracking-wider text-[#57BCBC]">
            Stay in the Loop
          </h3>
          <form onsubmit={subscribe} class="mt-3 flex max-w-md flex-col gap-2.5 sm:flex-row">
            <input
              type="email"
              required
              bind:value={newsletterEmail}
              placeholder="Enter your email address"
              class="w-full rounded-lg border border-white/15 bg-white/10 px-4 py-2.5 text-sm text-white placeholder:text-white/50 focus:border-[#0097D7] focus:outline-none"
            />
            <button
              type="submit"
              disabled={submitting}
              class="shrink-0 rounded-lg bg-[#0097D7] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1F4789] disabled:opacity-60"
            >
              {submitting ? 'Joining...' : 'Subscribe'}
            </button>
          </form>
          {#if newsletterMsg}
            <p class="mt-2 text-xs font-medium text-[#57BCBC]">{newsletterMsg}</p>
          {/if}
          {#if newsletterError}
            <p class="mt-2 text-xs font-medium text-[#EFC40F]">{newsletterError}</p>
          {/if}
        </div>
      </div>

      <!-- Menu Links (Golf 2027 removed) -->
      <div class="lg:col-span-3">
        <h3 class="text-sm font-semibold uppercase tracking-wider text-[#57BCBC]">Menu</h3>
        <ul class="mt-4 space-y-2.5 text-sm text-white/80">
          <li><a href="/" class="hover:text-[#0097D7] transition-colors">Home</a></li>
          <li><a href="/who-we-are" class="hover:text-[#0097D7] transition-colors">Who We Are</a></li>
          <li><a href="/what-we-do" class="hover:text-[#0097D7] transition-colors">What We Do</a></li>
          <li><a href="/events" class="hover:text-[#0097D7] transition-colors">Events</a></li>
          <li><a href="/our-projects" class="hover:text-[#0097D7] transition-colors">Our Projects</a></li>
          <li><a href="/news" class="hover:text-[#0097D7] transition-colors">News</a></li>
          <li><a href="/our-gallery" class="hover:text-[#0097D7] transition-colors">Gallery</a></li>
          <li><a href="/contact-us" class="hover:text-[#0097D7] transition-colors">Contact Us</a></li>
        </ul>
      </div>

      <!-- Chapter Operations & Legal -->
      <div class="lg:col-span-4 grid grid-cols-2 gap-8">
        <div>
          <h3 class="text-sm font-semibold uppercase tracking-wider text-[#57BCBC]">Chapter Portal</h3>
          <ul class="mt-4 space-y-2.5 text-sm text-white/80">
            <li><a href="/login" class="hover:text-[#0097D7] transition-colors">Member Log In</a></li>
            <li><a href="/sign-up" class="hover:text-[#0097D7] transition-colors">Apply / Sign Up</a></li>
            <li><a href="/dashboard" class="hover:text-[#0097D7] transition-colors">Member Hub</a></li>
            <li><a href="/admin" class="hover:text-[#0097D7] transition-colors">Back Office</a></li>
          </ul>

          <h3 class="mt-7 text-sm font-semibold uppercase tracking-wider text-[#57BCBC]">Follow Us</h3>
          <ul class="mt-3 flex flex-wrap gap-2 text-xs font-semibold text-white/85">
            <li>
              <a href="https://jci.cc" target="_blank" rel="noopener noreferrer" class="rounded-md border border-white/15 px-2.5 py-1 hover:border-[#0097D7] hover:text-[#57BCBC]">
                JCI Global
              </a>
            </li>
            <li>
              <a href="https://www.facebook.com" target="_blank" rel="noopener noreferrer" class="rounded-md border border-white/15 px-2.5 py-1 hover:border-[#0097D7] hover:text-[#57BCBC]">
                Facebook
              </a>
            </li>
            <li>
              <a href="https://www.instagram.com" target="_blank" rel="noopener noreferrer" class="rounded-md border border-white/15 px-2.5 py-1 hover:border-[#0097D7] hover:text-[#57BCBC]">
                Instagram
              </a>
            </li>
            <li>
              <a href="https://www.linkedin.com" target="_blank" rel="noopener noreferrer" class="rounded-md border border-white/15 px-2.5 py-1 hover:border-[#0097D7] hover:text-[#57BCBC]">
                LinkedIn
              </a>
            </li>
          </ul>

          <h3 class="mt-6 text-sm font-semibold uppercase tracking-wider text-[#57BCBC]">Legal</h3>
          <ul class="mt-3 space-y-2 text-sm text-white/80">
            <li><a href="/our-terms" class="hover:text-[#0097D7] transition-colors">Terms of Use</a></li>
            <li><a href="/privacy-policy" class="hover:text-[#0097D7] transition-colors">Privacy Policy</a></li>
          </ul>
        </div>

        <div>
          <h3 class="text-sm font-semibold uppercase tracking-wider text-[#57BCBC]">Bulawayo Desk</h3>
          <ul class="mt-4 space-y-2.5 text-sm text-white/80">
            <li>Khumalo, Bulawayo<br />Zimbabwe</li>
            <li>
              <a href="mailto:membership@jcikhumalo.org.zw" class="hover:text-[#0097D7]">
                membership@jcikhumalo.org.zw
              </a>
            </li>
            <li>
              <a href="mailto:projects@jcikhumalo.org.zw" class="hover:text-[#0097D7]">
                projects@jcikhumalo.org.zw
              </a>
            </li>
          </ul>
        </div>
      </div>
    </div>

    <div class="mt-14 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-8 text-xs text-white/60 sm:flex-row sm:items-center">
      <p>© 2026 JCI Khumalo · Bulawayo, Zimbabwe. All rights reserved.</p>
      <p>A local organization of Junior Chamber International · Become the Change.</p>
    </div>
  </div>
</footer>
