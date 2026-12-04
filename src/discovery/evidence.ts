import type { StudyId } from './studies'

// These captions describe what supports each study and what the visitor is changing.
export const evidence: Record<
  StudyId,
  { observation: string; model: string; scene: string }
> = {
  'wind-and-swell': {
    observation:
      'Buoys can pick out long swells arriving from distant storms beneath the shorter waves raised by local wind.',
    model:
      'The swell repeats every ten seconds. Changing the wind adds short waves to that same swell.',
    scene:
      'The sunrise and the wave shapes are a reconstruction of an open-ocean horizon.',
  },
  'weather-layer': {
    observation:
      'Marine clouds often form in a shallow layer close to the ocean.',
    model:
      'The probe samples a standard column of dry air. Temperature, pressure and the mass of air in a cubic meter fall as it rises.',
    scene:
      'The cloud base at 600 m and the top at 1,200 m belong to this imagined morning.',
  },
  'fading-light': {
    observation:
      'Laboratory measurements show that pure water absorbs red light much more strongly than blue.',
    model:
      'Three beams enter equally bright. The instrument follows each beam on a single downward path. Particles and reflections would also change the colors on a reef.',
    scene:
      'The reef depicts one sunlit habitat. Its illumination also includes scattering and reflections.',
  },
  'night-migration': {
    observation:
      'Researchers track deep scattering layers rising after dusk and descending near dawn. Many lanternfish take part.',
    model:
      'The trace follows one example school between 80 m and 600 m. Local dawn and dusk set its timing.',
    scene:
      'The fish in this school move together. Real populations spread across many depths.',
  },
  'living-light': {
    observation:
      'Researchers have seen the seadevil’s lure, an octopus’s luminous mouth ring and glowing sacs released by a swimming worm.',
    model:
      'The sketches compare how a signal attracts attention or diverts it. Mate signaling is one proposed explanation for the mouth ring.',
    scene:
      'The three specimens come from different encounters. Their signals have been drawn so you can compare them.',
  },
  'whale-fall': {
    observation:
      'Surveys have found worms, crustaceans and microbial communities living on and around sunken whale bones.',
    model:
      'The time windows follow a change in food supply, from flesh to enriched sediment to fats in the bones. Communities can overlap.',
    scene:
      'You revisit one reconstructed carcass at 4,500 m under survey lighting.',
  },
  'trench-pressure': {
    observation:
      'Submersible surveys measured 10,935 m below mean sea level, with a 95% uncertainty interval of ±6 m.',
    model:
      'Pressure includes the air above the sea and the water above the probe. Everest supplies a vertical ruler equal to its summit elevation above sea level.',
    scene:
      'The channel and sediment are reconstructed. The mountain outline is a scale comparison.',
  },
  'polar-light': {
    observation:
      'Light from oxygen and nitrogen traces collisions in the upper atmosphere. During active periods the auroral oval can reach farther from the pole.',
    model:
      'The control changes relative activity. The lines trace the direction charged particles can take toward the poles.',
    scene: 'The green curtain and its brightness are an artist’s polar view.',
  },
  'orbital-motion': {
    observation:
      'Navigation satellites orbit much higher than the space station. Geostationary weather satellites take about a day to go around Earth.',
    model:
      'Gravity sets the speed for each circular orbit. The instrument keeps Earth and the orbit on the same size scale and speeds up the clock.',
    scene:
      'The station and its view of Earth are reconstructed. Selecting a satellite changes the instrument while the camera stays in low orbit.',
  },
  'lunar-phases': {
    observation:
      'The illuminated part of the Moon changes shape as seen from Earth, repeating about every 29½ days.',
    model:
      'The Sun lights half the Moon. Moving the Moon around Earth changes how much of that bright half faces us.',
    scene:
      'The crater and Earthrise are a reconstructed view from near the Moon. The instrument shows the opposite view, from Earth.',
  },
  'planet-atlas': {
    observation:
      'Astronomers measure planetary sizes and track the time each world takes to circle the Sun.',
    model:
      'The paired bars share one scale. The orbital size is the semimajor axis, half the longest width of the orbit.',
    scene:
      'The planetary portraits use different magnifications so that surface and cloud details stay visible.',
  },
  'stellar-lives': {
    observation:
      'Astronomers observe young stars in gas clouds and find white dwarfs, neutron stars and black holes left by earlier generations.',
    model:
      'Each path is one possible life for a single star of the chosen starting mass. Composition, mass loss and a companion can change its fate.',
    scene:
      'The live stellar encounter is reconstructed. The journal and still view use Webb’s infrared observation of Carina in assigned colors.',
  },
  'ancient-light': {
    observation:
      'Astronomers compare familiar patterns in galaxy spectra with laboratory wavelengths to measure their shift.',
    model:
      'The wave spacing shows how expansion stretches light. Travel time and present distance come from a model of how expansion changed over time.',
    scene:
      'The live filament view reconstructs cosmic structure. The journal uses Webb’s observation of Stephan’s Quintet, a much closer field.',
  },
}
