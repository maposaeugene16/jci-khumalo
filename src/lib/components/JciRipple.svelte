<script lang="ts">
  interface Props {
    tone?: 'dark' | 'blue' | 'light';
    class?: string;
  }

  let { tone = 'dark', class: className = '' }: Props = $props();

  const ringWidth = 22;
  const step = ringWidth * 2;
  const rings = [0, 1, 2, 3, 4, 5, 6];

  function getColor(ringIndex: number): string {
    if (tone === 'blue') return ringIndex === 0 ? '#57BCBC' : '#1F4789';
    if (tone === 'light') return ringIndex % 2 === 0 ? '#0097D7' : '#57BCBC';
    if (ringIndex === 0) return '#57BCBC';
    if (ringIndex >= 5) return '#1F4789';
    return '#0097D7';
  }
</script>

<svg viewBox="0 0 800 800" class={`pointer-events-none select-none ${className}`} aria-hidden="true">
  <g transform="translate(400 400)">
    {#each rings as idx}
      {@const radius = 110 + idx * step}
      {@const circumference = 2 * Math.PI * radius}
      {@const quarterLen = circumference / 4 - ringWidth}
      {@const rotation = idx * 15 - 20}
      {@const opacity = tone === 'light' ? 0.14 : tone === 'blue' ? 0.55 : 0.72}
      <circle
        r={radius}
        cx={0}
        cy={0}
        fill="none"
        stroke={getColor(idx)}
        stroke-width={ringWidth}
        stroke-opacity={opacity}
        stroke-dasharray={`${quarterLen} ${ringWidth}`}
        transform={`rotate(${rotation})`}
      />
    {/each}
  </g>
</svg>
