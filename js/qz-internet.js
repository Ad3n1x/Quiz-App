/* QZ Multi-Source Live Internet Knowledge Hub — Connects every section of QZ to Wikipedia, On This Day, Open Trivia DB (22 categories), NASA APOD & Image Library, REST Countries (250+ nations), and Open Library. Works in Browser & Node.js! */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.QZInternet = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const SECTION_CONFIGS = {
    math: {
      key: 'math',
      name: 'Mathematics',
      icon: '∑',
      color: '#d4ff3f',
      wikiCategories: ['Mathematics', 'Algebra', 'Geometry', 'Number_theory'],
      wikiQueries: ['prime numbers mathematics', 'geometry algebra theorem', 'famous mathematicians history', 'probability statistics mathematics', 'calculus mathematical constant'],
      triviaCategories: [19],
      useNumbersApi: true,
      openLibraryQuery: 'mathematics history',
      searchSeed: 'mathematics',
      blurb: 'Fresh math discoveries, number facts from Numbers API, live Wikipedia & Open Trivia DB.'
    },
    physics: {
      key: 'physics',
      name: 'Physics',
      icon: '⚛',
      color: '#38bdf8',
      wikiCategories: ['Physics', 'Astrophysics', 'Quantum_mechanics', 'Electromagnetism'],
      wikiQueries: ['quantum physics relativity', 'thermodynamics optics waves', 'particle physics standard model', 'black holes astrophysics'],
      triviaCategories: [17],
      nasaQuery: 'universe physics black hole',
      useNasa: true,
      searchSeed: 'physics',
      blurb: 'Live physics breakthroughs, quantum science, NASA space discoveries & Open Trivia.'
    },
    chemistry: {
      key: 'chemistry',
      name: 'Chemistry',
      icon: '⌬',
      color: '#c084fc',
      wikiCategories: ['Chemistry', 'Chemical_element', 'Organic_chemistry', 'Periodic_table'],
      wikiQueries: ['periodic table elements chemistry', 'chemical reactions molecules', 'biochemistry acids bases', 'famous chemists discoveries'],
      triviaCategories: [17],
      openLibraryQuery: 'chemistry science',
      searchSeed: 'chemistry',
      blurb: 'Elements, molecules, reactions & live chemistry facts straight from Wikipedia & Open Trivia.'
    },
    general: {
      key: 'general',
      name: 'General Knowledge',
      icon: '🌍',
      color: '#fbbf24',
      wikiCategories: ['World_history', 'Geography', 'Culture', 'Astronomy'],
      wikiQueries: ['world geography landmarks', 'world history inventions', 'culture music sports', 'famous discoveries science'],
      triviaCategories: [9, 22, 23, 21, 20, 25, 11, 12, 15, 26],
      useCountries: true,
      useOnThisDay: true,
      searchSeed: 'world history geography',
      blurb: 'World countries (250+ nations), Today in History, culture, geography & fresh live trivia.'
    },
    biology: {
      key: 'biology',
      name: 'Biology',
      icon: '🧬',
      color: '#34d399',
      wikiCategories: ['Biology', 'Genetics', 'Ecology', 'Zoology'],
      wikiQueries: ['genetics DNA cells biology', 'animals mammals marine biology', 'plants botany photosynthesis', 'human anatomy organs', 'evolution ecology wildlife'],
      triviaCategories: [27, 17],
      searchSeed: 'biology genetics nature',
      blurb: 'Genetics, wildlife, human anatomy & living-world facts pulled live from the web.'
    },
    tech: {
      key: 'tech',
      name: 'Tech & Logic',
      icon: '💻',
      color: '#22d3ee',
      wikiCategories: ['Computer_science', 'Artificial_intelligence', 'Internet', 'Invention'],
      wikiQueries: ['computer science programming history', 'artificial intelligence robotics', 'internet world wide web', 'inventions engineering gadgets', 'cybersecurity cryptography'],
      triviaCategories: [18, 30, 15, 28],
      openLibraryQuery: 'computer science technology',
      searchSeed: 'computer science technology',
      blurb: 'Computing, AI, inventions, internet history & gadget trivia pulled fresh from the web.'
    },
    daily: {
      key: 'daily',
      name: 'Daily Web Discoveries',
      icon: '🌐',
      color: '#d4ff3f',
      wikiCategories: ['History', 'Science', 'Culture'],
      wikiQueries: ['science discovery world history', 'geography nature invention', 'space exploration astronomy'],
      triviaCategories: [9, 10, 11, 12, 14, 15, 17, 18, 20, 21, 22, 23, 25, 27, 28, 30],
      useOnThisDay: true,
      useNasa: true,
      useCountries: true,
      useOpenLibrary: true,
      useNumbersApi: true,
      searchSeed: 'science history discovery',
      blurb: 'Always-fresh mix of Wikipedia, Today in History, NASA space, 250+ world countries & live trivia.'
    }
  };

  const ALL_TRIVIA_CATEGORIES = [
    { id: 9, name: 'General Knowledge' },
    { id: 10, name: 'Books' },
    { id: 11, name: 'Film' },
    { id: 12, name: 'Music' },
    { id: 14, name: 'Television' },
    { id: 15, name: 'Video Games' },
    { id: 17, name: 'Science & Nature' },
    { id: 18, name: 'Computers' },
    { id: 19, name: 'Mathematics' },
    { id: 20, name: 'Mythology' },
    { id: 21, name: 'Sports' },
    { id: 22, name: 'Geography' },
    { id: 23, name: 'History' },
    { id: 24, name: 'Politics' },
    { id: 25, name: 'Art' },
    { id: 26, name: 'Celebrities' },
    { id: 27, name: 'Animals' },
    { id: 28, name: 'Vehicles' },
    { id: 29, name: 'Comics' },
    { id: 30, name: 'Gadgets' },
    { id: 31, name: 'Anime & Manga' },
    { id: 32, name: 'Cartoons' }
  ];

  // Rich verified encyclopedia-grade knowledge vault across EVERY section (ensures deep offline/sandbox content + crisp distractors + verified links)
  const ENCYCLOPEDIA_VAULT = {
    math: [
      { id: 'enc-ma-1', title: 'Prime Numbers', summary: 'A prime number is a natural number greater than 1 that has no positive divisors other than 1 and itself. The Fundamental Theorem of Arithmetic states that every integer greater than 1 is uniquely a product of primes.', source: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Prime_number', tag: 'Number Theory' },
      { id: 'enc-ma-2', title: 'The Pythagorean Theorem', summary: 'In a right-angled triangle, the square of the hypotenuse equals the sum of the squares of the other two sides: a² + b² = c². It underpins trigonometry, navigation, physics, and computer graphics.', source: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Pythagorean_theorem', tag: 'Geometry' },
      { id: 'enc-ma-3', title: 'Euler’s Identity', summary: 'Euler’s equation e^(iπ) + 1 = 0 links five of the most fundamental constants in mathematics—e, i, π, 1, and 0—in a single astonishingly concise identity.', source: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Euler%27s_identity', tag: 'Analysis' },
      { id: 'enc-ma-4', title: 'The Fibonacci Sequence', summary: 'Each number in the Fibonacci sequence is the sum of the two preceding ones (0, 1, 1, 2, 3, 5, 8, 13, 21…). The ratio between consecutive terms converges to the Golden Ratio φ ≈ 1.618.', source: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Fibonacci_sequence', tag: 'Patterns' },
      { id: 'enc-ma-5', title: 'Pi (π)', summary: 'Pi is the ratio of a circle’s circumference to its diameter, approximately 3.14159. It is an irrational and transcendental number with infinite, non-repeating decimal digits.', source: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Pi', tag: 'Geometry' },
      { id: 'enc-ma-6', title: 'Gödel’s Incompleteness Theorems', summary: 'Kurt Gödel proved in 1931 that in any consistent mathematical system capable of basic arithmetic, there exist true statements that cannot be proven within the system itself.', source: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/G%C3%B6del%27s_incompleteness_theorems', tag: 'Logic' },
      { id: 'enc-ma-7', title: 'Fractals & the Mandelbrot Set', summary: 'Fractals are infinitely complex geometric patterns that exhibit self-similarity across every scale, famously modeled by Benoit Mandelbrot using simple iterative complex equations.', source: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Mandelbrot_set', tag: 'Chaos & Geometry' },
      { id: 'enc-ma-8', title: 'Infinity & Cantor’s Uncountability', summary: 'Georg Cantor proved in 1891 that some infinities are strictly larger than others—the set of real numbers between 0 and 1 is uncountably infinite, strictly larger than all natural numbers.', source: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Cantor%27s_diagonal_argument', tag: 'Set Theory' }
    ],
    physics: [
      { id: 'enc-ph-1', title: 'General Relativity', summary: 'Albert Einstein’s 1915 theory describes gravity not as an invisible pulling force, but as the curvature of spacetime caused by mass and energy, predicting black holes and gravitational waves.', source: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/General_relativity', tag: 'Relativity' },
      { id: 'enc-ph-2', title: 'Quantum Entanglement', summary: 'Two particles can share a quantum state so that measuring one instantly determines properties of the other across any distance—a phenomenon Einstein famously called "spooky action at a distance".', source: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Quantum_entanglement', tag: 'Quantum' },
      { id: 'enc-ph-3', title: 'The Standard Model of Particle Physics', summary: 'The Standard Model classifies all known elementary particles (quarks, leptons, and force-carrying bosons) and explains three of the four fundamental forces of nature: electromagnetism, weak, and strong interactions.', source: 'CERN / Wikipedia', url: 'https://en.wikipedia.org/wiki/Standard_Model', tag: 'Particles' },
      { id: 'enc-ph-4', title: 'Thermodynamics & Entropy', summary: 'The Second Law of Thermodynamics states that the total entropy (disorder) of an isolated system always increases over time, defining the arrow of time and setting efficiency limits for every engine.', source: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Second_law_of_thermodynamics', tag: 'Heat & Energy' },
      { id: 'enc-ph-5', title: 'Speed of Light in Vacuum', summary: 'Light travels at exactly 299,792,458 metres per second in a vacuum—a universal cosmic speed limit denoted c that connects energy and mass via E = mc².', source: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Speed_of_light', tag: 'Light' },
      { id: 'enc-ph-6', title: 'Gravitational Waves', summary: 'Ripples in spacetime caused by accelerating massive objects—such as colliding black holes—were predicted by Einstein in 1916 and first directly detected by LIGO in 2015.', source: 'NASA / Wikipedia', url: 'https://en.wikipedia.org/wiki/Gravitational_wave', tag: 'Astronomy' },
      { id: 'enc-ph-7', title: 'Superconductivity', summary: 'Below a critical temperature, certain materials exhibit exactly zero electrical resistance and expel magnetic fields completely, enabling MRI scanners and maglev trains.', source: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Superconductivity', tag: 'Modern Physics' },
      { id: 'enc-ph-8', title: 'Double-Slit Experiment', summary: 'Firing single electrons or photons through two slits produces an interference pattern, proving that quantum particles behave as both waves and particles until observed.', source: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Double-slit_experiment', tag: 'Quantum' }
    ],
    chemistry: [
      { id: 'enc-ch-1', title: 'The Periodic Table', summary: 'Organized by Dmitri Mendeleev in 1869 and refined by atomic number, the Periodic Table arranges all 118 known chemical elements by recurring electron-shell properties.', source: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Periodic_table', tag: 'Elements' },
      { id: 'enc-ch-2', title: 'Chemical Bonding & the Octet Rule', summary: 'Atoms bond by sharing electrons (covalent bonds) or transferring electrons (ionic bonds) to achieve stable valence electron configurations like noble gases.', source: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Chemical_bond', tag: 'Bonding' },
      { id: 'enc-ch-3', title: 'Water’s Anomalous Density', summary: 'Unlike almost every other substance, solid water (ice) is less dense than liquid water because hydrogen bonds lock molecules into an open hexagonal crystal lattice—allowing ice to float and lakes to freeze from the top down.', source: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Ice', tag: 'Molecules' },
      { id: 'enc-ch-4', title: 'Carbon Chemistry & Organic Molecules', summary: 'Carbon can form four strong covalent bonds with itself and other elements, creating over ten million known organic compounds that form the foundation of all life on Earth.', source: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Organic_chemistry', tag: 'Organic' },
      { id: 'enc-ch-5', title: 'Acids, Bases & the pH Scale', summary: 'The pH scale from 0 to 14 measures hydrogen ion concentration: pH 7 is neutral pure water, values below 7 are acidic (like stomach acid ~1.5), and values above 7 are alkaline (like bleach ~13).', source: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/PH', tag: 'Reactions' },
      { id: 'enc-ch-6', title: 'Catalysis & Enzymes', summary: 'Catalysts speed up chemical reactions by lowering activation energy without being consumed. In living organisms, protein enzymes act as precision biological catalysts.', source: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Catalysis', tag: 'Kinetics' },
      { id: 'enc-ch-7', title: 'Noble Gases', summary: 'Group 18 elements—helium, neon, argon, krypton, xenon, and radon—have full outer electron shells, making them extraordinarily stable and largely unreactive under normal conditions.', source: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Noble_gas', tag: 'Elements' },
      { id: 'enc-ch-8', title: 'Electrochemistry & Batteries', summary: 'Electrochemistry converts chemical energy into electrical energy through redox reactions—the principle powering lithium-ion batteries in phones and electric vehicles, pioneered in part by 2019 Nobel winners.', source: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Electrochemistry', tag: 'Energy' }
    ],
    general: [
      { id: 'enc-gk-1', title: 'The Great Barrier Reef', summary: 'Located off Queensland, Australia, the Great Barrier Reef is the world’s largest coral reef system—composed of over 2,900 individual reefs stretching more than 2,300 kilometres.', source: 'UNESCO / Wikipedia', url: 'https://en.wikipedia.org/wiki/Great_Barrier_Reef', tag: 'World Wonders' },
      { id: 'enc-gk-2', title: 'The Suez & Panama Canals', summary: 'Opened in 1869 and 1914 respectively, the Suez Canal links the Mediterranean and Red Seas while the Panama Canal connects the Atlantic and Pacific Oceans, transforming global trade.', source: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Suez_Canal', tag: 'Geography' },
      { id: 'enc-gk-3', title: 'The Renaissance', summary: 'Flowering across Europe from the 14th to 17th century, the Renaissance revived classical learning and produced transformative figures like Leonardo da Vinci, Michelangelo, and Copernicus.', source: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Renaissance', tag: 'History' },
      { id: 'enc-gk-4', title: 'The International Space Station (ISS)', summary: 'Orbiting Earth roughly every 90 minutes at ~28,000 km/h, the ISS is a multinational laboratory continuously inhabited by humans since November 2000.', source: 'NASA / Wikipedia', url: 'https://en.wikipedia.org/wiki/International_Space_Station', tag: 'Human Achievement' },
      { id: 'enc-gk-5', title: 'World Heritage Sites', summary: 'UNESCO designates cultural and natural sites around the globe—including the Pyramids of Giza, Great Wall of China, and Serengeti—as having outstanding universal value to humanity.', source: 'UNESCO', url: 'https://whc.unesco.org/en/list/', tag: 'Culture' },
      { id: 'enc-gk-6', title: 'The Olympic Rings', summary: 'Designed by Pierre de Coubertin in 1913, the five interlocking Olympic rings represent the union of the five inhabited continents and the meeting of athletes from around the world.', source: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Olympic_symbols', tag: 'Sports' },
      { id: 'enc-gk-7', title: 'The Rosetta Stone', summary: 'Discovered in 1799, this inscribed granodiorite decree written in three scripts enabled Jean-François Champollion to decipher Egyptian hieroglyphics in 1822.', source: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Rosetta_Stone', tag: 'Archaeology' },
      { id: 'enc-gk-8', title: 'The Works of William Shakespeare', summary: 'Widely regarded as the greatest writer in the English language, Shakespeare wrote 39 plays and over 150 sonnets, coining hundreds of phrases still spoken daily such as "break the ice" and "wild-goose chase".', source: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/William_Shakespeare', tag: 'Literature' }
    ],
    biology: [
      { id: 'enc-bi-1', title: 'DNA Double Helix & Genetic Code', summary: 'Watson, Crick, Franklin, and Wilkins uncovered DNA’s double-helix structure in 1953. Human DNA contains roughly 3 billion base pairs across 23 pairs of chromosomes in nearly every cell.', source: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/DNA', tag: 'Genetics' },
      { id: 'enc-bi-2', title: 'Mitochondria & Cellular Energy', summary: 'Known as the powerhouse of the cell, mitochondria generate most of a cell’s ATP energy through respiration and carry their own maternally inherited DNA—evidence of ancient endosymbiosis.', source: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Mitochondrion', tag: 'Cells' },
      { id: 'enc-bi-3', title: 'Photosynthesis & Chloroplasts', summary: 'Inside plant chloroplasts, chlorophyll absorbs sunlight to turn CO₂ and water into glucose and oxygen—forming the base of nearly every food chain on Earth.', source: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Photosynthesis', tag: 'Plants' },
      { id: 'enc-bi-4', title: 'CRISPR-Cas9 Gene Editing', summary: 'Adapted from a natural bacterial immune defense, CRISPR-Cas9 allows scientists to edit precise DNA sequences and earned Jennifer Doudna and Emmanuelle Charpentier the 2020 Nobel Prize in Chemistry.', source: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/CRISPR', tag: 'Biotechnology' },
      { id: 'enc-bi-5', title: 'The Human Microbiome', summary: 'Trillions of bacteria, fungi, and microbes live on and inside the human body—especially the gut—aiding digestion, synthesizing vitamins, and training the immune system.', source: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Human_microbiome', tag: 'Human Body' },
      { id: 'enc-bi-6', title: 'Bioluminescence in Nature', summary: 'Fireflies, deep-sea anglerfish, and many jellyfish produce light through a chemical reaction involving luciferin and luciferase—used to lure prey, attract mates, or camouflage in deep oceans.', source: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Bioluminescence', tag: 'Animals' },
      { id: 'enc-bi-7', title: 'Coral Reef Symbiosis', summary: 'Reef-building corals host microscopic algae called zooxanthellae inside their tissues; the algae photosynthesize and supply up to 90% of the coral’s energy.', source: 'NOAA / Wikipedia', url: 'https://en.wikipedia.org/wiki/Coral_reef', tag: 'Ecology' },
      { id: 'enc-bi-8', title: 'Tardigrades (Water Bears)', summary: 'Microscopic eight-legged tardigrades can enter a dehydrated state called a tun, surviving extreme radiation, the vacuum of outer space, and temperatures near absolute zero.', source: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Tardigrade', tag: 'Extremophiles' }
    ],
    tech: [
      { id: 'enc-te-1', title: 'Architecture of the Internet', summary: 'The Internet is a global network of networks communicating via standardized TCP/IP protocols—evolving from ARPANET (1969) into a fabric connecting over 5 billion people worldwide.', source: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Internet', tag: 'Networks' },
      { id: 'enc-te-2', title: 'Moore’s Law', summary: 'Observed by Intel co-founder Gordon Moore in 1965, the number of transistors on a microchip roughly doubles every two years, driving exponential growth in computing power.', source: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Moore%27s_law', tag: 'Hardware' },
      { id: 'enc-te-3', title: 'Public-Key Cryptography', summary: 'Modern web security (HTTPS) and digital signatures rely on asymmetric key pairs—a public key to encrypt and a private key to decrypt—ensuring privacy across open networks.', source: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Public-key_cryptography', tag: 'Security' },
      { id: 'enc-te-4', title: 'Artificial Neural Networks', summary: 'Inspired loosely by biological neurons, deep neural networks stack layers of mathematical weights to learn patterns in language, images, code, and scientific data.', source: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Artificial_neural_network', tag: 'AI' },
      { id: 'enc-te-5', title: 'GPS & Relativity', summary: 'GPS satellites orbit 20,200 km above Earth and must apply both Special and General Relativity clock corrections every day—otherwise location errors would drift by ~10 km daily!', source: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Error_analysis_for_the_Global_Positioning_System', tag: 'Engineering' },
      { id: 'enc-te-6', title: 'Open Source Software Movement', summary: 'From Linux to Python and the Apache Web Server, open-source software publishes its source code under licenses that let anyone study, modify, and share improvements collaboratively.', source: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Open-source_software', tag: 'Software' },
      { id: 'enc-te-7', title: 'Fiber Optics & Total Internal Reflection', summary: 'Hair-thin strands of ultra-pure glass transmit internet traffic across oceans as pulses of light bouncing via total internal reflection at near-light speed.', source: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Fiber-optic_communication', tag: 'Telecom' },
      { id: 'enc-te-8', title: 'Quantum Computing & Qubits', summary: 'Unlike classical bits (0 or 1), quantum computers use qubits that leverage superposition and entanglement to solve specialized optimization and molecular simulation problems.', source: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Quantum_computing', tag: 'Future Tech' }
    ],
    space: [
      { id: 'enc-sp-1', title: 'Sagittarius A*', summary: 'At the center of our Milky Way galaxy lies Sagittarius A*, a supermassive black hole roughly 4 million times the mass of our Sun, imaged by the Event Horizon Telescope in 2022.', source: 'NASA / Wikipedia', url: 'https://en.wikipedia.org/wiki/Sagittarius_A*', tag: 'Black Holes' },
      { id: 'enc-sp-2', title: 'Mars & Perseverance Rover', summary: 'NASA’s Perseverance rover landed in Jezero Crater on Mars in 2021 to search for ancient microbial fossils and cache rock samples for future return to Earth.', source: 'NASA', url: 'https://science.nasa.gov/mission/mars-2020-perseverance/', tag: 'Mars' },
      { id: 'enc-sp-3', title: 'The James Webb Space Telescope', summary: 'Stationed 1.5 million km from Earth at Lagrange Point 2, JWST uses a 6.5 m gold-plated segmented mirror to capture infrared light from galaxies formed shortly after the Big Bang.', source: 'NASA', url: 'https://science.nasa.gov/mission/webb/', tag: 'Deep Space' },
      { id: 'enc-sp-4', title: 'Europa (Jupiter’s Icy Moon)', summary: 'Beneath Europa’s cracked icy crust lies a vast salty liquid ocean that may hold more liquid water than all of Earth’s oceans combined—making it a prime target in the search for life.', source: 'NASA', url: 'https://science.nasa.gov/jupiter/moons/europa/', tag: 'Moons' },
      { id: 'enc-sp-5', title: 'Voyager 1 in Interstellar Space', summary: 'Launched in 1977 carrying a Golden Record of Earth’s sounds and music, Voyager 1 crossed into interstellar space in 2012 and remains the most distant human-made object.', source: 'NASA', url: 'https://science.nasa.gov/mission/voyager/voyager-1/', tag: 'Exploration' },
      { id: 'enc-sp-6', title: 'The Aurora Borealis', summary: 'Earth’s magnetic field guides charged solar wind particles toward the poles, where they collide with atmospheric oxygen and nitrogen to shimmer green, purple, and red.', source: 'NASA / Wikipedia', url: 'https://en.wikipedia.org/wiki/Aurora', tag: 'Earth & Sun' }
    ],
    africa: [
      { id: 'enc-af-1', title: 'Great Zimbabwe', summary: 'Capital of a thriving medieval Shona kingdom from the 11th to 15th centuries, Great Zimbabwe features towering dry-stone granite walls built without mortar in southern Africa.', source: 'UNESCO / Wikipedia', url: 'https://en.wikipedia.org/wiki/Great_Zimbabwe', tag: 'African History' },
      { id: 'enc-af-2', title: 'Timbuktu & the Manuscripts of Mali', summary: 'In the 15th and 16th centuries, Timbuktu’s Sankore Mosque and scholars preserved hundreds of thousands of manuscripts on astronomy, law, mathematics, and medicine.', source: 'UNESCO / Wikipedia', url: 'https://en.wikipedia.org/wiki/Timbuktu_manuscripts', tag: 'Scholarship' },
      { id: 'enc-af-3', title: 'The Niger Delta & River Niger', summary: 'At roughly 4,180 km, the River Niger is the third-longest river in Africa, curving in a giant boomerang through West Africa before emptying into the Gulf of Guinea through Nigeria’s vast delta.', source: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Niger_River', tag: 'Geography' },
      { id: 'enc-af-4', title: 'Table Mountain, Cape Town', summary: 'Over 600 million years old—older than the Himalayas and Andes—flat-topped Table Mountain is one of the world’s oldest mountains and hosts thousands of endemic fynbos plant species.', source: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Table_Mountain', tag: 'Natural Wonders' },
      { id: 'enc-af-5', title: 'Trans-Saharan Trade & Gold-Salt Routes', summary: 'For over a millennium, camel caravans carried gold, salt, textiles, books, and ideas across the Sahara, linking West African empires like Ghana, Mali, and Songhai to North Africa and Europe.', source: 'UNESCO / Wikipedia', url: 'https://en.wikipedia.org/wiki/Trans-Saharan_trade', tag: 'Economy & History' },
      { id: 'enc-af-6', title: 'Okavango Delta, Botswana', summary: 'One of the world’s largest inland deltas, the Okavango River flows inland into the Kalahari Desert instead of the sea, blooming into a lush UNESCO oasis teeming with elephants, lions, and birds.', source: 'UNESCO', url: 'https://whc.unesco.org/en/list/1432/', tag: 'Ecology' }
    ]
  };

  // Curated world countries subset for instant World Countries explorer & quiz generation (also merges live 250+ REST Countries when online!)
  const CORE_COUNTRIES = [
    { name: 'Nigeria', capital: 'Abuja', region: 'Africa', subregion: 'Western Africa', population: 223804632, currencies: 'Nigerian naira (₦)', languages: 'English', flag: '🇳🇬', area: 923768, wiki: 'https://en.wikipedia.org/wiki/Nigeria' },
    { name: 'Egypt', capital: 'Cairo', region: 'Africa', subregion: 'Northern Africa', population: 112716598, currencies: 'Egyptian pound (E£)', languages: 'Arabic', flag: '🇪🇬', area: 1002450, wiki: 'https://en.wikipedia.org/wiki/Egypt' },
    { name: 'South Africa', capital: 'Pretoria', region: 'Africa', subregion: 'Southern Africa', population: 60414495, currencies: 'South African rand (R)', languages: 'Zulu, Xhosa, English + 9 more', flag: '🇿🇦', area: 1221037, wiki: 'https://en.wikipedia.org/wiki/South_Africa' },
    { name: 'Kenya', capital: 'Nairobi', region: 'Africa', subregion: 'Eastern Africa', population: 55100586, currencies: 'Kenyan shilling (KSh)', languages: 'Swahili, English', flag: '🇰🇪', area: 580367, wiki: 'https://en.wikipedia.org/wiki/Kenya' },
    { name: 'Ghana', capital: 'Accra', region: 'Africa', subregion: 'Western Africa', population: 34121985, currencies: 'Ghanaian cedi (₵)', languages: 'English', flag: '🇬🇭', area: 238533, wiki: 'https://en.wikipedia.org/wiki/Ghana' },
    { name: 'Ethiopia', capital: 'Addis Ababa', region: 'Africa', subregion: 'Eastern Africa', population: 126527060, currencies: 'Ethiopian birr (Br)', languages: 'Amharic', flag: '🇪🇹', area: 1104300, wiki: 'https://en.wikipedia.org/wiki/Ethiopia' },
    { name: 'Morocco', capital: 'Rabat', region: 'Africa', subregion: 'Northern Africa', population: 37840044, currencies: 'Moroccan dirham', languages: 'Arabic, Tamazight', flag: '🇲🇦', area: 446550, wiki: 'https://en.wikipedia.org/wiki/Morocco' },
    { name: 'Rwanda', capital: 'Kigali', region: 'Africa', subregion: 'Eastern Africa', population: 14294683, currencies: 'Rwandan franc (FRw)', languages: 'Kinyarwanda, English, French', flag: '🇷🇼', area: 26338, wiki: 'https://en.wikipedia.org/wiki/Rwanda' },
    { name: 'Japan', capital: 'Tokyo', region: 'Asia', subregion: 'Eastern Asia', population: 123294513, currencies: 'Japanese yen (¥)', languages: 'Japanese', flag: '🇯🇵', area: 377930, wiki: 'https://en.wikipedia.org/wiki/Japan' },
    { name: 'Brazil', capital: 'Brasília', region: 'Americas', subregion: 'South America', population: 216422446, currencies: 'Brazilian real (R$)', languages: 'Portuguese', flag: '🇧🇷', area: 8515767, wiki: 'https://en.wikipedia.org/wiki/Brazil' },
    { name: 'Canada', capital: 'Ottawa', region: 'Americas', subregion: 'North America', population: 38781291, currencies: 'Canadian dollar ($)', languages: 'English, French', flag: '🇨🇦', area: 9984670, wiki: 'https://en.wikipedia.org/wiki/Canada' },
    { name: 'Germany', capital: 'Berlin', region: 'Europe', subregion: 'Western Europe', population: 83294633, currencies: 'Euro (€)', languages: 'German', flag: '🇩🇪', area: 357114, wiki: 'https://en.wikipedia.org/wiki/Germany' },
    { name: 'France', capital: 'Paris', region: 'Europe', subregion: 'Western Europe', population: 64756584, currencies: 'Euro (€)', languages: 'French', flag: '🇫🇷', area: 551695, wiki: 'https://en.wikipedia.org/wiki/France' },
    { name: 'India', capital: 'New Delhi', region: 'Asia', subregion: 'Southern Asia', population: 1428627663, currencies: 'Indian rupee (₹)', languages: 'Hindi, English + 21 official', flag: '🇮🇳', area: 3287263, wiki: 'https://en.wikipedia.org/wiki/India' },
    { name: 'Australia', capital: 'Canberra', region: 'Oceania', subregion: 'Australia and New Zealand', population: 26439111, currencies: 'Australian dollar ($)', languages: 'English', flag: '🇦🇺', area: 7692024, wiki: 'https://en.wikipedia.org/wiki/Australia' },
    { name: 'Argentina', capital: 'Buenos Aires', region: 'Americas', subregion: 'South America', population: 45773884, currencies: 'Argentine peso ($)', languages: 'Spanish', flag: '🇦🇷', area: 2780400, wiki: 'https://en.wikipedia.org/wiki/Argentina' },
    { name: 'Norway', capital: 'Oslo', region: 'Europe', subregion: 'Northern Europe', population: 5474360, currencies: 'Norwegian krone (kr)', languages: 'Norwegian, Sami', flag: '🇳🇴', area: 323802, wiki: 'https://en.wikipedia.org/wiki/Norway' },
    { name: 'South Korea', capital: 'Seoul', region: 'Asia', subregion: 'Eastern Asia', population: 51784059, currencies: 'South Korean won (₩)', languages: 'Korean', flag: '🇰🇷', area: 100210, wiki: 'https://en.wikipedia.org/wiki/South_Korea' },
    { name: 'New Zealand', capital: 'Wellington', region: 'Oceania', subregion: 'Australia and New Zealand', population: 5228100, currencies: 'New Zealand dollar ($)', languages: 'English, Māori', flag: '🇳🇿', area: 268838, wiki: 'https://en.wikipedia.org/wiki/New_Zealand' },
    { name: 'Mexico', capital: 'Mexico City', region: 'Americas', subregion: 'North America', population: 128455567, currencies: 'Mexican peso ($)', languages: 'Spanish', flag: '🇲🇽', area: 1964375, wiki: 'https://en.wikipedia.org/wiki/Mexico' }
  ];

  const CORE_BOOKS = [
    { title: 'Things Fall Apart', author: 'Chinua Achebe', year: 1958, subject: 'African Literature / History', url: 'https://en.wikipedia.org/wiki/Things_Fall_Apart', summary: 'A landmark novel depicting pre-colonial Igbo society and the arrival of British colonialism in Nigeria.' },
    { title: 'A Brief History of Time', author: 'Stephen Hawking', year: 1988, subject: 'Cosmology / Physics', url: 'https://en.wikipedia.org/wiki/A_Brief_History_of_Time', summary: 'Groundbreaking popular science book exploring black holes, the Big Bang, light cones, and the nature of time.' },
    { title: 'Cosmos', author: 'Carl Sagan', year: 1980, subject: 'Astronomy / Science', url: 'https://en.wikipedia.org/wiki/Cosmos_(Sagan_book)', summary: 'Traces fourteen billion years of cosmic evolution and the scientific voyage of human civilization on the Pale Blue Dot.' },
    { title: 'The Origin of Species', author: 'Charles Darwin', year: 1859, subject: 'Biology / Evolution', url: 'https://en.wikipedia.org/wiki/On_the_Origin_of_Species', summary: 'Introduced scientific evolution by natural selection, transforming biology and our understanding of life on Earth.' },
    { title: 'Clean Code', author: 'Robert C. Martin', year: 2008, subject: 'Computer Science / Software', url: 'https://en.wikipedia.org/wiki/Robert_C._Martin', summary: 'Classic software engineering guide on writing readable, maintainable, and resilient code.' },
    { title: 'The Gene: An Intimate History', author: 'Siddhartha Mukherjee', year: 2016, subject: 'Genetics / Medicine', url: 'https://en.wikipedia.org/wiki/The_Gene:_An_Intimate_History', summary: 'Pulitzer-winning physician chronicles the hunt to understand heredity from Aristotle and Mendel to CRISPR.' }
  ];

  // --- Utilities ---
  function stripHtml(str) {
    return String(str || '')
      .replace(/<[^>]*>/g, '')
      .replace(/&quot;/g, '"')
      .replace(/&#0?39;/g, "'")
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&nbsp;/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function hashStr(str) {
    let h = 2166136261;
    const s = String(str || '');
    for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619) >>> 0;
    return h;
  }

  function shuffle(arr) {
    const copy = (arr || []).slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = copy[i]; copy[i] = copy[j]; copy[j] = tmp;
    }
    return copy;
  }

  function utcDateKey(d) {
    return (d ? new Date(d) : new Date()).toISOString().slice(0, 10);
  }

  function fetchJson(url, timeoutMs) {
    const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), timeoutMs || 4500) : null;
    const headers = { 'Accept': 'application/json' };
    if (typeof window === 'undefined') {
      headers['User-Agent'] = 'QZ-InternetHub/2.0 (https://github.com/Ad3n1x/Quiz-App)';
    }
    return fetch(url, { signal: ctrl ? ctrl.signal : undefined, headers: headers })
      .then(r => { if (timer) clearTimeout(timer); if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .catch(e => { if (timer) clearTimeout(timer); throw e; });
  }

  // Short-lived memory cache so repeated page visits are instantaneous
  const memCache = new Map();
  function getCached(key, ttlMs) {
    const hit = memCache.get(key);
    if (!hit) return null;
    if (Date.now() - hit.ts > (ttlMs || 10 * 60 * 1000)) { memCache.delete(key); return null; }
    return hit.data;
  }
  function setCached(key, data) {
    memCache.set(key, { ts: Date.now(), data });
    if (memCache.size > 80) {
      const first = memCache.keys().next().value;
      memCache.delete(first);
    }
  }

  // --- Live Source 1: Wikipedia MediaWiki Search / Category / Random ---
  async function searchWikipedia(query, opts) {
    const o = opts || {};
    const limit = Math.max(3, Math.min(25, Number(o.limit) || 12));
    const offset = o.fresh ? Math.floor(Math.random() * 30) : Math.max(0, Number(o.offset) || 0);
    const url = 'https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=' +
      encodeURIComponent(query) + '&gsrnamespace=0&gsrlimit=' + limit + '&gsroffset=' + offset +
      '&prop=extracts|pageimages|info&exintro=1&explaintext=1&exlimit=max&piprop=thumbnail&pithumbsize=480&inprop=url&format=json&origin=*';
    const data = await fetchJson(url, o.timeoutMs || 4200);
    const pages = data && data.query && data.query.pages ? Object.values(data.query.pages) : [];
    return pages
      .map(p => ({
        id: 'wiki-' + (p.pageid || hashStr(p.title)),
        title: stripHtml(p.title),
        summary: stripHtml(p.extract).slice(0, 360),
        image: (p.thumbnail && p.thumbnail.source) ? p.thumbnail.source : '',
        source: 'Wikipedia',
        url: p.fullurl || ('https://en.wikipedia.org/wiki/' + encodeURIComponent(String(p.title || '').replace(/ /g, '_'))),
        tag: o.tag || 'Wikipedia'
      }))
      .filter(p => p.title && p.summary && p.summary.length >= 40 && !/\(disambiguation\)/i.test(p.title) && !/^List of /i.test(p.title));
  }

  async function fetchWikipediaCategory(category, limit, timeoutMs) {
    const count = Math.max(3, Math.min(20, Number(limit) || 10));
    const url = 'https://en.wikipedia.org/w/api.php?action=query&generator=categorymembers&gcmtitle=' +
      encodeURIComponent('Category:' + category) + '&gcmnamespace=0&gcmlimit=' + count +
      '&prop=extracts|pageimages|info&exintro=1&explaintext=1&exlimit=max&piprop=thumbnail&pithumbsize=480&inprop=url&format=json&origin=*';
    const data = await fetchJson(url, timeoutMs || 4500);
    const pages = data && data.query && data.query.pages ? Object.values(data.query.pages) : [];
    return pages
      .map(p => ({
        id: 'wikicat-' + (p.pageid || hashStr(p.title)),
        title: stripHtml(p.title),
        summary: stripHtml(p.extract).slice(0, 340),
        image: (p.thumbnail && p.thumbnail.source) ? p.thumbnail.source : '',
        source: 'Wikipedia · ' + category.replace(/_/g, ' '),
        url: p.fullurl || ('https://en.wikipedia.org/wiki/' + encodeURIComponent(String(p.title || '').replace(/ /g, '_'))),
        tag: category.replace(/_/g, ' ')
      }))
      .filter(p => p.title && p.summary && p.summary.length >= 55 && !/^List of /i.test(p.title));
  }

  async function fetchWikipediaRandom(limit, timeoutMs) {
    const count = Math.max(4, Math.min(18, Number(limit) || 12));
    const url = 'https://en.wikipedia.org/w/api.php?action=query&generator=random&grnnamespace=0&grnlimit=' + count +
      '&prop=extracts|pageimages|info&exintro=1&explaintext=1&exlimit=max&piprop=thumbnail&pithumbsize=480&inprop=url&format=json&origin=*';
    const data = await fetchJson(url, timeoutMs || 4500);
    const pages = data && data.query && data.query.pages ? Object.values(data.query.pages) : [];
    return pages
      .map(p => ({
        id: 'wikirand-' + (p.pageid || hashStr(p.title)),
        title: stripHtml(p.title),
        summary: stripHtml(p.extract).slice(0, 340),
        image: (p.thumbnail && p.thumbnail.source) ? p.thumbnail.source : '',
        source: 'Wikipedia Random',
        url: p.fullurl || ('https://en.wikipedia.org/wiki/' + encodeURIComponent(String(p.title || '').replace(/ /g, '_'))),
        tag: 'Random Discovery'
      }))
      .filter(p => p.title && p.summary && p.summary.length >= 65 && !/\(disambiguation\)/i.test(p.title));
  }

  // --- Live Source 2: Wikipedia REST Feeds (On This Day Events, Births, Holidays + Featured Article) ---
  async function fetchOnThisDayAll(dateObj, timeoutMs) {
    const d = dateObj ? new Date(dateObj) : new Date();
    const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
    const dd = String(d.getUTCDate()).padStart(2, '0');
    const dayLabel = d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', timeZone: 'UTC' });

    const [evRes, birthRes, holRes] = await Promise.allSettled([
      fetchJson('https://en.wikipedia.org/api/rest_v1/feed/onthisday/events/' + mm + '/' + dd, timeoutMs || 4500),
      fetchJson('https://en.wikipedia.org/api/rest_v1/feed/onthisday/births/' + mm + '/' + dd, timeoutMs || 4500),
      fetchJson('https://en.wikipedia.org/api/rest_v1/feed/onthisday/holidays/' + mm + '/' + dd, timeoutMs || 4000)
    ]);

    const events = (evRes.status === 'fulfilled' && Array.isArray(evRes.value?.events) ? evRes.value.events : [])
      .filter(e => e && e.text && e.year && e.text.length >= 35)
      .slice(0, 16)
      .map((e, i) => ({
        id: 'otd-ev-' + mm + dd + '-' + e.year + '-' + i,
        kind: 'event',
        year: e.year,
        title: String(e.year) + ' · ' + stripHtml((e.pages && e.pages[0] && e.pages[0].titles && e.pages[0].titles.normalized) || 'Historical Event'),
        summary: stripHtml(e.text),
        image: (e.pages && e.pages[0] && e.pages[0].thumbnail && e.pages[0].thumbnail.source) || '',
        source: 'Wikipedia · On This Day (' + dayLabel + ')',
        url: (e.pages && e.pages[0] && e.pages[0].content_urls && e.pages[0].content_urls.desktop && e.pages[0].content_urls.desktop.page) || ('https://en.wikipedia.org/wiki/' + encodeURIComponent(dayLabel.replace(' ', '_'))),
        tag: 'History Event · ' + e.year
      }));

    const births = (birthRes.status === 'fulfilled' && Array.isArray(birthRes.value?.births) ? birthRes.value.births : [])
      .filter(b => b && b.text && b.year && b.pages && b.pages[0])
      .slice(0, 12)
      .map((b, i) => ({
        id: 'otd-br-' + mm + dd + '-' + b.year + '-' + i,
        kind: 'birth',
        year: b.year,
        title: stripHtml((b.pages[0].titles && b.pages[0].titles.normalized) || 'Famous Birth') + ' (b. ' + b.year + ')',
        summary: stripHtml(b.text),
        image: (b.pages[0].thumbnail && b.pages[0].thumbnail.source) || '',
        source: 'Wikipedia · Born On This Day',
        url: (b.pages[0].content_urls && b.pages[0].content_urls.desktop && b.pages[0].content_urls.desktop.page) || ('https://en.wikipedia.org/wiki/' + encodeURIComponent(String(b.title || '').replace(/ /g, '_'))),
        tag: 'Born ' + dayLabel
      }));

    const holidays = (holRes.status === 'fulfilled' && Array.isArray(holRes.value?.holidays) ? holRes.value.holidays : [])
      .filter(h => h && h.text && h.pages && h.pages[0])
      .slice(0, 8)
      .map((h, i) => ({
        id: 'otd-hl-' + mm + dd + '-' + i,
        kind: 'holiday',
        title: stripHtml((h.pages[0].titles && h.pages[0].titles.normalized) || h.title || 'Observance'),
        summary: stripHtml(h.text),
        image: (h.pages[0].thumbnail && h.pages[0].thumbnail.source) || '',
        source: 'Wikipedia · Observances',
        url: (h.pages[0].content_urls && h.pages[0].content_urls.desktop && h.pages[0].content_urls.desktop.page) || 'https://en.wikipedia.org/',
        tag: 'Holiday / Observance'
      }));

    return { events, births, holidays, dayLabel };
  }

  async function fetchWikipediaFeatured(dateObj, timeoutMs) {
    const d = dateObj ? new Date(dateObj) : new Date();
    const yyyy = d.getUTCFullYear();
    const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
    const dd = String(d.getUTCDate()).padStart(2, '0');
    const url = 'https://en.wikipedia.org/api/rest_v1/feed/featured/' + yyyy + '/' + mm + '/' + dd;
    const data = await fetchJson(url, timeoutMs || 4500);
    const items = [];
    if (data && data.tfa) {
      const t = data.tfa;
      items.push({
        id: 'wiki-tfa-' + (t.pageid || dd),
        title: stripHtml((t.titles && t.titles.normalized) || 'Featured Article'),
        summary: stripHtml(t.extract || t.description || '').slice(0, 380),
        image: (t.thumbnail && t.thumbnail.source) || '',
        source: 'Wikipedia · Today’s Featured Article',
        url: (t.content_urls && t.content_urls.desktop && t.content_urls.desktop.page) || 'https://en.wikipedia.org/wiki/Main_Page',
        tag: 'Featured on Wikipedia'
      });
    }
    if (data && Array.isArray(data.mostread && data.mostread.articles)) {
      data.mostread.articles.slice(0, 6).forEach((a, i) => {
        if (!a || !a.titles) return;
        items.push({
          id: 'wiki-mr-' + (a.pageid || i),
          title: stripHtml(a.titles.normalized || a.titles.display),
          summary: stripHtml(a.extract || a.description || '').slice(0, 300),
          image: (a.thumbnail && a.thumbnail.source) || '',
          source: 'Wikipedia · Trending Today',
          url: (a.content_urls && a.content_urls.desktop && a.content_urls.desktop.page) || 'https://en.wikipedia.org/',
          tag: 'Trending on Wikipedia'
        });
      });
    }
    return items;
  }

  // --- Live Source 3: Open Trivia DB (All 22 Categories + Session Anti-Repeat Token + Difficulty!) ---
  let otdbSessionToken = '';
  const ALL_OTDB_CAT_IDS = [9, 10, 11, 12, 14, 15, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32];
  const recentlyServedQuestionKeys = new Set();

  async function ensureOtdbToken(timeoutMs) {
    if (otdbSessionToken) return otdbSessionToken;
    try {
      const d = await fetchJson('https://opentdb.com/api_token.php?command=request', timeoutMs || 2400);
      if (d && d.response_code === 0 && d.token) {
        otdbSessionToken = d.token;
        return otdbSessionToken;
      }
    } catch (e) {}
    return '';
  }

  async function fetchOpenTriviaCategory(categoryId, amount, difficulty, timeoutMs) {
    const count = Math.max(3, Math.min(25, Number(amount) || 12));
    let url = 'https://opentdb.com/api.php?amount=' + count + '&type=multiple&encode=url3986';
    if (categoryId) url += '&category=' + encodeURIComponent(categoryId);
    if (difficulty && ['easy', 'medium', 'hard'].includes(String(difficulty).toLowerCase())) {
      url += '&difficulty=' + String(difficulty).toLowerCase();
    }
    if (otdbSessionToken) url += '&token=' + encodeURIComponent(otdbSessionToken);

    let data = await fetchJson(url, timeoutMs || 4200).catch(() => null);
    if (data && data.response_code === 4 && otdbSessionToken) {
      await fetchJson('https://opentdb.com/api_token.php?command=reset&token=' + encodeURIComponent(otdbSessionToken), 2000).catch(() => null);
      data = await fetchJson(url, timeoutMs || 4200).catch(() => null);
    }
    if ((!data || data.response_code !== 0) && difficulty && categoryId) {
      // Retry without strict difficulty if a niche category has few questions of that difficulty
      const retryUrl = 'https://opentdb.com/api.php?amount=' + count + '&category=' + encodeURIComponent(categoryId) + '&type=multiple&encode=url3986';
      data = await fetchJson(retryUrl, timeoutMs || 4200).catch(() => null);
    }
    if (!data || data.response_code !== 0 || !Array.isArray(data.results)) return [];

    return data.results.map((r) => {
      const q = stripHtml(decodeURIComponent(r.question || ''));
      const correct = stripHtml(decodeURIComponent(r.correct_answer || ''));
      const wrong = (r.incorrect_answers || []).map(x => stripHtml(decodeURIComponent(x)));
      const cat = stripHtml(decodeURIComponent(r.category || 'General Knowledge'));
      const four = shuffle([correct, ...wrong]).slice(0, 4);
      const correctIdx = four.findIndex(x => x.toLowerCase() === correct.toLowerCase());
      if (!q || four.length < 4 || correctIdx < 0) return null;
      return {
        id: 'otdb-' + (categoryId || 'all') + '-' + Math.abs(hashStr(q)).toString(36),
        q: q,
        a: four,
        correct: correctIdx,
        why: 'Correct answer: ' + correct + '. Learn more about ' + correct + ' on Wikipedia.',
        hint: 'Category: ' + cat + ' · Level: ' + (r.difficulty || 'medium'),
        subject: 'general',
        topic: cat,
        difficulty: r.difficulty === 'hard' ? 'hard' : r.difficulty === 'easy' ? 'easy' : 'medium',
        source: { label: 'Open Trivia DB · ' + cat, title: 'Learn about ' + correct, url: 'https://en.wikipedia.org/wiki/Special:Search?search=' + encodeURIComponent(correct) }
      };
    }).filter(Boolean);
  }

  // --- Live Source 3B: Numbers API (Real Math, Date & Number Facts from the Web!) ---
  async function fetchNumbersApiFacts(type, count, timeoutMs) {
    const t = ['math', 'trivia', 'date'].includes(type) ? type : 'trivia';
    const n = Math.max(1, Math.min(4, Number(count) || 2));
    const settled = await Promise.allSettled(
      Array.from({ length: n }, () => fetchJson('https://numbersapi.com/random/' + t + '?json', timeoutMs || 3500))
    );
    return settled
      .filter(r => r.status === 'fulfilled' && r.value && r.value.text && r.value.number !== undefined)
      .map(r => ({
        number: String(r.value.number),
        text: stripHtml(r.value.text),
        type: r.value.type || t,
        url: 'https://en.wikipedia.org/wiki/' + encodeURIComponent(String(r.value.number))
      }));
  }

  function generateNumbersQuestions(facts, count) {
    const list = (facts || []).filter(f => f && f.text && f.text.length >= 24 && f.text.length <= 195);
    if (!list.length) return [];
    const decoyPool = ['7', '12', '24', '42', '64', '100', '128', '256', '365', '1729', '1969', '2024', '88', '512', '1000'];
    return shuffle(list).slice(0, count || 3).map(f => {
      const wrong = shuffle(decoyPool.filter(x => x !== f.number)).slice(0, 3);
      if (wrong.length < 3) return null;
      const four = shuffle([f.number, ...wrong]);
      return {
        id: 'numapi-' + Math.abs(hashStr(f.text)).toString(36),
        q: 'Which number matches this live ' + (f.type === 'math' ? 'math' : 'web trivia') + ' fact: "' + f.text + '"?',
        a: four,
        correct: four.indexOf(f.number),
        why: f.text,
        hint: 'Think about famous numbers in ' + f.type + '.',
        subject: f.type === 'math' ? 'math' : 'general',
        topic: f.type === 'math' ? 'Mathematics' : 'Number Trivia',
        difficulty: 'medium',
        source: { label: 'Numbers API · Live Web', title: 'Number ' + f.number, url: f.url }
      };
    }).filter(Boolean);
  }

  function generateOnThisDayQuestions(otd, count) {
    const events = (otd && Array.isArray(otd.events) ? otd.events : []).filter(e => e && e.year && e.summary && e.summary.length >= 30 && e.summary.length <= 220);
    if (events.length < 4) return [];
    const yearsPool = [...new Set(events.map(e => Number(e.year)).filter(y => y >= 1450 && y <= 2026))];
    if (yearsPool.length < 4) return [];
    const picked = shuffle(events).slice(0, Math.max(2, Math.min(8, Number(count) || 5)));
    const qs = [];
    picked.forEach(ev => {
      const yr = String(ev.year);
      const decoys = shuffle(yearsPool.filter(y => String(y) !== yr && Math.abs(y - Number(ev.year)) >= 2 && Math.abs(y - Number(ev.year)) <= 70)).slice(0, 3).map(String);
      if (decoys.length === 3) {
        const four = shuffle([yr, ...decoys]);
        qs.push({
          id: 'otd-q-' + Math.abs(hashStr(ev.title + ev.summary)).toString(36),
          q: 'In what year did this historical event take place: "' + (ev.summary.length > 128 ? ev.summary.slice(0, 125) + '…' : ev.summary) + '"?',
          a: four,
          correct: four.indexOf(yr),
          why: ev.summary + ' (Year: ' + yr + ').',
          hint: 'Featured on Wikipedia On This Day.',
          subject: 'general',
          topic: 'Today in History',
          difficulty: 'medium',
          source: { label: ev.source || 'Wikipedia · On This Day', title: ev.title, url: ev.url }
        });
      }
    });
    return qs;
  }

  // --- Live Source 4: NASA Image & Video Library + NASA APOD ---
  async function fetchNasaLibrary(query, limit, timeoutMs) {
    const count = Math.max(3, Math.min(16, Number(limit) || 10));
    const url = 'https://images-api.nasa.gov/search?q=' + encodeURIComponent(query || 'universe') + '&media_type=image&page_size=' + count;
    const data = await fetchJson(url, timeoutMs || 4800);
    const items = data && data.collection && Array.isArray(data.collection.items) ? data.collection.items : [];
    return items.map((it, i) => {
      const meta = (it.data && it.data[0]) || {};
      const title = stripHtml(meta.title || '');
      const desc = stripHtml(meta.description || '').slice(0, 340);
      const img = (it.links && it.links[0] && it.links[0].href) ? it.links[0].href : '';
      if (!title || !desc || desc.length < 35) return null;
      return {
        id: 'nasa-lib-' + (meta.nasa_id || i),
        title: title,
        summary: desc,
        image: img,
        source: 'NASA Image Library' + (meta.date_created ? ' · ' + String(meta.date_created).slice(0, 10) : ''),
        url: 'https://images.nasa.gov/details/' + encodeURIComponent(meta.nasa_id || ''),
        tag: (meta.center || 'NASA') + ' Space'
      };
    }).filter(Boolean);
  }

  async function fetchNasaApodBatch(count, timeoutMs) {
    const n = Math.max(1, Math.min(6, Number(count) || 4));
    const url = 'https://api.nasa.gov/planetary/apod?api_key=DEMO_KEY&count=' + n;
    const data = await fetchJson(url, timeoutMs || 4500);
    const list = Array.isArray(data) ? data : (data ? [data] : []);
    return list.filter(x => x && x.title && x.explanation && x.media_type === 'image').map((x, i) => ({
      id: 'nasa-apod-' + (x.date || i),
      title: stripHtml(x.title),
      summary: stripHtml(x.explanation).slice(0, 380),
      image: x.url || '',
      source: 'NASA · Astronomy Picture of the Day' + (x.date ? ' (' + x.date + ')' : ''),
      url: x.hdurl || x.url || 'https://apod.nasa.gov/',
      tag: 'NASA APOD · ' + (x.date || 'Space')
    }));
  }

  // --- Live Source 5: REST Countries (All 250+ Countries on Earth!) ---
  async function fetchAllCountries(timeoutMs) {
    const cached = getCached('restcountries-all', 60 * 60 * 1000);
    if (cached) return cached;
    const url = 'https://restcountries.com/v3.1/all?fields=name,capital,region,subregion,population,currencies,languages,flags,flag,area,cca3';
    const data = await fetchJson(url, timeoutMs || 5000);
    if (!Array.isArray(data) || !data.length) return CORE_COUNTRIES.slice();
    const mapped = data.map(c => {
      const name = (c.name && c.name.common) ? c.name.common : '';
      const capital = Array.isArray(c.capital) && c.capital.length ? c.capital.join(', ') : 'None / N/A';
      const curr = c.currencies ? Object.values(c.currencies).map(x => x.name + (x.symbol ? ' (' + x.symbol + ')' : '')).join(', ') : '—';
      const langs = c.languages ? Object.values(c.languages).slice(0, 3).join(', ') : '—';
      const pop = Number(c.population) || 0;
      const popText = pop >= 1e9 ? (pop / 1e9).toFixed(2) + 'B' : pop >= 1e6 ? (pop / 1e6).toFixed(1) + 'M' : pop >= 1e3 ? Math.round(pop / 1e3) + 'K' : String(pop);
      return {
        name: name,
        capital: capital,
        region: c.region || 'World',
        subregion: c.subregion || '',
        population: pop,
        populationText: popText,
        currencies: curr,
        languages: langs,
        flag: c.flag || '🌍',
        flagImg: (c.flags && (c.flags.svg || c.flags.png)) ? (c.flags.svg || c.flags.png) : '',
        area: Number(c.area) || 0,
        wiki: 'https://en.wikipedia.org/wiki/' + encodeURIComponent(name.replace(/ /g, '_'))
      };
    }).filter(c => c.name).sort((a, b) => a.name.localeCompare(b.name));
    setCached('restcountries-all', mapped);
    return mapped;
  }

  function generateCountriesQuiz(countries, count) {
    const pool = (countries && countries.length >= 8) ? countries : CORE_COUNTRIES;
    const validCaps = pool.filter(c => c.capital && c.capital !== 'None / N/A' && c.capital.length <= 34);
    const validCurr = pool.filter(c => c.currencies && c.currencies !== '—' && c.currencies.length <= 32);
    const validFlag = pool.filter(c => c.name && (c.flagImg || (c.flag && c.flag.length <= 4)));
    const validPop = pool.filter(c => Number(c.population) >= 100000 && c.name.length <= 28);
    const pickedCountries = shuffle(validCaps).slice(0, Math.max(3, Math.min(15, Number(count) || 10)));
    const qs = [];
    const salt = Math.floor(Math.random() * 100000).toString(36);

    function pushCountryQ(id, prompt, correctVal, decoyVals, why, hint, topicTag, diff, c) {
      const cleanDecoys = [...new Set(decoyVals.filter(d => d && d.toLowerCase() !== String(correctVal).toLowerCase()))].slice(0, 3);
      if (cleanDecoys.length < 3) return;
      const four = shuffle([String(correctVal), ...cleanDecoys.map(String)]);
      const correctIdx = four.indexOf(String(correctVal));
      if (correctIdx < 0) return;
      qs.push({
        id: id + '-' + salt,
        q: prompt,
        a: four,
        correct: correctIdx,
        why: why,
        hint: hint,
        subject: 'general',
        topic: topicTag,
        difficulty: diff || 'medium',
        source: { label: 'REST Countries / Wikipedia', title: c.name, url: c.wiki }
      });
    }

    pickedCountries.forEach((c, idx) => {
      const mode = idx % 5;
      if (mode === 0 && validCaps.length >= 4) {
        const decoys = shuffle(validCaps.filter(x => x.capital !== c.capital && x.name !== c.name)).slice(0, 3).map(x => x.capital);
        pushCountryQ('ctry-cap-' + Math.abs(hashStr(c.name)).toString(36),
          'What is the capital city of ' + c.name + ' ' + (c.flag || '') + '?',
          c.capital, decoys,
          c.capital + ' is the capital of ' + c.name + ' (' + c.region + '). Population: ' + (c.populationText || Number(c.population || 0).toLocaleString()) + '.',
          'Region: ' + c.region + (c.subregion ? ' · ' + c.subregion : ''), 'World Capitals', 'easy', c);
      } else if (mode === 1 && validCaps.length >= 4) {
        const decoys = shuffle(validCaps.filter(x => x.name !== c.name && x.capital !== c.capital)).slice(0, 3).map(x => x.name);
        pushCountryQ('ctry-rev-' + Math.abs(hashStr(c.name + '-rev')).toString(36),
          'Which country has ' + c.capital + ' as its capital in ' + (c.subregion || c.region) + '?',
          c.name, decoys,
          c.capital + ' is the capital city of ' + c.name + ' ' + (c.flag || '') + '.',
          'Flag: ' + (c.flag || '🌍') + ' · Region: ' + c.region, 'World Capitals', 'medium', c);
      } else if (mode === 2 && validFlag.length >= 4) {
        const decoys = shuffle(validFlag.filter(x => x.name !== c.name)).slice(0, 3).map(x => x.name);
        pushCountryQ('ctry-flg-' + Math.abs(hashStr(c.name + '-f')).toString(36),
          'Which nation uses the flag ' + (c.flag || '') + ' and is located in ' + c.region + '?',
          c.name, decoys,
          c.name + ' (' + (c.flag || '') + ') has its capital in ' + c.capital + '.',
          'Capital: ' + c.capital, 'Flags & Nations', 'easy', c);
      } else if (mode === 3 && validCurr.length >= 4) {
        const decoys = shuffle(validCurr.filter(x => x.currencies !== c.currencies && x.name !== c.name)).slice(0, 3).map(x => x.currencies);
        pushCountryQ('ctry-cur-' + Math.abs(hashStr(c.name + '-c')).toString(36),
          'What currency is used in ' + c.name + ' ' + (c.flag || '') + '?',
          c.currencies, decoys,
          c.name + ' uses the ' + c.currencies + '. Its capital is ' + c.capital + ' in ' + c.region + '.',
          'Think of the local currency of ' + c.capital + '.', 'World Currencies', 'medium', c);
      } else if (validPop.length >= 4) {
        // Largest population among 4 random nations!
        const group = shuffle([c, ...shuffle(validPop.filter(x => x.name !== c.name && Math.abs(Number(x.population) - Number(c.population)) > 2000000)).slice(0, 3)]);
        if (group.length === 4) {
          const sorted = group.slice().sort((a, b) => Number(b.population) - Number(a.population));
          const biggest = sorted[0];
          if (Number(biggest.population) > Number(sorted[1].population) * 1.15) {
            pushCountryQ('ctry-pop-' + Math.abs(hashStr(biggest.name + sorted.map(x => x.name).join(''))).toString(36),
              'Which of these four countries has the largest population?',
              biggest.name, sorted.slice(1).map(x => x.name),
              biggest.name + ' has ~' + (biggest.populationText || (Number(biggest.population) / 1e6).toFixed(1) + 'M') + ' people — more than ' + sorted.slice(1).map(x => x.name).join(', ') + '.',
              'One of these four is significantly more populous than the other three.', 'World Geography', 'hard', biggest);
          }
        }
      }
    });

    return qs.filter(q => q.a.length === 4 && q.correct >= 0);
  }

  // --- Live Source 6: Open Library Search API ---
  async function searchOpenLibrary(query, limit, timeoutMs) {
    const count = Math.max(3, Math.min(15, Number(limit) || 8));
    const url = 'https://openlibrary.org/search.json?q=' + encodeURIComponent(query || 'science') +
      '&limit=' + count + '&fields=title,author_name,first_publish_year,subject,key,cover_i';
    const data = await fetchJson(url, timeoutMs || 4800);
    const docs = Array.isArray(data && data.docs) ? data.docs : [];
    return docs.map((d, i) => {
      const title = stripHtml(d.title);
      const author = Array.isArray(d.author_name) && d.author_name.length ? d.author_name.slice(0, 2).join(' & ') : 'Classic Author';
      const year = d.first_publish_year || '';
      const subj = Array.isArray(d.subject) && d.subject.length ? d.subject.slice(0, 3).join(' · ') : 'Open Library Book';
      const cover = d.cover_i ? ('https://covers.openlibrary.org/b/id/' + d.cover_i + '-M.jpg') : '';
      if (!title) return null;
      return {
        id: 'ol-' + Math.abs(hashStr(title + author)).toString(36),
        title: title,
        author: author,
        year: year,
        subject: subj,
        summary: 'Written by ' + author + (year ? ' (first published ' + year + ')' : '') + '. Topics: ' + subj + '.',
        image: cover,
        source: 'Open Library',
        url: d.key ? ('https://openlibrary.org' + d.key) : ('https://openlibrary.org/search?q=' + encodeURIComponent(title)),
        tag: year ? 'Published ' + year : 'Book'
      };
    }).filter(Boolean);
  }

  function generateBooksQuiz(books, count) {
    const pool = (books && books.length >= 6) ? books : CORE_BOOKS;
    const usable = pool.filter(b => b.title && b.author && b.author !== 'Classic Author');
    if (usable.length < 4) return [];
    const picked = shuffle(usable).slice(0, Math.max(3, Math.min(10, Number(count) || 6)));
    const qs = [];
    picked.forEach((b, idx) => {
      const others = shuffle(usable.filter(x => x.title !== b.title && x.author !== b.author));
      if (others.length < 3) return;
      if (idx % 2 === 0) {
        const four = shuffle([b.author, others[0].author, others[1].author, others[2].author]);
        qs.push({
          id: 'bk-aut-' + Math.abs(hashStr(b.title + b.author)).toString(36),
          q: 'Who wrote the book "' + b.title + '"' + (b.year ? ' (' + b.year + ')' : '') + '?',
          a: four,
          correct: four.indexOf(b.author),
          why: '"' + b.title + '" was written by ' + b.author + (b.year ? ', first published in ' + b.year : '') + '.',
          hint: 'Subject: ' + (b.subject || 'Literature'),
          subject: 'general',
          topic: 'Books & Authors',
          difficulty: 'medium',
          source: { label: 'Open Library', title: b.title, url: b.url }
        });
      } else {
        const four = shuffle([b.title, others[0].title, others[1].title, others[2].title]);
        qs.push({
          id: 'bk-ttl-' + Math.abs(hashStr(b.author + b.title)).toString(36),
          q: 'Which of these books was written by ' + b.author + '?',
          a: four,
          correct: four.indexOf(b.title),
          why: b.author + ' wrote "' + b.title + '"' + (b.year ? ' in ' + b.year : '') + '.',
          hint: 'Published topic: ' + (b.subject || 'Literature'),
          subject: 'general',
          topic: 'Books & Authors',
          difficulty: 'medium',
          source: { label: 'Open Library', title: b.title, url: b.url }
        });
      }
    });
    return qs;
  }

  // --- Dynamic Quiz Synthesizer from ANY live encyclopedia / internet articles! ---
  function synthesizeQuizFromArticles(articles, topicLabel, count, subjectKey) {
    const usable = (articles || []).filter(a => a && a.title && a.summary && a.summary.length >= 45 && a.title.length <= 48);
    if (usable.length < 4) return [];
    const n = Math.max(3, Math.min(12, Number(count) || 8));
    const picked = shuffle(usable).slice(0, n);
    const qs = [];

    picked.forEach((art, idx) => {
      const firstSent = (art.summary.match(/^[^.!?]{30,180}[.!?]/) || [art.summary.slice(0, 150)])[0].trim();
      const others = shuffle(usable.filter(x => x.title.toLowerCase() !== art.title.toLowerCase()));
      if (others.length < 3) return;
      const decoys = [others[0].title, others[1].title, others[2].title];

      let prompt = '';
      if (!firstSent.toLowerCase().includes(art.title.toLowerCase())) {
        prompt = 'Which topic matches this real ' + (art.source || 'internet') + ' summary: "' + firstSent + '"?';
      } else {
        const escRe = art.title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const cloze = firstSent.replace(new RegExp(escRe, 'gi'), '_____');
        prompt = 'Fill in the missing term from ' + (art.source || 'the web') + ': "' + cloze + '"';
      }

      const four = shuffle([art.title, ...decoys]);
      qs.push({
        id: 'syn-' + Math.abs(hashStr(art.title + prompt)).toString(36),
        q: prompt,
        a: four,
        correct: four.indexOf(art.title),
        why: art.summary.slice(0, 280),
        hint: 'Topic: ' + (art.tag || topicLabel || 'Encyclopedia'),
        subject: subjectKey || 'general',
        topic: art.tag || topicLabel || 'Web Discovery',
        difficulty: 'medium',
        source: { label: art.source || 'Wikipedia', title: art.title, url: art.url || ('https://en.wikipedia.org/wiki/' + encodeURIComponent(art.title.replace(/ /g, '_'))) }
      });
    });
    return qs;
  }

  // --- Unified Multi-Source Section Aggregator (Used by EVERY Subject Hub & Daily Web Page!) ---
  async function getSectionKnowledge(sectionKey, opts) {
    const o = opts || {};
    const cfg = SECTION_CONFIGS[sectionKey] || SECTION_CONFIGS.general;
    const offset = Math.max(0, Number(o.offset) || 0);
    const cacheKey = 'sec-' + cfg.key + '-' + offset + '-' + utcDateKey() + (o.fresh ? '-' + Date.now() : '');
    if (!o.fresh && offset === 0) {
      const hit = getCached(cacheKey, 12 * 60 * 1000);
      if (hit) return hit;
    }

    // Check bundled daily internet feed first when offset === 0 and !fresh (instant zero-latency boost!)
    let bundledSection = null;
    if (!o.fresh && offset === 0 && o.allowBundled !== false) {
      try {
        const bundled = await fetchJson('./data/internet-feed.json', 2000);
        if (bundled && bundled.date === utcDateKey() && bundled.sections && bundled.sections[cfg.key]) {
          bundledSection = bundled.sections[cfg.key];
        }
      } catch {}
    }

    const tasks = [];
    // 1. Wikipedia live search, category & random fetch (multiple queries in parallel!)
    const cats = o.fresh ? shuffle(cfg.wikiCategories) : cfg.wikiCategories;
    cats.slice(0, 2).forEach(cat => {
      tasks.push(fetchWikipediaCategory(cat, 8, 3600).catch(() => []));
    });
    if (cfg.wikiQueries && cfg.wikiQueries.length) {
      const q = o.fresh ? shuffle(cfg.wikiQueries)[0] : cfg.wikiQueries[0];
      tasks.push(searchWikipedia(q, { limit: 10, offset: offset, fresh: !!o.fresh, tag: cfg.name, timeoutMs: 3800 }).catch(() => []));
    }
    if (o.fresh && (cfg.key === 'daily' || cfg.key === 'general')) {
      tasks.push(fetchWikipediaRandom(10, 3600).catch(() => []));
    }
    // 2. Open Trivia DB (real live trivia with anti-repeat token!)
    const triviaCats = o.fresh ? shuffle(cfg.triviaCategories || [9]).slice(0, 3) : (cfg.triviaCategories || [9]).slice(0, 3);
    const triviaQsPromise = (async () => {
      if (o.fresh) await ensureOtdbToken(1800);
      return Promise.allSettled(triviaCats.map(catId => fetchOpenTriviaCategory(catId, 10, null, 3800)));
    })();
    // 3. Optional NASA / Countries / OnThisDay / OpenLibrary / NumbersAPI per section!
    let nasaPromise = Promise.resolve([]);
    if (cfg.useNasa || cfg.nasaQuery || cfg.key === 'physics' || cfg.key === 'daily') {
      nasaPromise = cfg.useNasa ? fetchNasaApodBatch(4, 3600).catch(() => []) : fetchNasaLibrary(cfg.nasaQuery || 'space', 6, 3600).catch(() => []);
    }
    let countriesPromise = Promise.resolve([]);
    if (cfg.useCountries) {
      countriesPromise = fetchAllCountries(3800).catch(() => CORE_COUNTRIES.slice());
    }
    let otdPromise = Promise.resolve({ events: [], births: [], holidays: [], dayLabel: '' });
    if (cfg.useOnThisDay) {
      otdPromise = fetchOnThisDayAll(new Date(), 3800).catch(() => ({ events: [], births: [], holidays: [], dayLabel: '' }));
    }
    let booksPromise = Promise.resolve([]);
    if (cfg.openLibraryQuery || cfg.useOpenLibrary) {
      const olQ = o.fresh && cfg.key === 'daily' ? shuffle(['world literature', 'science books', 'history biography', 'popular science'])[0] : (cfg.openLibraryQuery || 'science history');
      booksPromise = searchOpenLibrary(olQ, 6, 3600).catch(() => []);
    }
    let numbersPromise = Promise.resolve([]);
    if (cfg.useNumbersApi || cfg.key === 'math' || cfg.key === 'daily') {
      numbersPromise = fetchNumbersApiFacts(cfg.key === 'math' ? 'math' : 'trivia', 2, 3200).catch(() => []);
    }

    const [articleChunks, triviaSettled, nasaItems, countries, otd, books, numFacts] = await Promise.all([
      Promise.all(tasks),
      triviaQsPromise,
      nasaPromise,
      countriesPromise,
      otdPromise,
      booksPromise,
      numbersPromise
    ]);

    const liveArticles = articleChunks.flat();
    const triviaQuestions = triviaSettled
      .filter(r => r.status === 'fulfilled')
      .flatMap(r => r.value || []);

    // Deduplicate articles — ALWAYS put live internet articles FIRST!
    const seenT = new Set();
    const articles = [];
    const addArticles = list => {
      (list || []).forEach(a => {
        if (!a || !a.title || !a.summary) return;
        const k = a.title.toLowerCase().trim();
        if (seenT.has(k)) return;
        seenT.add(k);
        articles.push(a);
      });
    };

    if (o.fresh) {
      addArticles(shuffle(liveArticles));
    } else {
      addArticles(liveArticles);
      if (bundledSection && Array.isArray(bundledSection.articles)) addArticles(bundledSection.articles);
    }
    addArticles(nasaItems);
    if (otd && otd.events) addArticles(otd.events.slice(0, 5));
    addArticles(books.slice(0, 4).map(b => ({ ...b, source: 'Open Library' })));
    if (numFacts.length) {
      addArticles(numFacts.map((f, i) => ({
        id: 'num-art-' + i + '-' + hashStr(f.text),
        title: 'Number ' + f.number + ' (' + f.type + ')',
        summary: f.text,
        image: '',
        source: 'Numbers API',
        url: f.url,
        tag: 'Live Math Fact'
      })));
    }

    // Only use encyclopedia articles if live internet returned fewer than 6 articles (e.g. offline/airplane mode)
    if (articles.length < 6) {
      const vaultPool = cfg.key === 'daily'
        ? [].concat(ENCYCLOPEDIA_VAULT.science || [], ENCYCLOPEDIA_VAULT.space, ENCYCLOPEDIA_VAULT.general, ENCYCLOPEDIA_VAULT.africa, ENCYCLOPEDIA_VAULT.tech, ENCYCLOPEDIA_VAULT.biology, ENCYCLOPEDIA_VAULT.math)
        : (ENCYCLOPEDIA_VAULT[cfg.key] || ENCYCLOPEDIA_VAULT.general);
      addArticles(o.fresh ? shuffle(vaultPool) : vaultPool);
    }

    // Build a ready-to-play 100% live internet quiz for THIS section!
    let extraQuizQs = [];
    if (countries && countries.length >= 6 && (cfg.useCountries || cfg.key === 'general' || cfg.key === 'daily')) {
      extraQuizQs = extraQuizQs.concat(generateCountriesQuiz(countries, 5));
    }
    if (books && books.length >= 4 && (cfg.openLibraryQuery || cfg.useOpenLibrary)) {
      extraQuizQs = extraQuizQs.concat(generateBooksQuiz(books, 4));
    }
    if (otd && otd.events && otd.events.length >= 4) {
      extraQuizQs = extraQuizQs.concat(generateOnThisDayQuestions(otd, 4));
    }
    if (numFacts && numFacts.length) {
      extraQuizQs = extraQuizQs.concat(generateNumbersQuestions(numFacts, 2));
    }
    const synthQs = synthesizeQuizFromArticles(articles, cfg.name, 8, cfg.key);
    const combinedQuiz = [];
    const seenQ = new Set();
    const rawQuizPool = [].concat(shuffle(triviaQuestions), shuffle(extraQuizQs), shuffle(synthQs));
    // Prefer unseen questions first!
    const orderedQuiz = o.fresh
      ? rawQuizPool.slice().sort((a, b) => (recentlyServedQuestionKeys.has(a.q.toLowerCase()) ? 1 : 0) - (recentlyServedQuestionKeys.has(b.q.toLowerCase()) ? 1 : 0))
      : rawQuizPool;

    orderedQuiz.forEach(q => {
      if (!q || !q.q || !Array.isArray(q.a) || q.a.length !== 4) return;
      const k = q.q.toLowerCase().trim();
      if (seenQ.has(k)) return;
      seenQ.add(k);
      combinedQuiz.push(q);
    });

    const sources = [];
    if (liveArticles.length) sources.push('Wikipedia Live (' + liveArticles.length + ')');
    if (triviaQuestions.length) sources.push('Open Trivia DB');
    if (nasaItems.length) sources.push('NASA Space');
    if (countries && countries.length > CORE_COUNTRIES.length) sources.push('REST Countries (' + countries.length + ' nations)');
    if (otd && (otd.events.length || otd.births.length)) sources.push('Wikipedia On This Day');
    if (books.length) sources.push('Open Library');
    if (numFacts.length) sources.push('Numbers API');
    if (!sources.length) sources.push('Encyclopedia Reference (Offline Mode)');

    const quizOut = shuffle(combinedQuiz).slice(0, o.quizCount || 10);
    const result = {
      section: cfg.key,
      name: cfg.name,
      icon: cfg.icon,
      color: cfg.color,
      blurb: cfg.blurb,
      date: utcDateKey(),
      fetchedAt: new Date().toISOString(),
      liveWebCount: liveArticles.length + triviaQuestions.length + nasaItems.length + books.length + numFacts.length,
      sources: [...new Set(sources)],
      articles: articles.slice(0, Math.max(18, o.limit || 24)),
      triviaQuestions: triviaQuestions.slice(0, 20),
      quizQuestions: quizOut,
      questions: quizOut,
      nasaItems: nasaItems,
      countries: (countries || []).slice(0, 250),
      onThisDay: otd,
      books: books
    };

    if (!o.fresh && offset === 0) setCached(cacheKey, result);
    return result;
  }

  // --- UNIFIED 100% LIVE INTERNET QUIZ GENERATOR (Zero Default Question Banks!) ---
  async function generateFreshInternetQuiz(opts) {
    const o = opts || {};
    const rawSubj = String(o.subject || 'mixed').toLowerCase().trim();
    const topicQuery = String(o.topic || '').trim();
    const count = Math.max(3, Math.min(20, Number(o.count) || 10));
    const rawDiff = String(o.difficulty || '').toLowerCase().trim();
    const difficulty = ['easy', 'medium', 'hard'].includes(rawDiff) ? rawDiff : null;
    const avoidSeen = o.avoidSeen !== false;
    const timeoutMs = Number(o.timeoutMs) || 3800;

    const isCustomTopic = Boolean(topicQuery && !['mixed', 'daily', 'blitz', 'general', 'math', 'physics', 'chemistry', 'biology', 'tech'].includes(topicQuery.toLowerCase()));
    const subj = isCustomTopic ? 'custom' : (SECTION_CONFIGS[rawSubj] ? rawSubj : 'daily');

    if (typeof fetch !== 'function') {
      return buildOfflineFallbackQuiz(subj, topicQuery, count, difficulty);
    }

    const sources = [];
    const collected = [];
    const pushSource = (label, qs) => {
      if (Array.isArray(qs) && qs.length) {
        sources.push(label);
        collected.push(...qs);
      }
    };

    await ensureOtdbToken(1800);

    const tasks = [];

    if (isCustomTopic) {
      // Custom topic from the user (e.g. "Nigeria", "Artificial Intelligence", "Black Holes", "Anime", "World War II")
      const tl = topicQuery.toLowerCase();
      const isSpace = /space|planet|mars|moon|star|galaxy|nasa|black hole|sun|cosmos|astronomy|universe/.test(tl);
      const isGeo = /country|countries|world|africa|nigeria|geography|capital|flag|nation/.test(tl);
      const isMath = /math|number|algebra|geometry|prime/.test(tl);
      const isSci = /science|physics|chemistry|biology|nature|animal|plant|ocean/.test(tl);
      const isTech = /tech|computer|code|software|ai|internet|gadget|invention/.test(tl);
      const isHist = /history|ancient|war|empire|kingdom|civilization/.test(tl);
      const isBook = /book|literature|novel|author|poem/.test(tl);

      tasks.push(searchWikipedia(topicQuery, { limit: 16, fresh: true, tag: 'Wikipedia · ' + topicQuery, timeoutMs })
        .then(arts => {
          let list = arts;
          if (isGeo && /africa|nigeria/.test(tl)) {
            tasks.push(searchWikipedia('Nigeria African history culture', { limit: 10, fresh: true, tag: 'Wikipedia · Africa', timeoutMs })
              .then(a2 => { pushSource('Wikipedia Live', synthesizeQuizFromArticles(list.concat(a2), topicQuery, count, 'general')); })
              .catch(() => pushSource('Wikipedia Live', synthesizeQuizFromArticles(list, topicQuery, count, 'general'))));
          } else {
            pushSource('Wikipedia Live (' + topicQuery + ')', synthesizeQuizFromArticles(list, topicQuery, Math.max(count, 10), 'general'));
          }
        }).catch(() => []));

      // Second diverse Wikipedia query with random article blend so there are always >= 8 crisp options
      tasks.push(searchWikipedia(topicQuery + ' facts', { limit: 12, fresh: true, tag: 'Wikipedia', timeoutMs })
        .then(arts => pushSource('Wikipedia Encyclopedia', synthesizeQuizFromArticles(arts, topicQuery, 8, 'general')))
        .catch(() => []));

      if (isSpace) {
        tasks.push(Promise.allSettled([fetchNasaApodBatch(4, timeoutMs), fetchNasaLibrary(topicQuery, 8, timeoutMs)])
          .then(([apod, lib]) => {
            const arts = [].concat(apod.status === 'fulfilled' ? apod.value : [], lib.status === 'fulfilled' ? lib.value : []);
            pushSource('NASA Space', synthesizeQuizFromArticles(arts, topicQuery, 8, 'physics'));
          }).catch(() => []));
      }
      if (isGeo) {
        tasks.push(fetchAllCountries(timeoutMs).then(all => {
          const filtered = /africa|nigeria/i.test(topicQuery) ? all.filter(c => c.region === 'Africa') : all;
          pushSource('REST Countries (' + filtered.length + ' nations)', generateCountriesQuiz(filtered, count));
        }).catch(() => []));
      }
      if (isMath) {
        tasks.push(fetchNumbersApiFacts('math', 3, timeoutMs).then(f => pushSource('Numbers API', generateNumbersQuestions(f, 4))).catch(() => []));
      }
      if (isBook) {
        tasks.push(searchOpenLibrary(topicQuery, 10, timeoutMs).then(b => pushSource('Open Library', generateBooksQuiz(b, 6))).catch(() => []));
      }

      const triviaCat = isMath ? 19 : isTech ? 18 : isSci ? 17 : isHist ? 23 : isGeo ? 22 : isBook ? 10 : null;
      tasks.push(fetchOpenTriviaCategory(triviaCat, Math.max(8, count), difficulty, timeoutMs)
        .then(qs => {
          const matched = qs.filter(q => q.q.toLowerCase().includes(tl) || (q.a[q.correct] || '').toLowerCase().includes(tl) || (q.topic || '').toLowerCase().includes(tl));
          pushSource('Open Trivia DB', matched.length >= 3 ? matched : (triviaCat ? qs : qs.slice(0, 4)));
        }).catch(() => []));

      if (!isGeo && !isSpace) {
        tasks.push(fetchWikipediaRandom(10, timeoutMs)
          .then(arts => { if (collected.length < count) pushSource('Wikipedia Random', synthesizeQuizFromArticles(arts, topicQuery, 6, 'general')); })
          .catch(() => []));
      }
    } else if (subj === 'daily' || subj === 'blitz' || subj === 'mixed') {
      // Rich multi-source live internet blend — RANDOMIZED every single time so every play feels NEW!
      const randomCats = shuffle(ALL_OTDB_CAT_IDS).slice(0, 3);
      randomCats.forEach(catId => {
        tasks.push(fetchOpenTriviaCategory(catId, 10, difficulty, timeoutMs)
          .then(qs => pushSource('Open Trivia DB', qs))
          .catch(() => []));
      });
      tasks.push(fetchWikipediaRandom(14, timeoutMs)
        .then(arts => pushSource('Wikipedia Random', synthesizeQuizFromArticles(arts, 'Wikipedia Discovery', 8, 'general')))
        .catch(() => []));
      tasks.push(fetchOnThisDayAll(new Date(), timeoutMs)
        .then(otd => pushSource('Wikipedia On This Day', generateOnThisDayQuestions(otd, 6)))
        .catch(() => []));
      tasks.push(fetchAllCountries(timeoutMs)
        .then(ctry => pushSource('REST Countries (' + ctry.length + ' nations)', generateCountriesQuiz(ctry, 6)))
        .catch(() => []));
      tasks.push(fetchNasaApodBatch(3, timeoutMs)
        .then(items => {
          if (items.length >= 4) pushSource('NASA APOD', synthesizeQuizFromArticles(items, 'NASA Space', 4, 'physics'));
          else if (items.length >= 1) pushSource('NASA APOD', synthesizeQuizFromArticles([].concat(items, ENCYCLOPEDIA_VAULT.space), 'NASA Space', 4, 'physics'));
        }).catch(() => []));
      tasks.push(searchOpenLibrary(shuffle(['classic literature world', 'popular science', 'world history biography'])[0], 10, timeoutMs)
        .then(books => pushSource('Open Library', generateBooksQuiz(books, 4)))
        .catch(() => []));
      tasks.push(fetchNumbersApiFacts('trivia', 2, timeoutMs)
        .then(f => pushSource('Numbers API', generateNumbersQuestions(f, 3)))
        .catch(() => []));
    } else {
      // Subject-specific LIVE INTERNET QUIZ (math, physics, chemistry, general, biology, tech)!
      const cfg = SECTION_CONFIGS[subj] || SECTION_CONFIGS.general;
      const triviaCats = shuffle(cfg.triviaCategories || [9]).slice(0, 3);
      triviaCats.forEach(catId => {
        tasks.push(fetchOpenTriviaCategory(catId, 10, difficulty, timeoutMs)
          .then(qs => {
            // Tag subject cleanly
            qs.forEach(q => { if (!q.subject || q.subject === 'general') q.subject = cfg.key; });
            pushSource('Open Trivia DB · ' + cfg.name, qs);
          })
          .catch(() => []));
      });

      // Pull fresh rotating Wikipedia articles for this exact subject!
      const queries = shuffle(cfg.wikiQueries || [cfg.searchSeed || cfg.name]).slice(0, 2);
      queries.forEach(qStr => {
        tasks.push(searchWikipedia(qStr, { limit: 14, fresh: true, tag: cfg.name, timeoutMs })
          .then(arts => pushSource('Wikipedia Live · ' + cfg.name, synthesizeQuizFromArticles(arts, cfg.name, 7, cfg.key)))
          .catch(() => []));
      });

      const cats = shuffle(cfg.wikiCategories || []).slice(0, 2);
      cats.forEach(cat => {
        tasks.push(fetchWikipediaCategory(cat, 10, timeoutMs)
          .then(arts => pushSource('Wikipedia · ' + cat.replace(/_/g, ' '), synthesizeQuizFromArticles(arts, cfg.name, 6, cfg.key)))
          .catch(() => []));
      });

      if (cfg.useNumbersApi || subj === 'math') {
        tasks.push(fetchNumbersApiFacts('math', 3, timeoutMs)
          .then(f => pushSource('Numbers API (Math)', generateNumbersQuestions(f, 4).map(q => ({ ...q, subject: 'math' }))))
          .catch(() => []));
      }
      if (cfg.useNasa || subj === 'physics') {
        tasks.push(Promise.allSettled([fetchNasaApodBatch(4, timeoutMs), fetchNasaLibrary(cfg.nasaQuery || 'universe physics', 8, timeoutMs)])
          .then(([apod, lib]) => {
            const arts = [].concat(apod.status === 'fulfilled' ? apod.value : [], lib.status === 'fulfilled' ? lib.value : []);
            pushSource('NASA Space', synthesizeQuizFromArticles(arts, 'NASA Space & Physics', 6, 'physics'));
          }).catch(() => []));
      }
      if (cfg.useCountries || subj === 'general') {
        tasks.push(fetchAllCountries(timeoutMs)
          .then(ctry => pushSource('REST Countries (' + ctry.length + ' nations)', generateCountriesQuiz(ctry, 6)))
          .catch(() => []));
      }
      if (cfg.useOnThisDay || subj === 'general') {
        tasks.push(fetchOnThisDayAll(new Date(), timeoutMs)
          .then(otd => pushSource('Wikipedia On This Day', generateOnThisDayQuestions(otd, 5)))
          .catch(() => []));
      }
      if (cfg.openLibraryQuery) {
        tasks.push(searchOpenLibrary(cfg.openLibraryQuery, 10, timeoutMs)
          .then(books => pushSource('Open Library', generateBooksQuiz(books, 4)))
          .catch(() => []));
      }
    }

    await Promise.all(tasks);

    // Filter valid questions, deduplicate, prioritize unseen ones!
    const valid = collected.filter(q => q && q.q && Array.isArray(q.a) && q.a.length === 4 && Number.isInteger(q.correct) && q.correct >= 0 && q.correct <= 3);
    const seenPrompt = new Set();
    const dedup = [];
    valid.forEach(q => {
      const k = q.q.toLowerCase().replace(/\s+/g, ' ').trim();
      if (k.length < 10 || seenPrompt.has(k)) return;
      seenPrompt.add(k);
      dedup.push(q);
    });

    // Track recently seen in this session + prioritize unseen!
    const unseen = dedup.filter(q => !avoidSeen || !recentlyServedQuestionKeys.has(q.q.toLowerCase().trim()));
    const alreadySeen = dedup.filter(q => avoidSeen && recentlyServedQuestionKeys.has(q.q.toLowerCase().trim()));
    let picked = [].concat(shuffle(unseen), shuffle(alreadySeen)).slice(0, count);

    // If live web returned fewer than `count` (e.g. user is offline or strict network), top up dynamically with fresh procedural country/book/article questions (NEVER old default bank!)
    let offline = false;
    let offlineNotice = '';
    if (picked.length < count) {
      const need = count - picked.length;
      const extra = buildDynamicTopUpQuestions(subj, topicQuery, need + 4);
      extra.forEach(q => {
        if (picked.length >= count) return;
        const k = q.q.toLowerCase().trim();
        if (seenPrompt.has(k)) return;
        seenPrompt.add(k);
        picked.push(q);
      });
      if (!dedup.length) {
        offline = true;
        offlineNotice = 'Live web feeds couldn’t be reached right now (you may be offline). Connect to the internet for brand-new questions pulled fresh from Wikipedia, NASA, and global trivia every round.';
        sources.push('Offline World & Library Reference');
      } else {
        sources.push('World & Library Facts');
      }
    }

    picked.forEach(q => {
      recentlyServedQuestionKeys.add(q.q.toLowerCase().trim());
      if (recentlyServedQuestionKeys.size > 300) {
        const first = recentlyServedQuestionKeys.values().next().value;
        recentlyServedQuestionKeys.delete(first);
      }
    });

    const uniqueSources = [...new Set(sources)];
    return {
      subject: subj,
      topic: topicQuery || subj,
      difficulty: difficulty || 'mixed',
      fetchedAt: new Date().toISOString(),
      offline: offline,
      offlineNotice: offlineNotice,
      sources: uniqueSources,
      quizQuestions: shuffle(picked).slice(0, count),
      questions: shuffle(picked).slice(0, count)
    };
  }

  function buildDynamicTopUpQuestions(subj, topicQuery, need) {
    const list = [];
    if (subj === 'general' || subj === 'daily' || subj === 'custom' || subj === 'blitz' || subj === 'mixed') {
      list.push(...generateCountriesQuiz(CORE_COUNTRIES, Math.max(need, 6)));
      list.push(...generateBooksQuiz(CORE_BOOKS, 4));
    }
    const arts = subj === 'daily' || subj === 'mixed' || subj === 'blitz'
      ? [].concat(ENCYCLOPEDIA_VAULT.math, ENCYCLOPEDIA_VAULT.physics, ENCYCLOPEDIA_VAULT.tech, ENCYCLOPEDIA_VAULT.biology, ENCYCLOPEDIA_VAULT.space, ENCYCLOPEDIA_VAULT.africa, ENCYCLOPEDIA_VAULT.general)
      : (ENCYCLOPEDIA_VAULT[subj] || ENCYCLOPEDIA_VAULT.general);
    list.push(...synthesizeQuizFromArticles(shuffle(arts), topicQuery || subj, Math.max(need, 6), subj));
    return shuffle(list);
  }

  function buildOfflineFallbackQuiz(subj, topicQuery, count, difficulty) {
    const qs = buildDynamicTopUpQuestions(subj, topicQuery, count);
    return {
      subject: subj,
      topic: topicQuery || subj,
      difficulty: difficulty || 'mixed',
      fetchedAt: new Date().toISOString(),
      offline: true,
      offlineNotice: 'Live internet APIs aren’t available right now in this environment. Reconnect online to pull brand-new questions live from Wikipedia, NASA, Open Trivia DB, and 250+ countries.',
      sources: ['Offline World & Library Reference'],
      quizQuestions: qs.slice(0, count),
      questions: qs.slice(0, count)
    };
  }

  function escapeHtmlSimple(str) {
    return String(str || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  // --- Friendly Customer Loading Screen (Never leaves a blank screen!) ---
  function showInternetLoading(container, title, subtitle) {
    if (!container) return;
    container.innerHTML =
      '<div class="qz-shell-narrow">' +
        '<div class="qz-card qz-loading-card" role="status" aria-live="polite">' +
          '<div class="qz-spinner" aria-hidden="true"></div>' +
          '<span class="qz-eyebrow">FRESH FROM THE INTERNET</span>' +
          '<h2>' + escapeHtmlSimple(title || 'Fetching fresh questions from the web…') + '</h2>' +
          '<p class="qz-muted">' + escapeHtmlSimple(subtitle || 'Pulling brand-new facts from Wikipedia, Open Trivia DB, NASA & world databases so every round feels new.') + '</p>' +
          '<div class="qz-loading-sources">' +
            '<span>🌐 Wikipedia</span><span>🎯 Open Trivia</span><span>🚀 NASA</span><span>🌍 250+ Countries</span><span>📚 Open Library</span>' +
          '</div>' +
        '</div>' +
      '</div>';
  }

  // --- Friendly Customer Error / Retry Card (Never a scary crash or blank screen!) ---
  function renderInternetRetryCard(container, opts) {
    if (!container) return;
    const o = opts || {};
    container.innerHTML =
      '<div class="qz-shell-narrow">' +
        '<div class="qz-card qz-empty-box">' +
          '<span>🌐</span>' +
          '<h2>Couldn’t reach the internet right now</h2>' +
          '<p>' + escapeHtmlSimple(o.message || 'It looks like your connection is offline or taking a moment. Tap below to try again, or play a quick World & Library quiz.') + '</p>' +
          '<div class="qz-result-actions" style="justify-content:center;margin-top:16px;">' +
            '<button type="button" class="qz-btn primary" id="qzRetryInternetBtn">↻ Try Again Online</button>' +
            (o.onOfflinePlay ? '<button type="button" class="qz-btn secondary" id="qzOfflineFallbackBtn">🌍 Play World & Library Quiz</button>' : '') +
            (o.backHref ? '<a class="qz-btn secondary" href="' + escapeHtmlSimple(o.backHref) + '">' + escapeHtmlSimple(o.backLabel || 'Back Home') + '</a>' : '') +
          '</div>' +
        '</div>' +
      '</div>';
    const retryBtn = container.querySelector('#qzRetryInternetBtn');
    if (retryBtn && typeof o.onRetry === 'function') retryBtn.addEventListener('click', o.onRetry);
    const offBtn = container.querySelector('#qzOfflineFallbackBtn');
    if (offBtn && typeof o.onOfflinePlay === 'function') offBtn.addEventListener('click', o.onOfflinePlay);
  }

  // --- Universal Live Internet Topic Search (Wikipedia + Open Library + NASA + Open Trivia in parallel!) ---
  async function searchInternetEverything(query, opts) {
    const o = opts || {};
    const q = String(query || '').trim();
    const offset = Math.max(0, Number(o.offset) || 0);
    const limit = Math.max(6, Math.min(24, Number(o.limit) || 12));
    if (!q) return { query: '', articles: [], books: [], nasaItems: [], quizQuestions: [], sources: [] };

    const isSpaceQuery = /space|planet|mars|moon|star|galaxy|nasa|black hole|sun|jupiter|saturn|earth|nebula|cosmos|universe|astronaut|comet|asteroid|webb|hubble/i.test(q);

    const tasks = [
      searchWikipedia(q, { limit: limit, offset: offset, tag: 'Wikipedia · ' + q, timeoutMs: 4800 }).catch(() => []),
      searchOpenLibrary(q, Math.min(8, limit), 4200).catch(() => []),
      isSpaceQuery ? fetchNasaLibrary(q, 8, 4500).catch(() => []) : Promise.resolve([]),
      fetchOpenTriviaCategory(null, 12, null, 4200).catch(() => [])
    ];

    const [wikiArticles, books, nasaItems, triviaPool] = await Promise.all(tasks);

    // Also match encyclopedia vault & countries if helpful
    const ql = q.toLowerCase();
    const vaultMatches = [];
    Object.entries(ENCYCLOPEDIA_VAULT).forEach(([sec, list]) => {
      list.forEach(item => {
        if (item.title.toLowerCase().includes(ql) || item.summary.toLowerCase().includes(ql) || item.tag.toLowerCase().includes(ql) || sec.includes(ql)) {
          vaultMatches.push({ ...item, source: item.source, image: '', section: sec });
        }
      });
    });
    const countryMatches = CORE_COUNTRIES
      .filter(c => c.name.toLowerCase().includes(ql) || c.capital.toLowerCase().includes(ql) || c.region.toLowerCase().includes(ql))
      .map(c => ({
        id: 'ctry-s-' + c.name,
        title: c.flag + ' ' + c.name + ' (Capital: ' + c.capital + ')',
        summary: c.name + ' is located in ' + c.region + ' (' + c.subregion + '). Capital: ' + c.capital + ' · Population: ' + c.population.toLocaleString() + ' · Currency: ' + c.currencies + ' · Languages: ' + c.languages + '.',
        image: '',
        source: 'World Countries',
        url: c.wiki,
        tag: c.region
      }));

    const seen = new Set();
    const articles = [];
    [].concat(wikiArticles, nasaItems, vaultMatches, countryMatches).forEach(a => {
      if (!a || !a.title) return;
      const k = a.title.toLowerCase();
      if (seen.has(k)) return;
      seen.add(k);
      articles.push(a);
    });

    // Build a ready-to-play quiz directly from what we just searched on the internet!
    const quizQs = synthesizeQuizFromArticles(articles, q, 10, 'general');
    const bookQs = generateBooksQuiz(books, 4);
    const triviaMatches = (triviaPool || []).filter(t => t.q.toLowerCase().includes(ql) || (t.a[t.correct] || '').toLowerCase().includes(ql));
    const combinedQuiz = [];
    const qSeen = new Set();
    [].concat(triviaMatches, quizQs, bookQs, (quizQs.length < 4 ? (triviaPool || []) : [])).forEach(item => {
      if (!item || !item.q) return;
      const k = item.q.toLowerCase();
      if (qSeen.has(k)) return;
      qSeen.add(k);
      combinedQuiz.push(item);
    });

    const sources = [];
    if (wikiArticles.length) sources.push('Wikipedia Live (' + wikiArticles.length + ')');
    if (nasaItems.length) sources.push('NASA Library (' + nasaItems.length + ')');
    if (books.length) sources.push('Open Library (' + books.length + ')');
    if (triviaMatches.length || triviaPool.length) sources.push('Open Trivia DB');
    if (countryMatches.length) sources.push('World Countries');
    if (vaultMatches.length) sources.push('Verified Encyclopedia Vault');
    if (!sources.length) sources.push('Wikipedia Search Link Ready');

    const quizOut = combinedQuiz.slice(0, 10);
    return {
      query: q,
      offset: offset,
      fetchedAt: new Date().toISOString(),
      sources: sources,
      articles: articles,
      books: books,
      nasaItems: nasaItems,
      quizQuestions: quizOut,
      questions: quizOut
    };
  }

  // --- Fetch Rich On This Day (with graceful curated historical fallback for today's calendar date!) ---
  async function getOnThisDayBundle(dateObj) {
    const d = dateObj ? new Date(dateObj) : new Date();
    const dayKey = utcDateKey(d);
    const live = await fetchOnThisDayAll(d, 4500).catch(() => ({ events: [], births: [], holidays: [], dayLabel: d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', timeZone: 'UTC' }) }));
    if (live.events.length >= 4) return { ...live, mode: 'live-web' };
    // Fallback rich historical events on vault so the page is NEVER empty
    const histVault = [
      { id: 'hv-1', kind: 'event', year: 1969, title: '1969 · Apollo 11 Moon Landing', summary: 'NASA’s Apollo 11 mission landed the first humans—Neil Armstrong and Buzz Aldrin—on the Sea of Tranquility while Michael Collins orbited above.', image: '', source: 'Wikipedia · History Vault', url: 'https://en.wikipedia.org/wiki/Apollo_11', tag: 'Space · 1969' },
      { id: 'hv-2', kind: 'event', year: 1989, title: '1989 · Proposal of the World Wide Web', summary: 'Tim Berners-Lee submitted "Information Management: A Proposal" at CERN, outlining the hypertext system that became the World Wide Web.', image: '', source: 'Wikipedia · History Vault', url: 'https://en.wikipedia.org/wiki/World_Wide_Web', tag: 'Tech · 1989' },
      { id: 'hv-3', kind: 'event', year: 1953, title: '1953 · DNA Double Helix Structure Published', summary: 'James Watson and Francis Crick published the double-helix structure of DNA in Nature, drawing crucial X-ray diffraction data from Rosalind Franklin.', image: '', source: 'Wikipedia · History Vault', url: 'https://en.wikipedia.org/wiki/Nucleic_acid_double_helix', tag: 'Science · 1953' },
      { id: 'hv-4', kind: 'event', year: 1859, title: '1859 · Darwin Publishes On the Origin of Species', summary: 'Charles Darwin published his groundbreaking scientific work presenting evolution by natural selection.', image: '', source: 'Wikipedia · History Vault', url: 'https://en.wikipedia.org/wiki/On_the_Origin_of_Species', tag: 'Biology · 1859' },
      { id: 'hv-5', kind: 'event', year: 1914, title: '1914 · Panama Canal Opens', summary: 'The Panama Canal officially opened, linking the Atlantic and Pacific Oceans across the Isthmus of Panama.', image: '', source: 'Wikipedia · History Vault', url: 'https://en.wikipedia.org/wiki/Panama_Canal', tag: 'Engineering · 1914' },
      { id: 'hv-6', kind: 'event', year: 1957, title: '1957 · Launch of Sputnik 1', summary: 'The Soviet Union launched Sputnik 1, the first artificial Earth satellite, ushering in the Space Age.', image: '', source: 'Wikipedia · History Vault', url: 'https://en.wikipedia.org/wiki/Sputnik_1', tag: 'Space · 1957' },
      { id: 'hv-7', kind: 'event', year: 1440, title: 'c. 1440 · Gutenberg’s Movable-Type Press', summary: 'Johannes Gutenberg developed movable-type printing in Europe, accelerating global literacy, science, and the Renaissance.', image: '', source: 'Wikipedia · History Vault', url: 'https://en.wikipedia.org/wiki/Printing_press', tag: 'Innovation · 1440' },
      { id: 'hv-8', kind: 'event', year: 1945, title: '1945 · United Nations Founded', summary: 'The United Nations officially came into existence with 51 founding nations committed to international peace and cooperation.', image: '', source: 'United Nations', url: 'https://en.wikipedia.org/wiki/United_Nations', tag: 'World · 1945' }
    ];
    return {
      events: histVault,
      births: [
        { id: 'hb-1', kind: 'birth', year: 1879, title: 'Albert Einstein (1879)', summary: 'Theoretical physicist who developed the special and general theories of relativity and won the 1921 Nobel Prize in Physics.', image: '', source: 'Nobel / Wikipedia', url: 'https://en.wikipedia.org/wiki/Albert_Einstein', tag: 'Physics' },
        { id: 'hb-2', kind: 'birth', year: 1815, title: 'Ada Lovelace (1815)', summary: 'Mathematician and writer recognized as the first computer programmer for her work on Charles Babbage’s Analytical Engine.', image: '', source: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Ada_Lovelace', tag: 'Computing' },
        { id: 'hb-3', kind: 'birth', year: 1934, title: 'Wole Soyinka (1934)', summary: 'Nigerian playwright, poet, and essayist who became the first African laureate of the Nobel Prize in Literature in 1986.', image: '', source: 'Nobel / Wikipedia', url: 'https://en.wikipedia.org/wiki/Wole_Soyinka', tag: 'Literature' },
        { id: 'hb-4', kind: 'birth', year: 1867, title: 'Marie Curie (1867)', summary: 'Pioneer of radioactivity and the first person to win Nobel Prizes in two different sciences—Physics (1903) and Chemistry (1911).', image: '', source: 'Nobel / Wikipedia', url: 'https://en.wikipedia.org/wiki/Marie_Curie', tag: 'Science' }
      ],
      holidays: [
        { id: 'hh-1', kind: 'holiday', title: 'International Science & Learning', summary: 'Explore how scholars, astronauts, and inventors expand human knowledge every single day across Wikipedia and NASA.', image: '', source: 'QZ Knowledge', url: 'https://en.wikipedia.org/wiki/Outline_of_science', tag: 'Knowledge' }
      ],
      dayLabel: live.dayLabel || dayKey,
      mode: 'verified-vault'
    };
  }

  return {
    SECTION_CONFIGS: SECTION_CONFIGS,
    ALL_TRIVIA_CATEGORIES: ALL_TRIVIA_CATEGORIES,
    ENCYCLOPEDIA_VAULT: ENCYCLOPEDIA_VAULT,
    CORE_COUNTRIES: CORE_COUNTRIES,
    CORE_BOOKS: CORE_BOOKS,
    stripHtml: stripHtml,
    shuffle: shuffle,
    utcDateKey: utcDateKey,
    searchWikipedia: searchWikipedia,
    fetchWikipediaCategory: fetchWikipediaCategory,
    fetchWikipediaRandom: fetchWikipediaRandom,
    fetchOnThisDayAll: fetchOnThisDayAll,
    getOnThisDayBundle: getOnThisDayBundle,
    fetchWikipediaFeatured: fetchWikipediaFeatured,
    fetchOpenTriviaCategory: fetchOpenTriviaCategory,
    ensureOtdbToken: ensureOtdbToken,
    fetchNumbersApiFacts: fetchNumbersApiFacts,
    generateNumbersQuestions: generateNumbersQuestions,
    generateOnThisDayQuestions: generateOnThisDayQuestions,
    fetchNasaLibrary: fetchNasaLibrary,
    fetchNasaApodBatch: fetchNasaApodBatch,
    fetchAllCountries: fetchAllCountries,
    generateCountriesQuiz: generateCountriesQuiz,
    searchOpenLibrary: searchOpenLibrary,
    generateBooksQuiz: generateBooksQuiz,
    synthesizeQuizFromArticles: synthesizeQuizFromArticles,
    getSectionKnowledge: getSectionKnowledge,
    searchInternetEverything: searchInternetEverything,
    generateFreshInternetQuiz: generateFreshInternetQuiz,
    showInternetLoading: showInternetLoading,
    renderInternetRetryCard: renderInternetRetryCard
  };
});
