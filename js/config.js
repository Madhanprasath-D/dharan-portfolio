// ─────────────────────────────────────────────────────────────
//  EDIT THIS FILE to change the portfolio's text and media.
//  Every image / video / model path points into the /works folder.
//  If a file is missing, the site shows a labelled placeholder.
// ─────────────────────────────────────────────────────────────

export const site = {
  name: 'Dharan Prasath D',
  initial: 'D',
  role: 'Game Designer & 3D Artist',
  tagline: 'Game Designer · 3D Environments, Cinematics & Visualization',
  location: 'Tamil Nadu, India',
  email: 'dharandev18.6.05@gmail.com',
  availability: 'Open to game design & 3D artist roles',
  socials: [
    { label: 'LinkedIn', url: 'https://www.linkedin.com/in/dharan-prasath' },
  ],

  about: {
    short:
      'Game designer and 3D artist building immersive environments, cinematic renders and product visualizations in Unreal Engine and Blender.',
    heading: 'I build worlds that tell a story.',
    paragraphs: [
      'I am a passionate and creative game designer with experience creating games that attract and engage their audience. I design realistic assets and immersive environments that support gameplay and storytelling.',
      'My work spans Unreal Engine environments and cinematics, Blender modelling and rendering, product and technical animations, storyboarding and graphic design. I created Last Signal, a survival game in Unreal Engine about a man lost on an island after a plane crash, building its script, environment and gameplay systems: health, damage, water level and a basic UI.',
      'I am adaptable, client-focused and enjoy collaborating with teams to understand a concept and bring it to life.',
    ],
    portrait: 'works/about/portrait.jpg',
    skills: ['Level & environment design', 'Visual storytelling & narrative', 'Player experience (UX) design', 'Lighting & texturing', 'Character & world concepts', 'Storyboarding', 'Portrait art'],
    tools: ['Unreal Engine', 'Blender', 'Maya', 'Substance Painter', 'Unity', 'Photoshop', 'Premiere Pro'],
    education: [
      { title: 'B.E. Computer Science and Design', place: 'Erode Sengunthar Engineering College', years: '2022 – 2026' },
      { title: 'Diploma in Animation and Gaming', place: 'Erode Sengunthar Engineering College', years: '2024 – 2025' },
    ],
    languages: ['Tamil', 'English'],
  },

  process: [
    { title: 'Story & storyboard', text: 'Script, references and hand-drawn storyboards so every shot has a purpose.' },
    { title: 'Blockout', text: 'Big shapes, layout and camera first. If it reads in grey, it will read in colour.' },
    { title: 'Model & texture', text: 'Modelling, UVs and materials in Blender, Maya and Substance Painter.' },
    { title: 'Light & animate', text: 'Lighting, keyframe animation and cinematic cameras in Unreal Engine or Blender.' },
    { title: 'Render & edit', text: 'Final renders, compositing and editing in Premiere Pro and Photoshop.' },
  ],

  // Optional: your own Blender models (.glb) for the non-project houses.
  villageModels: {
    about: 'works/village/about.glb',
    process: 'works/village/process.glb',
    services: 'works/village/services.glb',
    contact: 'works/village/well.glb',
  },

  services: [
    { title: 'Game & level design', text: 'Environments, gameplay spaces and interactive mechanics in Unreal Engine.' },
    { title: 'Environments & cinematics', text: 'Real-time worlds, walkthroughs and cinematic renders.' },
    { title: 'Product & technical animation', text: 'Product visualization, explainer animations and construction walkthroughs.' },
    { title: 'Storyboards & graphic design', text: 'Storyboards, posters, thumbnails and brand graphics.' },
  ],
};

// ─────────────────────────────────────────────────────────────
//  WORKS: one entry = one house in the village + one project page.
//  house: cottage | tower | windmill | dome | barn | house | hut
//  gallery item types: image | video | model (.glb)
//    video options: controls (player with sound), poster, vertical
//    layout options: wide (full row), natural (keep image shape)
//  houseModel: optional .glb of your own asset to use as the house.
// ─────────────────────────────────────────────────────────────
export const works = [
  {
    slug: 'temple-ruins',
    title: 'Temple of the Sunken Arches',
    category: 'Unreal Engine environment',
    year: '2026',
    client: 'Personal project',
    role: 'Environment art, lighting, cinematic',
    tools: 'Unreal Engine, Quixel Megascans, Sequencer',
    house: 'cottage',
    houseModel: 'works/temple-ruins/house.glb',
    summary:
      'An overgrown ancient temple in a hidden valley, framed by colossal broken stone arches. A real-time Unreal Engine environment presented as a cinematic walkthrough.',
    cover: 'works/temple-ruins/cover.jpg',
    story: [
      { heading: 'The idea', text: 'A forgotten sanctuary that nature has slowly taken back: moss-covered statues, crumbling pillars and warm light breaking through the canopy.' },
      { heading: 'What I made', text: 'I composed the full scene in Unreal Engine: temple layout, rock and foliage dressing, heather and grass fields, atmospheric fog and volumetric god rays, then lit it for a soft late-morning mood.' },
      { heading: 'Result', text: 'A 77-second cinematic camera journey from the forest floor up to the temple courtyard, rendered from Sequencer in 4K.' },
    ],
    gallery: [
      { type: 'video', src: 'works/temple-ruins/cinematic.mp4', poster: 'works/temple-ruins/cover.jpg', controls: true, caption: 'Full cinematic · 1:17 (sound on)' },
      { type: 'image', src: 'works/temple-ruins/03.jpg', caption: 'Temple courtyard', wide: true },
      { type: 'image', src: 'works/temple-ruins/01.jpg', caption: 'Forest floor & stone path' },
      { type: 'image', src: 'works/temple-ruins/02.jpg', caption: 'Through the trees' },
      { type: 'image', src: 'works/temple-ruins/04.jpg', caption: 'Sunlit ruins' },
      { type: 'image', src: 'works/temple-ruins/05.jpg', caption: 'Guardian statue' },
    ],
  },
  {
    slug: 'scifi-hangar',
    title: 'Hangar Bay',
    category: 'Sci-fi cinematic',
    year: '2026',
    client: 'Personal project (Star Wars fan recreation)',
    role: 'Environment, script, storyboard, keyframe animation, camera',
    tools: 'Unreal Engine, Sequencer',
    house: 'tower',
    houseModel: 'works/scifi-hangar/house.glb',
    summary:
      'A recreation of a Star Wars moment: a stormtrooper legion assembles in an orbital hangar as a shuttle lands against the planet below.',
    cover: 'works/scifi-hangar/cover.jpg',
    story: [
      { heading: 'The idea', text: 'Recreate the scale and tension of an imperial hangar in under twenty seconds, with ranks of troopers, a landing shuttle and a sudden breach.' },
      { heading: 'What I made', text: 'I wrote the script and storyboard, built the hangar environment, keyframe-animated the action and designed the cinematic camera angles, with anamorphic-style framing, depth of field and light effects.' },
      { heading: 'Result', text: 'A 17-second, 60 fps cinematic rendered in 4K with a widescreen letterbox.' },
    ],
    gallery: [
      { type: 'video', src: 'works/scifi-hangar/cinematic.mp4', poster: 'works/scifi-hangar/cover.jpg', controls: true, caption: 'Full cinematic · 0:17 (sound on)' },
      { type: 'image', src: 'works/scifi-hangar/01.jpg', caption: 'Shuttle landing', wide: true, natural: true },
      { type: 'image', src: 'works/scifi-hangar/02.jpg', caption: 'Escort', wide: true, natural: true },
      { type: 'image', src: 'works/scifi-hangar/04.jpg', caption: 'Orbital window', wide: true, natural: true },
      { type: 'image', src: 'works/scifi-hangar/03.jpg', caption: 'The breach', wide: true, natural: true },
      { type: 'image', src: 'works/scifi-hangar/05.jpg', caption: 'Close-up', wide: true, natural: true },
    ],
  },
  {
    slug: 'construction',
    title: 'Mud-Brick House Construction',
    category: 'Architectural animation',
    year: '',
    client: 'Client project (brick manufacturer)',
    role: '3D modelling, animation, rendering',
    tools: 'Blender, Premiere Pro',
    house: 'barn',
    summary:
      'Two step-by-step construction animations showing how a house is built with interlocking mud bricks, from site marking and foundation to finished walls, roof and furnished interior.',
    cover: 'works/construction/cover.jpg',
    story: [
      { heading: 'The brief', text: 'Explain a building system clearly to customers: how the foundation, interlocking bricks, reinforcement and roof come together.' },
      { heading: 'What I made', text: 'The site, foundation layers, brick courses with steel reinforcement, crane and machinery, the finished building and its interior, animated stage by stage with a clear camera path.' },
      { heading: 'Result', text: 'Two one-minute walkthrough animations rendered in 4K for the client’s marketing.' },
    ],
    gallery: [
      { type: 'video', src: 'works/construction/walkthrough-1.mp4', poster: 'works/construction/cover.jpg', controls: true, caption: 'Construction walkthrough 1 · 1:00' },
      { type: 'video', src: 'works/construction/walkthrough-2.mp4', poster: 'works/construction/04.jpg', controls: true, caption: 'Construction walkthrough 2 · 1:04' },
      { type: 'image', src: 'works/construction/01.jpg', caption: 'Brick courses on the foundation' },
      { type: 'image', src: 'works/construction/03.jpg', caption: 'Interlocking bricks with reinforcement' },
      { type: 'image', src: 'works/construction/06.jpg', caption: 'Brick vault roof', wide: true },
      { type: 'image', src: 'works/construction/02.jpg', caption: 'Finished interior' },
      { type: 'image', src: 'works/construction/05.jpg', caption: 'Furnished office' },
    ],
  },
  {
    slug: 'rover',
    title: 'Six-Wheel Rover',
    category: 'Concept vehicle · hard-surface',
    year: '',
    client: 'Personal project',
    role: 'Modelling, texturing, lighting, rendering',
    tools: 'Blender',
    house: 'garage',
    summary:
      'A rugged six-wheeled concept rover with digital-camo panels, exposed suspension and glowing emissive wheel rims.',
    cover: 'works/rover/cover.jpg',
    story: [
      { heading: 'The idea', text: 'An all-terrain vehicle that feels both military and futuristic, with a chunky silhouette that reads instantly.' },
      { heading: 'What I made', text: 'Hard-surface body and chassis, six-wheel suspension, exhaust stacks, camo material, and emissive light strips and rims, lit in a dark and a bright studio setup.' },
    ],
    gallery: [
      { type: 'image', src: 'works/rover/01.jpg', caption: 'Night studio', wide: true },
      { type: 'image', src: 'works/rover/02.jpg', caption: 'Three-quarter view' },
      { type: 'image', src: 'works/rover/03.jpg', caption: 'Rear' },
      { type: 'image', src: 'works/rover/04.jpg', caption: 'Front', wide: true },
    ],
  },
  {
    slug: 'cinematic-car',
    title: 'Golden Light Garage',
    category: 'Cinematic car render',
    year: '',
    client: 'Personal project',
    role: 'Scene, lighting, composition, rendering',
    tools: 'Blender',
    house: 'house',
    summary:
      'A classic red muscle car in a vast arched hall, shaped entirely by hard sunlight through tall windows. A study in volumetric light and cinematic composition.',
    cover: 'works/cinematic-car/cover.jpg',
    story: [
      { heading: 'The idea', text: 'Use light and scale to tell a story: a lone figure, a car and shafts of sunlight in a monumental space.' },
      { heading: 'What I made', text: 'The architectural set, volumetric sunlight and haze, and a series of vertical cinematic frames from eye level to top-down.' },
    ],
    gallery: [
      { type: 'image', src: 'works/cinematic-car/01.jpg', caption: 'Hero frame', natural: true },
      { type: 'image', src: 'works/cinematic-car/02.jpg', caption: 'Wide', natural: true },
      { type: 'image', src: 'works/cinematic-car/04.jpg', caption: 'Top-down light study', natural: true },
      { type: 'image', src: 'works/cinematic-car/05.jpg', caption: 'Shadows', natural: true },
    ],
  },
  {
    slug: 'character',
    title: 'Street Style Character',
    category: 'Stylized character',
    year: '',
    client: 'Personal project',
    role: 'Character modelling, texturing, rendering',
    tools: 'Blender, Substance Painter',
    house: 'dome',
    summary:
      'A stylized young woman with round glasses and a graphic tee, rendered in the studio and composited into a real city street.',
    cover: 'works/character/cover.jpg',
    story: [
      { heading: 'The idea', text: 'A friendly, stylized character with a strong silhouette and believable clothing materials.' },
      { heading: 'What I made', text: 'Character model, hair, clothing with printed fabric texture, studio renders and a photo-composite placing her in a real street scene.' },
    ],
    gallery: [
      { type: 'image', src: 'works/character/01.jpg', caption: 'Composited into a street photo', wide: true },
      { type: 'image', src: 'works/character/02.jpg', caption: 'Studio render' },
      { type: 'image', src: 'works/character/03.jpg', caption: 'Three-quarter view' },
      { type: 'image', src: 'works/character/04.jpg', caption: 'Fabric texture detail', wide: true },
    ],
  },
  {
    slug: 'machine-ball',
    title: 'Sentinel Drone',
    category: 'Sci-fi prop · hard-surface',
    year: '',
    client: 'Personal project',
    role: 'Modelling, texturing, rendering',
    tools: 'Blender, Substance Painter',
    house: 'tower',
    summary:
      'A spherical combat drone with twin cannons, a glowing blue eye and worn, battle-scarred metal.',
    cover: 'works/machine-ball/cover.jpg',
    story: [
      { heading: 'The idea', text: 'A compact game-ready prop that feels heavy, mechanical and slightly menacing.' },
      { heading: 'What I made', text: 'Hard-surface model with panel details, rivets and cabling, and worn painted-metal textures with edge wear, rendered as a product-style turnaround.' },
    ],
    gallery: [
      { type: 'image', src: 'works/machine-ball/01.jpg', caption: 'Three-quarter view', wide: true },
      { type: 'image', src: 'works/machine-ball/02.jpg', caption: 'Front' },
      { type: 'image', src: 'works/machine-ball/03.jpg', caption: 'Rear' },
      { type: 'image', src: 'works/machine-ball/04.jpg', caption: 'Side profile', wide: true },
    ],
  },
  {
    slug: 'interior',
    title: 'Modern Kitchen',
    category: 'Interior visualization',
    year: '',
    client: 'Personal project',
    role: 'Modelling, materials, lighting, rendering',
    tools: 'Blender',
    house: 'hut',
    summary:
      'A bright, minimal kitchen and dining corner with natural light filtering through window blinds.',
    cover: 'works/interior/cover.jpg',
    story: [
      { heading: 'The idea', text: 'A calm, realistic space where soft daylight and materials do the talking.' },
      { heading: 'What I made', text: 'Kitchen layout, wood and marble materials, appliances and decor, and daylight through blinds for soft patterned light.' },
    ],
    gallery: [
      { type: 'image', src: 'works/interior/02.jpg', caption: 'Kitchen', wide: true },
      { type: 'image', src: 'works/interior/01.jpg', caption: 'Dining corner' },
      { type: 'image', src: 'works/interior/03.jpg', caption: 'Table setting' },
      { type: 'image', src: 'works/interior/04.jpg', caption: 'Wall decor & window light', wide: true },
    ],
  },
  {
    slug: 'product-viz',
    title: 'Product Visualization',
    category: 'Product modelling & animation',
    year: '',
    client: 'Personal / spec work',
    role: 'Modelling, label design, animation, rendering',
    tools: 'Blender, Photoshop',
    house: 'cottage',
    summary:
      'Product renders and animations: a face-wash bottle reveal with my own label design, and a traditional stone grinder (ammikal) still life.',
    cover: 'works/product-viz/cover.jpg',
    story: [
      { heading: 'Face wash ad', text: 'A vertical social-media product reveal: the bottle rises through floating dark cubes with dramatic reflections. I also designed the label artwork.' },
      { heading: 'Ammikal still life', text: 'A traditional stone grinder on a wooden table with spices and plants, with a slow camera move across soft window light.' },
    ],
    gallery: [
      { type: 'video', src: 'works/product-viz/ammikal.mp4', caption: 'Ammikal: product modelling & render', wide: true },
      { type: 'video', src: 'works/product-viz/facewash.mp4', caption: 'Face wash product animation (vertical)', vertical: true },
      { type: 'image', src: 'works/product-viz/facewash.jpg', caption: 'Hero frame', natural: true },
      { type: 'image', src: 'works/product-viz/label.jpg', caption: 'Label design', wide: true },
    ],
  },
  {
    slug: 'explainers',
    title: 'Technical Explainer Animations',
    category: '3D animation for engineering projects',
    year: '',
    client: 'College engineering projects',
    role: '3D modelling, animation, titles, rendering',
    tools: 'Blender, Premiere Pro',
    house: 'lab',
    summary:
      'Two animated explainers that turn engineering ideas into clear visuals: an IoT and AI waste-segregation machine, and a nano-clay water purifier.',
    cover: 'works/explainers/cover.jpg',
    story: [
      { heading: 'Intelligent waste segregation', text: 'The machine’s hopper, sorting chamber and conveyors, animated to show waste being separated into the right bins.' },
      { heading: 'Nano clay water purifier', text: 'A before-and-after story with an exploded view of each filter layer (fibreglass mesh, bentonite nano-clay, cellulose sheet, activated carbon) and on-screen explanations.' },
    ],
    gallery: [
      { type: 'video', src: 'works/explainers/waste-segregation.mp4', poster: 'works/explainers/01.jpg', controls: true, caption: 'Intelligent waste segregation using IoT & AI · 0:46' },
      { type: 'video', src: 'works/explainers/water-purifier.mp4', poster: 'works/explainers/02.jpg', controls: true, caption: 'Nano clay water purifier · 0:49' },
      { type: 'image', src: 'works/explainers/cover.jpg', caption: 'Sorting conveyor' },
      { type: 'image', src: 'works/explainers/03.jpg', caption: 'Purified water: after' },
    ],
  },
  {
    slug: 'vfx-tracking',
    title: 'CG Car in Live Footage',
    category: 'VFX · motion tracking',
    year: '',
    client: 'Personal project',
    role: 'Camera tracking, lighting match, compositing',
    tools: 'Blender',
    house: 'dome',
    summary:
      'A 3D classic sports car tracked into handheld footage of an old-town street, with matched lighting and shadows.',
    cover: 'works/vfx-tracking/cover.jpg',
    story: [
      { heading: 'What I made', text: 'I solved the camera motion from live footage, placed a CG car on the road, matched the sun direction and shadows, and composited it back into the plate.' },
    ],
    gallery: [
      { type: 'video', src: 'works/vfx-tracking/tracking.mp4', poster: 'works/vfx-tracking/cover.jpg', controls: true, caption: 'Final composite · 0:07' },
      { type: 'image', src: 'works/vfx-tracking/01.jpg', caption: 'Frame from the shot', wide: true },
    ],
  },
  {
    slug: 'storyboards',
    title: 'Storyboards for Tamil Lessons',
    category: 'Storyboarding',
    year: '',
    client: 'Educational animation series',
    role: 'Storyboard artist',
    tools: 'Pencil & ink, scanned',
    house: 'house',
    summary:
      'Hand-drawn storyboards for animated Tamil-language lessons: shot-by-shot staging, characters and dialogue for three episodes.',
    cover: 'works/storyboards/cover.jpg',
    story: [
      { heading: 'What I made', text: 'Shot breakdowns for Lesson 09 (school games day), Lesson 03 (a father and daughter shopping) and Lesson 01 (a family preparing for Pongal), with camera framing, character acting and Tamil dialogue for each panel.' },
    ],
    gallery: [
      { type: 'image', src: 'works/storyboards/01.jpg', caption: 'Lesson 09 · Sc 01 Sh 01' },
      { type: 'image', src: 'works/storyboards/02.jpg', caption: 'Sh 02' },
      { type: 'image', src: 'works/storyboards/03.jpg', caption: 'Sh 03' },
      { type: 'image', src: 'works/storyboards/04.jpg', caption: 'Sh 04' },
      { type: 'image', src: 'works/storyboards/05.jpg', caption: 'Sh 05' },
      { type: 'image', src: 'works/storyboards/06.jpg', caption: 'Sh 06' },
      { type: 'image', src: 'works/storyboards/07.jpg', caption: 'Sh 07' },
      { type: 'image', src: 'works/storyboards/08.jpg', caption: 'Sh 08' },
      { type: 'image', src: 'works/storyboards/09.jpg', caption: 'Lesson 03 · Sc 01 Sh 01' },
      { type: 'image', src: 'works/storyboards/10.jpg', caption: 'Sh 02' },
      { type: 'image', src: 'works/storyboards/11.jpg', caption: 'Sh 03' },
      { type: 'image', src: 'works/storyboards/12.jpg', caption: 'Sh 04' },
      { type: 'image', src: 'works/storyboards/13.jpg', caption: 'Lesson 01 · Sc 01 Sh 01' },
      { type: 'image', src: 'works/storyboards/14.jpg', caption: 'Sh 02' },
      { type: 'image', src: 'works/storyboards/15.jpg', caption: 'Sh 03' },
      { type: 'image', src: 'works/storyboards/16.jpg', caption: 'Sh 04' },
    ],
  },
  {
    slug: 'graphic-design',
    title: 'Posters, Thumbnails & Art',
    category: 'Graphic design & illustration',
    year: '2025',
    client: 'Personal, college & client work',
    role: 'Design, compositing, illustration',
    tools: 'Photoshop, pencil',
    house: 'barn',
    summary:
      'Key art, food and event posters, YouTube thumbnails, festival greetings, a logo, and hand-drawn pencil portraits.',
    cover: 'works/graphic-design/cover.jpg',
    story: [
      { heading: 'What I made', text: 'Compositing, poster layout and typography for food brands, events and college festivals, high-energy thumbnails, brand identity, and realistic graphite portraits.' },
    ],
    gallery: [
      { type: 'image', src: 'works/graphic-design/01.jpg', caption: 'Spider-Man key art (fan art)', wide: true },
      { type: 'image', src: 'works/graphic-design/06.jpg', caption: 'Spider-Man vs Venom poster & breakdown (fan art)' },
      { type: 'image', src: 'works/graphic-design/03.jpg', caption: 'Burger poster', natural: true },
      { type: 'image', src: 'works/graphic-design/07.jpg', caption: 'Gaming thumbnail' },
      { type: 'image', src: 'works/graphic-design/08.jpg', caption: 'YouTube thumbnail' },
      { type: 'image', src: 'works/graphic-design/05.jpg', caption: 'Dance event poster & layers', wide: true },
      { type: 'image', src: 'works/graphic-design/09.jpg', caption: 'Saraswathi Pooja greeting', natural: true },
      { type: 'image', src: 'works/graphic-design/10.jpg', caption: 'Vijayadhasami greeting', natural: true },
      { type: 'image', src: 'works/graphic-design/11.jpg', caption: 'Logo: Dream PC Care', wide: true },
      { type: 'image', src: 'works/graphic-design/portrait-01.jpg', caption: 'Pencil portrait', natural: true },
      { type: 'image', src: 'works/graphic-design/portrait-02.jpg', caption: 'Pencil portrait', natural: true },
      { type: 'image', src: 'works/graphic-design/portrait-03.jpg', caption: 'Pencil portrait', natural: true },
    ],
  },
];
