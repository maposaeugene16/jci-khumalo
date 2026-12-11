<script lang="ts">
  import '../app.css';
  import Navbar from '$lib/components/Navbar.svelte';
  import Footer from '$lib/components/Footer.svelte';

  let { data, children } = $props();
</script>

<div class="flex min-h-screen flex-col bg-white text-[#130F2D]">
  <Navbar user={data.user} />
  <main class="flex-1">
    {@render children()}
  </main>
  <Footer />
</div>
