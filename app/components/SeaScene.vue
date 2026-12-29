<script setup lang="ts">
import type { Cruise } from '~/data/cruises'

const props = defineProps<{ people: number, results: Cruise[], shortlist: string[] }>()
defineEmits<{ toggle: [id: string] }>()

const scene = computed(() => layoutScene(props.people))
const matching = computed(() => new Set(props.results.map(c => c.id)))
const cheapest = computed(() => sortCruises(props.results, { sort: 'total', dir: 'asc', people: props.people })[0])

const picked = ref<string>()
// A picked ship that no longer matches the filters gives way to the cheapest match.
const shown = computed(() => props.results.find(c => c.id === picked.value) ?? cheapest.value)
</script>

<template>
  <section class="scene">
    <svg class="sky" viewBox="0 0 1400 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <circle cx="690" cy="290" r="190" class="halo" />
      <circle cx="690" cy="290" r="135" class="sun" />
      <g class="cloud far"><path d="M505 262c4-20 30-26 44-12 8-28 52-30 62-2 22-10 44 0 46 14z" /><path d="M900 250c5-16 26-20 37-9 9-22 43-22 51 0 18-7 35 1 38 9z" /></g>
      <g class="cloud"><path d="M745 236c6-26 40-32 56-14 12-36 70-36 82 0 28-12 56 0 58 14z" /><path d="M1130 206c6-24 38-30 52-13 12-32 62-32 73 0 26-10 50 1 52 13z" /></g>
      <!-- Florida, on the cheap side -->
      <path class="coast" d="M0 300v-34h26v-22h20v14h16v-38h22v46h18v-26h24v16h16v-44h18v52h22v-20h20v26h26v-12h24v14c40 2 80 12 130 28z" />
      <!-- The islands, on the other -->
      <path class="isle" d="M1080 300c50-20 100-46 160-50 50-20 100-26 160-34v84z" />
      <g class="palm"><path d="M1192 286c5-24 6-40 1-60h5c6 22 6 38 3 60z" /><path d="M1195 227c-16-13-32-10-40 2 14-5 26-4 40-2-20 1-29 12-29 25 8-12 17-20 29-25 1 14 7 25 19 28-3-13-8-20-19-28 14-2 27 1 38 11-2-17-18-24-38-11 5-12 15-17 28-15-11-9-25-3-28 15z" /></g>
    </svg>

    <div class="intro">
      <div>
        <h1>Cruise Time</h1>
        <p>Every ship here is a balcony sailing from Florida in August 2027. Farther right costs more. Closer to you lasts longer.</p>
      </div>
      <div class="readout">
        <template v-if="shown">
          <p class="why">{{ shown === cheapest ? 'Lowest total' : shown.line }}</p>
          <h2>{{ shown.ship }}</h2>
          <p class="price">~{{ usd(totalFor(shown, people)) }} <span>for {{ people }}, {{ nightsOf(shown) }} nights</span></p>
          <p>{{ dateLabel(shown) }} from {{ shown.from }}</p>
          <p>{{ shown.ports.join(', ') }}</p>
          <StarButton class="save" :ship="shown.ship" :on="shortlist.includes(shown.id)" @click="$emit('toggle', shown.id)" />
        </template>
        <p v-else>No ships match these filters.</p>
      </div>
    </div>

    <!-- The table below holds the same sailings for keyboard and screen reader users. -->
    <div class="sea" aria-hidden="true">
      <div class="glitter"><i v-for="n in 9" :key="n" /></div>
      <div class="water">
        <span v-for="l in scene.lanes" :key="l.nights" class="lane" :style="{ top: `${l.y}%` }"><b>{{ l.nights }}</b><span>&nbsp;nights</span></span>
        <button
          v-for="(s, i) in scene.ships" :key="s.cruise.id" type="button" tabindex="-1" class="berth"
          :class="{ out: !matching.has(s.cruise.id), on: shown?.id === s.cruise.id }"
          :disabled="!matching.has(s.cruise.id)"
          :style="{ 'left': `${s.x}%`, 'top': `${s.y}%`, '--w': s.width, '--delay': `${-(i * 0.7) % 5}s` }"
          @pointerenter="picked = s.cruise.id" @click="picked = s.cruise.id"
        >
          <span v-if="shown?.id === s.cruise.id" class="tag" :class="{ left: s.x > 80, right: s.x < 22 }">{{ s.cruise.ship }}</span>
          <svg v-else-if="shortlist.includes(s.cruise.id)" class="fav" viewBox="0 0 24 24"><path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3l-5.600 2.900 1.100-6.200L3 9.600l6.200-.9z" /></svg>
          <ShipArt :line="s.cruise.line" />
        </button>
        <span v-for="(t, i) in scene.ticks" :key="t.label" class="buoy" :class="{ minor: i % 2 }" :style="{ left: `${t.x}%` }">{{ t.label }}</span>
      </div>
      <svg class="swell" viewBox="0 0 1400 60" preserveAspectRatio="none"><path class="back" d="M0 26c120-30 230-22 350 0s230 22 350 0 230-22 350 0 230 22 350 0v34H0z" /><path class="front" d="M0 44c90 18 190 14 300-2s240-20 370 0 230 18 350 0 240-16 380 4v14H0z" /></svg>
    </div>
  </section>
</template>

<style scoped>
.scene { position: relative; overflow: hidden; background: linear-gradient(var(--sky-high), var(--sky-low) 17rem); color: var(--sky-ink); --sky-h: 17.5rem; }
.sky { position: absolute; inset: 0 0 auto; width: 100%; height: var(--sky-h); }
.halo { fill: var(--halo); } .sun { fill: var(--sun); }
.cloud { fill: var(--cloud); } .cloud.far { opacity: .55; }
.coast { fill: var(--coast); } .isle { fill: var(--isle); } .palm { fill: var(--palm); }

.intro { position: relative; z-index: 2; display: flex; justify-content: space-between; align-items: start; gap: 2rem; height: var(--sky-h); max-width: 82rem; margin: 0 auto; padding: 2rem clamp(1rem, 3vw, 2rem) 0; }
h1 { font-size: clamp(2.6rem, 6vw, 4.5rem); }
.intro > div:first-child p { max-width: 27rem; margin: .75rem 0 0; font-size: 1.0625rem; font-weight: 500; }
.readout { position: relative; flex: 0 0 21rem; min-height: 11.25rem; padding: 1rem 1.25rem; background: var(--surface); color: var(--ink); border-radius: 10px; box-shadow: 0 10px 0 -4px rgb(4 32 46 / .18); }
.readout p { margin: 0; }
.readout .why { color: var(--signal); font-weight: 650; font-size: .875rem; }
.readout h2 { margin: 0 2.25rem .1rem 0; font-size: 1.375rem; font-weight: 750; font-stretch: 112%; line-height: 1.15; }
.readout .price { margin-bottom: .4rem; font-size: 1.75rem; font-weight: 750; line-height: 1.2; }
.price span { font-size: .9375rem; font-weight: 450; }
.save { position: absolute; top: .5rem; right: .5rem; }

.sea { position: relative; height: 25rem; background: linear-gradient(var(--sea-far), var(--sea-near) 70%, var(--sea-near)); }
.water { position: absolute; inset: 0; max-width: 92rem; margin: 0 auto; }
.glitter { position: absolute; top: 0; left: 49.3%; width: 0; }
.glitter i { position: absolute; height: 5px; border-radius: 3px; background: var(--sun); opacity: .5; transform: translateX(-50%); }
.glitter i:nth-child(1) { top: 5px; width: 210px; } .glitter i:nth-child(2) { top: 20px; width: 150px; left: 14px; }
.glitter i:nth-child(3) { top: 38px; width: 180px; left: -20px; } .glitter i:nth-child(4) { top: 60px; width: 100px; left: 20px; }
.glitter i:nth-child(5) { top: 86px; width: 130px; left: -12px; opacity: .4; } .glitter i:nth-child(6) { top: 118px; width: 70px; left: 26px; opacity: .35; }
.glitter i:nth-child(7) { top: 154px; width: 90px; left: -18px; opacity: .3; } .glitter i:nth-child(8) { top: 194px; width: 46px; left: 12px; opacity: .25; }
.glitter i:nth-child(9) { top: 240px; width: 56px; opacity: .2; }

.lane { position: absolute; left: 0; right: 0; padding-left: clamp(.75rem, 2vw, 1.5rem); color: #fff; font-size: .875rem; line-height: 1; transform: translateY(-100%); pointer-events: none; }
.lane::after { content: ''; position: absolute; left: clamp(.75rem, 2vw, 1.5rem); right: 0; top: calc(100% + 3px); height: 1px; background: #fff; opacity: .2; }
.lane b { font-size: 1.125rem; }
.berth { position: absolute; width: calc(var(--w) * 1%); padding: 0; border: 0; background: none; transform: translate(-50%, -100%); transition: left .5s, top .5s, opacity .3s; }
.berth > .ship { animation: bob 5s ease-in-out var(--delay) infinite alternate; transition: scale .2s; transform-origin: 50% 100%; }
.berth.on { z-index: 3; }
.berth.on > .ship { scale: 1.25; }
.berth.out { opacity: .16; }
@keyframes bob { from { transform: rotate(-1.2deg) } to { transform: translateY(2px) rotate(1.2deg) } }
.tag { position: absolute; bottom: calc(125% + 4px); left: 50%; padding: .15rem .5rem; background: var(--sky-ink); color: var(--tag-text); border-radius: 4px; font-size: .8125rem; font-weight: 650; white-space: nowrap; transform: translateX(-50%); pointer-events: none; }
.tag.left { left: auto; right: 0; transform: none; }
.tag.right { left: 0; transform: none; }
.fav { position: absolute; bottom: 100%; left: 50%; width: 18px; transform: translateX(-50%); fill: var(--sun); stroke: #06303f; stroke-width: 1.5; }
.buoy { position: absolute; z-index: 4; bottom: 6px; color: #fff; font-size: .875rem; font-weight: 650; transform: translateX(-50%); pointer-events: none; }
.buoy::before { content: ''; display: block; width: 12px; height: 12px; margin: 0 auto 2px; background: #ff5a3c; border: 2px solid #fff; border-radius: 50% 50% 3px 3px; }
.swell { position: absolute; left: 0; bottom: -1px; width: 100%; height: 44px; }
.back { fill: var(--bg); opacity: .5; } .front { fill: var(--bg); }

@media (max-width: 860px) {
  .scene { --sky-h: 25.5rem; }
  .intro { flex-direction: column; gap: 1rem; padding-top: 1.25rem; }
  .intro > div:first-child p { margin-top: .4rem; font-size: 1rem; }
  .readout { flex: none; width: 100%; max-width: 26rem; min-height: 11rem; }
  .sea { height: 24rem; }
  .berth { width: calc(var(--w) * 1.35%); }
}
@media (max-width: 640px) {
  .berth { width: calc(var(--w) * 1.8%); }
  .lane span { display: none; }
  .scene { --sky-h: 23.25rem; }
  .cloud { display: none; }
  .glitter { transform: scaleX(.5); }
  .buoy.minor { display: none; }
  .buoy { font-size: .8125rem; }
}
@media (prefers-reduced-motion: reduce) {
  .berth, .berth > .ship { animation: none; transition: none; }
}
</style>
