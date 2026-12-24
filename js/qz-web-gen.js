/* QZ Web-to-Quiz Generator — Turns real daily internet knowledge (Wikipedia, On This Day, Open Trivia DB, NASA APOD) into fun, explained quizzes with source links. Works in both Browser and Node.js! */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.QZWebGen = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const TOPICS = [
    { key: 'mixed', label: 'Mixed Web', icon: '🌐', desc: 'Daily blend of Wikipedia discoveries, Today in History, Science, Geography & Tech.' },
    { key: 'science', label: 'Science & Space', icon: '🔬', desc: 'Fresh physics, chemistry, astronomy & NASA space facts from the web.' },
    { key: 'history', label: 'Today in History', icon: '📜', desc: 'Real historical milestones pulled from Wikipedia On This Day & world archives.' },
    { key: 'geography', label: 'World & Places', icon: '🌍', desc: 'Countries, capitals, rivers, mountains & world geography facts.' },
    { key: 'tech', label: 'Tech & Inventions', icon: '💻', desc: 'Computing, internet history, gadgets & breakthroughs that shaped the modern world.' },
    { key: 'nature', label: 'Nature & Life', icon: '🧬', desc: 'Animals, plants, ecosystems & human biology facts worth remembering.' },
    { key: 'africa', label: 'Nigeria & Africa', icon: '🇳🇬', desc: 'Fresh rotating facts on Nigeria and African history, geography, science & culture.' }
  ];

  // Curated high-signal web-referenced educational knowledge vault (used for clean decoys, offline resilience, and deep Wikipedia/NASA learning links)
  const WEB_KNOWLEDGE_VAULT = [
    // --- SCIENCE & SPACE ---
    { id: 'web-sci-01', topic: 'science', q: 'Roughly how long does sunlight take to travel from the Sun to Earth?', correct: 'About 8 minutes and 20 seconds', wrong: ['About 1 second', 'About 1 hour', 'About 2 days'], why: 'Light travels at ~299,792 km/s, and Earth is ~150 million km from the Sun, so sunlight takes roughly 8 min 20 sec to reach us.', hint: 'Light is incredibly fast, but the Sun is 150 million km away.', source: { label: 'Wikipedia', title: 'Speed of light', url: 'https://en.wikipedia.org/wiki/Speed_of_light' } },
    { id: 'web-sci-02', topic: 'science', q: 'Which planet in our solar system rotates on its side with an axial tilt of about 98 degrees?', correct: 'Uranus', wrong: ['Mars', 'Venus', 'Mercury'], why: 'Uranus has an extreme axial tilt of 97.77°, making it appear to roll around the Sun on its side.', hint: 'It is the seventh planet from the Sun.', source: { label: 'Wikipedia', title: 'Uranus', url: 'https://en.wikipedia.org/wiki/Uranus' } },
    { id: 'web-sci-03', topic: 'science', q: 'What is the most abundant gas in Earth’s atmosphere?', correct: 'Nitrogen (~78%)', wrong: ['Oxygen (~21%)', 'Carbon dioxide (~0.04%)', 'Argon (~0.9%)'], why: 'Earth’s dry atmosphere is roughly 78% nitrogen, 21% oxygen, 0.93% argon, and 0.04% carbon dioxide.', hint: 'It makes up more than three-quarters of every breath.', source: { label: 'Wikipedia', title: 'Atmosphere of Earth', url: 'https://en.wikipedia.org/wiki/Atmosphere_of_Earth' } },
    { id: 'web-sci-04', topic: 'science', q: 'Which particle accelerator near Geneva is the largest and most powerful in the world?', correct: 'The Large Hadron Collider (LHC)', wrong: ['The Hubble Telescope', 'The Tokamak Reactor', 'The Gemini Array'], why: 'CERN’s Large Hadron Collider has a 27 km circumference and confirmed the Higgs boson in 2012.', hint: 'Operated by CERN on the Franco-Swiss border.', source: { label: 'CERN / Wikipedia', title: 'Large Hadron Collider', url: 'https://en.wikipedia.org/wiki/Large_Hadron_Collider' } },
    { id: 'web-sci-05', topic: 'science', q: 'What scale measures how hot a star’s surface is based on its color and spectrum?', correct: 'Spectral classification (O, B, A, F, G, K, M)', wrong: ['The Richter scale', 'The pH scale', 'The Beaufort scale'], why: 'Astronomers classify stars by temperature from hottest blue O-type stars to coolest red M-type stars; our Sun is a G-type star.', hint: 'Remember "Oh Be A Fine Girl/Guy, Kiss Me".', source: { label: 'Wikipedia', title: 'Stellar classification', url: 'https://en.wikipedia.org/wiki/Stellar_classification' } },
    { id: 'web-sci-06', topic: 'science', q: 'Which chemical element has the highest melting point of all pure metals?', correct: 'Tungsten (3,422 °C)', wrong: ['Iron (1,538 °C)', 'Gold (1,064 °C)', 'Copper (1,085 °C)'], why: 'Tungsten has the highest melting point of any pure metal (3,422 °C), which is why it was historically used in light bulb filaments.', hint: 'Its chemical symbol is W.', source: { label: 'Wikipedia', title: 'Tungsten', url: 'https://en.wikipedia.org/wiki/Tungsten' } },
    { id: 'web-sci-07', topic: 'science', q: 'What phenomenon causes the ocean tides on Earth?', correct: 'Gravitational pull of the Moon and Sun', wrong: ['Underwater volcanic heat', 'Rotating ocean currents alone', 'Solar wind pressure'], why: 'Tides are primarily caused by the Moon’s gravitational pull on Earth’s oceans, with a secondary contribution from the Sun.', hint: 'Look up at the night sky for the main driver.', source: { label: 'Wikipedia', title: 'Tide', url: 'https://en.wikipedia.org/wiki/Tide' } },
    { id: 'web-sci-08', topic: 'science', q: 'Which space telescope, launched on Christmas Day 2021, observes the universe primarily in infrared?', correct: 'James Webb Space Telescope (JWST)', wrong: ['Chandra X-ray Observatory', 'Kepler Space Telescope', 'Planck Observatory'], why: 'JWST’s 6.5-meter gold-coated mirror detects infrared light, letting astronomers peer through dust clouds to the earliest galaxies.', hint: 'Named after NASA’s second administrator.', source: { label: 'NASA / Wikipedia', title: 'James Webb Space Telescope', url: 'https://en.wikipedia.org/wiki/James_Webb_Space_Telescope' } },
    { id: 'web-sci-09', topic: 'science', q: 'Which mineral is the hardest naturally occurring substance on the Mohs hardness scale (rating 10)?', correct: 'Diamond', wrong: ['Quartz', 'Corundum', 'Topaz'], why: 'Diamond scores a perfect 10 on the Mohs scale because of its rigid three-dimensional lattice of strong carbon–carbon covalent bonds.', hint: 'Made of pure carbon arranged in a crystal.', source: { label: 'Wikipedia', title: 'Diamond', url: 'https://en.wikipedia.org/wiki/Diamond' } },
    { id: 'web-sci-10', topic: 'science', q: 'What gas do humans exhale that plants absorb to build sugars during photosynthesis?', correct: 'Carbon dioxide (CO₂)', wrong: ['Helium (He)', 'Hydrogen (H₂)', 'Methane (CH₄)'], why: 'During photosynthesis, plants use sunlight to convert carbon dioxide and water into glucose and release oxygen.', hint: 'Dry ice is the solid form of this gas.', source: { label: 'Wikipedia', title: 'Photosynthesis', url: 'https://en.wikipedia.org/wiki/Photosynthesis' } },

    // --- HISTORY ---
    { id: 'web-his-01', topic: 'history', q: 'In which year did humans first land on the Moon during NASA’s Apollo 11 mission?', correct: '1969', wrong: ['1965', '1972', '1981'], why: 'On July 20, 1969, Neil Armstrong and Buzz Aldrin became the first humans to walk on the Moon while Michael Collins orbited above.', hint: 'President Kennedy aimed for the end of the 1960s.', source: { label: 'Wikipedia', title: 'Apollo 11', url: 'https://en.wikipedia.org/wiki/Apollo_11' } },
    { id: 'web-his-02', topic: 'history', q: 'Which ancient civilization built Machu Picchu high in the Andes Mountains of Peru?', correct: 'The Inca Empire', wrong: ['The Aztec Empire', 'Ancient Rome', 'Ancient Egypt'], why: 'Built in the 15th century under Inca emperor Pachacuti, Machu Picchu sits at ~2,430 metres above sea level.', hint: 'Their heartland centered around Cusco.', source: { label: 'UNESCO / Wikipedia', title: 'Machu Picchu', url: 'https://en.wikipedia.org/wiki/Machu_Picchu' } },
    { id: 'web-his-03', topic: 'history', q: 'Which ancient wonder of the world is the only one still largely standing today?', correct: 'The Great Pyramid of Giza', wrong: ['The Colossus of Rhodes', 'The Lighthouse of Alexandria', 'The Hanging Gardens of Babylon'], why: 'Built around 2560 BCE for Pharaoh Khufu, the Great Pyramid of Giza is the sole surviving monument of the Seven Ancient Wonders.', hint: 'It stands outside Cairo, Egypt.', source: { label: 'Wikipedia', title: 'Seven Wonders of the Ancient World', url: 'https://en.wikipedia.org/wiki/Seven_Wonders_of_the_Ancient_World' } },
    { id: 'web-his-04', topic: 'history', q: 'Who is traditionally credited with inventing the movable-type printing press in Europe around 1440?', correct: 'Johannes Gutenberg', wrong: ['Leonardo da Vinci', 'Galileo Galilei', 'Isaac Newton'], why: 'Gutenberg’s movable-type press in Mainz, Germany dramatically lowered the cost of books and accelerated the Renaissance and Scientific Revolution.', hint: 'A famous 42-line Bible bears his name.', source: { label: 'Wikipedia', title: 'Printing press', url: 'https://en.wikipedia.org/wiki/Printing_press' } },
    { id: 'web-his-05', topic: 'history', q: 'Which historic trade network connected East Asia to the Mediterranean world for centuries?', correct: 'The Silk Road', wrong: ['The Northwest Passage', 'The Amber Sea', 'The Trans-Andean Trail'], why: 'The Silk Road was a vast network of Eurasian trade routes linking China, Central Asia, Persia, Africa, and Europe from around the 2nd century BCE.', hint: 'Named after China’s prized woven fabric.', source: { label: 'UNESCO / Wikipedia', title: 'Silk Road', url: 'https://en.wikipedia.org/wiki/Silk_Road' } },
    { id: 'web-his-06', topic: 'history', q: 'In which year was the United Nations (UN) officially founded after World War II?', correct: '1945', wrong: ['1918', '1939', '1957'], why: 'The United Nations Charter came into force on October 24, 1945, signed initially by 51 countries to promote peace and international cooperation.', hint: 'Right at the end of World War II.', source: { label: 'United Nations / Wikipedia', title: 'United Nations', url: 'https://en.wikipedia.org/wiki/United_Nations' } },
    { id: 'web-his-07', topic: 'history', q: 'Which medieval West African emperor of Mali became famous across the Mediterranean for his 1324 pilgrimage to Mecca?', correct: 'Mansa Musa', wrong: ['Askia Muhammad', 'Sundiata Keita', 'Sunni Ali Ber'], why: 'Mansa Musa ruled the Mali Empire and his 1324 hajj distributed so much gold that it influenced gold prices in Cairo for years.', hint: 'Often cited as one of history’s wealthiest rulers.', source: { label: 'Wikipedia', title: 'Mansa Musa', url: 'https://en.wikipedia.org/wiki/Mansa_Musa' } },
    { id: 'web-his-08', topic: 'history', q: 'Which ancient city was buried by Mount Vesuvius in 79 AD and later preserved under volcanic ash?', correct: 'Pompeii', wrong: ['Athens', 'Carthage', 'Alexandria'], why: 'The eruption of Mount Vesuvius in 79 AD buried the Roman city of Pompeii under ash, preserving streets, frescoes, and daily life in remarkable detail.', hint: 'Located near modern-day Naples, Italy.', source: { label: 'UNESCO / Wikipedia', title: 'Pompeii', url: 'https://en.wikipedia.org/wiki/Pompeii' } },

    // --- GEOGRAPHY ---
    { id: 'web-geo-01', topic: 'geography', q: 'Which is the largest hot desert in the world?', correct: 'The Sahara Desert', wrong: ['The Gobi Desert', 'The Kalahari Desert', 'The Mojave Desert'], why: 'The Sahara covers about 9.2 million square kilometres across North Africa—roughly the size of the United States or China. (Antarctica is the largest cold desert.)', hint: 'It stretches across northern Africa.', source: { label: 'Wikipedia', title: 'Sahara', url: 'https://en.wikipedia.org/wiki/Sahara' } },
    { id: 'web-geo-02', topic: 'geography', q: 'Which country has the longest coastline in the world?', correct: 'Canada', wrong: ['Australia', 'Indonesia', 'Russia'], why: 'Canada borders three oceans (Atlantic, Pacific, and Arctic) and has over 202,000 km of coastline—more than any other nation.', hint: 'It is the world’s second-largest country by total area.', source: { label: 'Wikipedia', title: 'Coastline of Canada', url: 'https://en.wikipedia.org/wiki/Coastline_of_Canada' } },
    { id: 'web-geo-03', topic: 'geography', q: 'Which strait separates Europe (Spain) from Africa (Morocco)?', correct: 'Strait of Gibraltar', wrong: ['Bering Strait', 'Strait of Malacca', 'Bosporus Strait'], why: 'The narrow Strait of Gibraltar connects the Atlantic Ocean to the Mediterranean Sea and separates Europe from Africa by just ~14 km.', hint: 'Named after the Rock of Gibraltar.', source: { label: 'Wikipedia', title: 'Strait of Gibraltar', url: 'https://en.wikipedia.org/wiki/Strait_of_Gibraltar' } },
    { id: 'web-geo-04', topic: 'geography', q: 'Which river discharges more water into the ocean than any other river on Earth?', correct: 'The Amazon River', wrong: ['The Nile River', 'The Yangtze River', 'The Mississippi River'], why: 'The Amazon in South America carries roughly 20% of all freshwater discharged into the world’s oceans.', hint: 'It winds through South America’s largest rainforest.', source: { label: 'Wikipedia', title: 'Amazon River', url: 'https://en.wikipedia.org/wiki/Amazon_River' } },
    { id: 'web-geo-05', topic: 'geography', q: 'Which continent contains no native land snakes at all (apart from occasional sea snakes)?', correct: 'Antarctica', wrong: ['Europe', 'South America', 'Africa'], why: 'Antarctica is the only continent with no native snakes due to its freezing climate; Iceland, Ireland, and New Zealand are famous snake-free islands.', hint: 'It is covered in ice at the South Pole.', source: { label: 'Wikipedia', title: 'Antarctica', url: 'https://en.wikipedia.org/wiki/Antarctica' } },
    { id: 'web-geo-06', topic: 'geography', q: 'What is the capital city of Canada?', correct: 'Ottawa', wrong: ['Toronto', 'Vancouver', 'Montreal'], why: 'Ottawa, located in Ontario along the Ottawa River, is Canada’s national capital; Toronto is its largest city.', hint: 'Not Toronto or Vancouver!', source: { label: 'Wikipedia', title: 'Ottawa', url: 'https://en.wikipedia.org/wiki/Ottawa' } },
    { id: 'web-geo-07', topic: 'geography', q: 'Which country spans the most time zones in the world (11 time zones)?', correct: 'Russia', wrong: ['United States', 'China', 'Brazil'], why: 'Stretching across northern Eurasia from Kaliningrad to Kamchatka, Russia spans 11 official time zones.', hint: 'The largest country by land area on Earth.', source: { label: 'Wikipedia', title: 'Time in Russia', url: 'https://en.wikipedia.org/wiki/Time_in_Russia' } },
    { id: 'web-geo-08', topic: 'geography', q: 'Which African country is completely surrounded by South Africa?', correct: 'Lesotho', wrong: ['Eswatini', 'Botswana', 'Namibia'], why: 'Lesotho is an enclaved highland kingdom completely surrounded by South Africa—one of only three enclaved sovereign states in the world.', hint: 'Eswatini borders Mozambique, whereas this kingdom has only one neighbor.', source: { label: 'Wikipedia', title: 'Lesotho', url: 'https://en.wikipedia.org/wiki/Lesotho' } },

    // --- TECH & INVENTIONS ---
    { id: 'web-tec-01', topic: 'tech', q: 'Who invented the World Wide Web (HTML, HTTP, and the first web browser) at CERN in 1989?', correct: 'Tim Berners-Lee', wrong: ['Alan Turing', 'Bill Gates', 'Steve Jobs'], why: 'British computer scientist Tim Berners-Lee proposed the Web at CERN in 1989 and launched the first website in 1991.', hint: 'He never patented the Web so everyone could use it freely.', source: { label: 'Wikipedia', title: 'World Wide Web', url: 'https://en.wikipedia.org/wiki/World_Wide_Web' } },
    { id: 'web-tec-02', topic: 'tech', q: 'In computing, how many distinct values can a single byte represent?', correct: '256', wrong: ['64', '128', '512'], why: 'One byte consists of 8 bits, and 2⁸ = 256 distinct combinations (from 0 to 255).', hint: 'Compute 2 to the power of 8.', source: { label: 'Wikipedia', title: 'Byte', url: 'https://en.wikipedia.org/wiki/Byte' } },
    { id: 'web-tec-03', topic: 'tech', q: 'Which legendary mathematician and codebreaker laid foundational ideas for modern computing with the "Turing machine"?', correct: 'Alan Turing', wrong: ['Ada Lovelace', 'Grace Hopper', 'John von Neumann'], why: 'Alan Turing formalized computation in 1936 with the Turing machine and helped break the Enigma cipher during WWII.', hint: 'The highest prize in computer science is named after him.', source: { label: 'Wikipedia', title: 'Alan Turing', url: 'https://en.wikipedia.org/wiki/Alan_Turing' } },
    { id: 'web-tec-04', topic: 'tech', q: 'What does the "S" in "HTTPS" stand for?', correct: 'Secure', wrong: ['Server', 'Standard', 'System'], why: 'HTTPS stands for Hypertext Transfer Protocol Secure, encrypting data between your browser and the server using TLS.', hint: 'Look for the padlock icon in your browser bar.', source: { label: 'Wikipedia', title: 'HTTPS', url: 'https://en.wikipedia.org/wiki/HTTPS' } },
    { id: 'web-tec-05', topic: 'tech', q: 'Who wrote the first published computer algorithm in the 1840s for Charles Babbage’s Analytical Engine?', correct: 'Ada Lovelace', wrong: ['Marie Curie', 'Rosalind Franklin', 'Hedy Lamarr'], why: 'Mathematician Ada Lovelace wrote the first algorithm intended for a machine in 1843 and envisioned computers doing more than pure arithmetic.', hint: 'A programming language named Ada honors her.', source: { label: 'Wikipedia', title: 'Ada Lovelace', url: 'https://en.wikipedia.org/wiki/Ada_Lovelace' } },
    { id: 'web-tec-06', topic: 'tech', q: 'Which technology allows devices to exchange data over short distances using 2.4 GHz radio waves, named after a Viking king?', correct: 'Bluetooth', wrong: ['Wi-Fi', 'NFC', 'Infrared'], why: 'Bluetooth was named after 10th-century Scandinavian King Harald "Bluetooth" Gormsson, who united Danish tribes—just as Bluetooth unites devices.', hint: 'Named after Harald Bluetooth.', source: { label: 'Wikipedia', title: 'Bluetooth', url: 'https://en.wikipedia.org/wiki/Bluetooth' } },
    { id: 'web-tec-07', topic: 'tech', q: 'What was the name of the first artificial satellite launched into Earth orbit by the Soviet Union in 1957?', correct: 'Sputnik 1', wrong: ['Voyager 1', 'Explorer 1', 'Apollo 1'], why: 'Launched on October 4, 1957, Sputnik 1 was a 58 cm polished metal sphere whose radio beeps ushered in the Space Age.', hint: 'Its name means "fellow traveller" in Russian.', source: { label: 'Wikipedia', title: 'Sputnik 1', url: 'https://en.wikipedia.org/wiki/Sputnik_1' } },
    { id: 'web-tec-08', topic: 'tech', q: 'What open-source operating system kernel, created by Linus Torvalds in 1991, powers most web servers and Android phones?', correct: 'Linux', wrong: ['Windows NT', 'FreeDOS', 'Symbian'], why: 'Linus Torvalds released Linux in 1991; today it runs the vast majority of cloud servers, supercomputers, and billions of Android devices.', hint: 'Also famous for its penguin mascot, Tux.', source: { label: 'Wikipedia', title: 'Linux kernel', url: 'https://en.wikipedia.org/wiki/Linux_kernel' } },

    // --- NATURE & LIFE ---
    { id: 'web-nat-01', topic: 'nature', q: 'Which animal has a three-chambered heart and blue blood using copper-based hemocyanin?', correct: 'Octopus', wrong: ['Dolphin', 'Crocodile', 'Elephant'], why: 'Octopuses (and other cephalopods) have three hearts and copper-rich hemocyanin, which turns their blood blue in oxygenated cold ocean water.', hint: 'It has eight arms and lives in the ocean.', source: { label: 'Wikipedia', title: 'Octopus', url: 'https://en.wikipedia.org/wiki/Octopus' } },
    { id: 'web-nat-02', topic: 'nature', q: 'Which group of animals makes up over 80% of all known animal species on Earth?', correct: 'Insects', wrong: ['Fish', 'Birds', 'Mammals'], why: 'Over a million described species—and the vast majority of all known animals—belong to insects (beetles alone have ~400,000 species!).', hint: 'Six-legged creatures like bees, ants, and beetles.', source: { label: 'Wikipedia', title: 'Insect', url: 'https://en.wikipedia.org/wiki/Insect' } },
    { id: 'web-nat-03', topic: 'nature', q: 'What is the only group of mammals capable of true sustained powered flight?', correct: 'Bats', wrong: ['Flying squirrels', 'Sugar gliders', 'Colugos'], why: 'Bats (order Chiroptera) are the only mammals capable of true powered flight; flying squirrels and colugos glide rather than fly.', hint: 'Many navigate in the dark using echolocation.', source: { label: 'Wikipedia', title: 'Bat', url: 'https://en.wikipedia.org/wiki/Bat' } },
    { id: 'web-nat-04', topic: 'nature', q: 'Which organ in the human body uses about 20% of the body’s oxygen despite being ~2% of body weight?', correct: 'The brain', wrong: ['The stomach', 'The skin', 'The skeleton'], why: 'The adult human brain weighs about 1.4 kg yet consumes roughly 20% of the body’s oxygen and energy to power ~86 billion neurons.', hint: 'It powers your thinking right now!', source: { label: 'Wikipedia', title: 'Human brain', url: 'https://en.wikipedia.org/wiki/Human_brain' } },
    { id: 'web-nat-05', topic: 'nature', q: 'What process allows migratory birds and sea turtles to sense Earth’s magnetic field for navigation?', correct: 'Magnetoreception', wrong: ['Phototropism', 'Osmosis', 'Bioluminescence'], why: 'Many migratory birds, sea turtles, and salmon use magnetite-based or light-sensitive proteins to detect Earth’s magnetic field.', hint: 'Split the word: magnetic + reception.', source: { label: 'Wikipedia', title: 'Magnetoreception', url: 'https://en.wikipedia.org/wiki/Magnetoreception' } },
    { id: 'web-nat-06', topic: 'nature', q: 'Which tall coastal trees in California are among the largest and longest-lived organisms on Earth?', correct: 'Coast redwoods (Sequoia sempervirens)', wrong: ['European oaks', 'African baobabs', 'Japanese cherry trees'], why: 'Coast redwoods can exceed 115 metres in height and live over 2,000 years, storing massive amounts of carbon.', hint: 'Tallest trees on Earth, found in California.', source: { label: 'Wikipedia', title: 'Sequoia sempervirens', url: 'https://en.wikipedia.org/wiki/Sequoia_sempervirens' } },

    // --- NIGERIA & AFRICA ---
    { id: 'web-afr-01', topic: 'africa', q: 'Which Nigerian author became the first African writer to win the Nobel Prize in Literature (1986)?', correct: 'Wole Soyinka', wrong: ['Chinua Achebe', 'Chimamanda Ngozi Adichie', 'Ben Okri'], why: 'Playwright, poet, and essayist Wole Soyinka won the 1986 Nobel Prize in Literature for his work in the theatre of existence.', hint: 'Born in Abeokuta, Ogun State.', source: { label: 'Nobel / Wikipedia', title: 'Wole Soyinka', url: 'https://en.wikipedia.org/wiki/Wole_Soyinka' } },
    { id: 'web-afr-02', topic: 'africa', q: 'Which ancient city in present-day Nigeria was famous for its historic bronze and terracotta sculptures dating back over 2,000 years?', correct: 'Ife and Benin City', wrong: ['Timbuktu and Gao', 'Carthage and Memphis', 'Great Zimbabwe and Mapungubwe'], why: 'The Ife heads (12th–14th century) and Benin Bronzes display extraordinary lost-wax casting artistry from what is now southwestern Nigeria.', hint: 'In present-day Osun and Edo States.', source: { label: 'UNESCO / Wikipedia', title: 'Art of Ife', url: 'https://en.wikipedia.org/wiki/Art_of_Ife' } },
    { id: 'web-afr-03', topic: 'africa', q: 'Which Nigerian musician and pioneer of Afrobeat blended highlife, jazz, and funk into a global sound?', correct: 'Fela Kuti', wrong: ['King Sunny Ade', 'Burna Boy', 'Victor Olaiya'], why: 'Fela Anikulapo Kuti pioneered Afrobeat in Lagos during the late 1960s and 1970s with big-band grooves and bold social commentary.', hint: 'His Lagos club was called The Shrine.', source: { label: 'Wikipedia', title: 'Fela Kuti', url: 'https://en.wikipedia.org/wiki/Fela_Kuti' } },
    { id: 'web-afr-04', topic: 'africa', q: 'What is the name of the massive dam in Niger State that generates a major share of Nigeria’s hydroelectric power?', correct: 'Kainji Dam', wrong: ['Aswan High Dam', 'Akosombo Dam', 'Kariba Dam'], why: 'Kainji Dam, completed in 1968 on the Niger River in Niger State, created Kainji Lake and anchors Nigeria’s hydro grid alongside Jebba and Shiroro.', hint: 'It sits on the Niger River in Niger State.', source: { label: 'Wikipedia', title: 'Kainji Dam', url: 'https://en.wikipedia.org/wiki/Kainji_Dam' } },
    { id: 'web-afr-05', topic: 'africa', q: 'Which African nation was never formally colonized by a European power and defeated Italy at the Battle of Adwa in 1896?', correct: 'Ethiopia', wrong: ['Kenya', 'Ghana', 'Senegal'], why: 'Ethiopia maintained its sovereignty across most of African history and Emperor Menelik II’s victory at Adwa in 1896 became a global symbol of African independence.', hint: 'Its capital is Addis Ababa.', source: { label: 'Wikipedia', title: 'Battle of Adwa', url: 'https://en.wikipedia.org/wiki/Battle_of_Adwa' } },
    { id: 'web-afr-06', topic: 'africa', q: 'Which major West African empire, centered in present-day southern Nigeria and Benin Republic, was famed for its walls and bronze plaques?', correct: 'Benin Empire', wrong: ['Mali Empire', 'Songhai Empire', 'Ghana Empire'], why: 'The Kingdom of Benin (not modern Republic of Benin) flourished from the 13th to 19th centuries in Edo State, Nigeria, renowned for its vast earthworks and bronze court art.', hint: 'Centered in Benin City, Nigeria.', source: { label: 'UNESCO / Wikipedia', title: 'Benin Empire', url: 'https://en.wikipedia.org/wiki/Benin_Empire' } }
  ];

  const SEEN_STORAGE_KEY = 'qzWebSeenV1';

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

  function seededShuffle(arr, seedStr) {
    const copy = arr.slice();
    let seed = 2166136261;
    const s = String(seedStr || 'qz-web');
    for (let i = 0; i < s.length; i++) seed = Math.imul(seed ^ s.charCodeAt(i), 16777619) >>> 0;
    const rnd = function () { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function randomShuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function utcDateKey(d) {
    const dt = d ? new Date(d) : new Date();
    return dt.toISOString().slice(0, 10);
  }

  function formatUtcCountdown() {
    const now = new Date();
    const next = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1, 0, 0, 0));
    const diffMs = Math.max(0, next.getTime() - now.getTime());
    const hrs = Math.floor(diffMs / 3600000);
    const mins = Math.floor((diffMs % 3600000) / 60000);
    if (hrs > 0) return 'New drop in ' + hrs + 'h ' + mins + 'm';
    return 'New drop in ' + Math.max(1, mins) + 'm';
  }

  function makeQuizItem(spec) {
    const opts = [String(spec.correct).trim(), ...(spec.wrong || []).map(w => String(w).trim())].filter(Boolean);
    // Deduplicate options
    const uniq = [];
    opts.forEach(function (o) {
      if (!uniq.some(u => u.toLowerCase() === o.toLowerCase())) uniq.push(o);
    });
    if (uniq.length < 4) return null;
    const four = uniq.slice(0, 4);
    const shuffled = spec.seed ? seededShuffle(four, spec.seed + '|' + spec.q) : randomShuffle(four);
    const correctIdx = shuffled.findIndex(o => o.toLowerCase() === String(spec.correct).trim().toLowerCase());
    if (correctIdx < 0) return null;
    return {
      id: spec.id || ('web-' + Math.abs(hashStr(spec.q)).toString(36)),
      q: String(spec.q).trim(),
      a: shuffled,
      correct: correctIdx,
      why: String(spec.why || '').trim(),
      hint: String(spec.hint || 'Think about what you just discovered!').trim(),
      subject: spec.subject || 'general',
      topic: spec.topic || 'world',
      difficulty: spec.difficulty || 'medium',
      source: spec.source && spec.source.url ? {
        label: String(spec.source.label || 'Web'),
        title: String(spec.source.title || 'Learn more').slice(0, 80),
        url: String(spec.source.url)
      } : null
    };
  }

  function hashStr(str) {
    let h = 2166136261;
    const s = String(str || '');
    for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619) >>> 0;
    return h;
  }

  function validateQuestionList(list) {
    const seenQ = new Set();
    const out = [];
    (list || []).forEach(function (item) {
      if (!item || !item.q || !Array.isArray(item.a) || item.a.length !== 4) return;
      const normQ = item.q.toLowerCase().replace(/\s+/g, ' ').trim();
      if (normQ.length < 12 || normQ.length > 210 || seenQ.has(normQ)) return;
      if (new Set(item.a.map(x => String(x).toLowerCase().trim())).size !== 4) return;
      if (!Number.isInteger(item.correct) || item.correct < 0 || item.correct > 3) return;
      seenQ.add(normQ);
      out.push({
        id: String(item.id || ('web-' + Math.abs(hashStr(normQ)).toString(36))),
        q: stripHtml(item.q),
        a: item.a.map(stripHtml),
        correct: item.correct,
        why: stripHtml(item.why || ''),
        hint: stripHtml(item.hint || ''),
        subject: item.subject || 'general',
        topic: item.topic || 'world',
        difficulty: item.difficulty || 'medium',
        source: item.source && item.source.url ? {
          label: stripHtml(item.source.label || 'Web'),
          title: stripHtml(item.source.title || 'Source'),
          url: String(item.source.url)
        } : null
      });
    });
    return out;
  }

  // --- Live Internet Fetcher 1: Wikipedia "On This Day" History Events ---
  async function fetchWikipediaOnThisDay(dateObj, timeoutMs) {
    const d = dateObj ? new Date(dateObj) : new Date();
    const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
    const dd = String(d.getUTCDate()).padStart(2, '0');
    const dayKey = utcDateKey(d);
    const url = 'https://en.wikipedia.org/api/rest_v1/feed/onthisday/events/' + mm + '/' + dd;
    const data = await fetchJsonWithTimeout(url, timeoutMs || 5000);
    const events = Array.isArray(data && data.events) ? data.events : [];
    // Filter crisp, meaningful historical events with Wikipedia page links
    const clean = events.filter(function (ev) {
      return ev && typeof ev.year === 'number' && ev.year >= 1400 && ev.year <= 2024 &&
        ev.text && ev.text.length >= 40 && ev.text.length <= 220 &&
        ev.pages && ev.pages[0] && ev.pages[0].titles && ev.pages[0].content_urls;
    });
    if (!clean.length) return [];

    const chosen = seededShuffle(clean, 'otd-' + dayKey).slice(0, 8);
    const yearsPool = [...new Set(clean.map(e => e.year).filter(y => y >= 1450))];
    const out = [];

    chosen.forEach(function (ev, idx) {
      const page = ev.pages[0];
      const title = stripHtml(page.titles.normalized || page.titles.display || '');
      const wikiUrl = (page.content_urls.desktop && page.content_urls.desktop.page) || ('https://en.wikipedia.org/wiki/' + encodeURIComponent(title.replace(/ /g, '_')));
      const text = stripHtml(ev.text);
      // Build year-based "On This Day" learning question when the event text is clear and self-contained
      const decoys = seededShuffle(
        yearsPool.filter(y => y !== ev.year && Math.abs(y - ev.year) >= 3 && Math.abs(y - ev.year) <= 65),
        'yr-' + ev.year + '-' + idx
      ).slice(0, 3).map(String);
      if (decoys.length === 3) {
        out.push(makeQuizItem({
          id: 'wiki-otd-' + mm + dd + '-' + ev.year + '-' + idx,
          topic: 'history',
          subject: 'general',
          difficulty: 'medium',
          q: 'On ' + d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', timeZone: 'UTC' }) + ' in which year did this happen: "' + (text.length > 125 ? text.slice(0, 122) + '…' : text) + '"',
          correct: String(ev.year),
          wrong: decoys,
          why: text + ' (' + ev.year + ')',
          hint: 'This happened on ' + d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', timeZone: 'UTC' }) + ' in ' + ev.year + '.',
          source: { label: 'Wikipedia · On This Day', title: title || 'Historical Event', url: wikiUrl }
        }));
      }

      // Also create a "Who/What was involved" question from the Wikipedia event page if extract is rich
      if (idx < 3 && title.length >= 3 && title.length <= 42) {
        const otherTitles = chosen
          .filter((o, oi) => oi !== idx && o.pages && o.pages[0] && o.pages[0].titles)
          .map(o => stripHtml(o.pages[0].titles.normalized))
          .filter(t => t && t.length >= 3 && t.length <= 42 && t.toLowerCase() !== title.toLowerCase());
        const uniqOther = [...new Set(otherTitles)].slice(0, 3);
        if (uniqOther.length === 3 && !text.toLowerCase().includes(title.toLowerCase())) {
          out.push(makeQuizItem({
            id: 'wiki-otd-ent-' + mm + dd + '-' + idx,
            topic: 'history',
            subject: 'general',
            difficulty: 'medium',
            q: 'On this day in ' + ev.year + ', which historical topic is connected to this event: "' + (text.length > 115 ? text.slice(0, 112) + '…' : text) + '"?',
            correct: title,
            wrong: uniqOther,
            why: text,
            hint: 'Pay close attention to the key people or places mentioned in the event.',
            source: { label: 'Wikipedia · On This Day', title: title, url: wikiUrl }
          }));
        }
      }
    });

    return validateQuestionList(out.filter(Boolean));
  }

  // --- Live Internet Fetcher 2: Wikipedia Random Educational Articles -> Real Reading Comprehension & Discovery Quizzes ---
  async function fetchWikipediaDiscoveries(topic, dateObj, timeoutMs) {
    const topicQueries = {
      science: ['physics', 'astronomy', 'chemistry', 'scientific discovery', 'planet', 'element (chemistry)'],
      history: ['historical event', 'ancient civilization', 'world heritage site', 'empire'],
      geography: ['country', 'mountain range', 'river', 'island', 'capital city'],
      tech: ['computing', 'invention', 'telecommunications', 'software engineering', 'spacecraft'],
      nature: ['mammal', 'bird', 'plant', 'ecosystem', 'marine biology'],
      africa: ['Nigeria', 'African history', 'geography of Africa', 'culture of Nigeria'],
      mixed: ['science', 'world geography', 'history', 'technology', 'nature']
    };
    const list = topicQueries[topic] || topicQueries.mixed;
    const dayKey = utcDateKey(dateObj);
    const searchTerm = seededShuffle(list, 'wsearch-' + topic + '-' + dayKey)[0];
    const url = 'https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=' +
      encodeURIComponent(searchTerm) +
      '&gsrnamespace=0&gsrlimit=14&prop=extracts|info&exintro=1&explaintext=1&inprop=url&format=json&origin=*';

    const data = await fetchJsonWithTimeout(url, timeoutMs || 5000);
    const pages = data && data.query && data.query.pages ? Object.values(data.query.pages) : [];
    const usable = pages.filter(function (p) {
      const t = stripHtml(p && p.title);
      const ex = stripHtml(p && p.extract);
      if (!t || !ex) return false;
      if (/^(List of |Index of |Outline of |Timeline of |Category:|Portal:)/i.test(t)) return false;
      if (/\(disambiguation\)/i.test(t)) return false;
      if (t.length < 3 || t.length > 38 || ex.length < 75 || ex.length > 420) return false;
      return true;
    });

    if (usable.length < 4) return [];
    const items = seededShuffle(usable, 'wdisc-' + topic + '-' + dayKey);
    const out = [];
    const mappedTopic = topic === 'mixed' ? 'world' : topic;
    const subjMap = { science: 'physics', geography: 'general', tech: 'tech', nature: 'biology', history: 'general', africa: 'general' };

    for (let i = 0; i < Math.min(6, items.length - 3); i++) {
      const page = items[i];
      const title = stripHtml(page.title);
      const extract = stripHtml(page.extract);
      const firstSentence = (extract.match(/^[^.!?]{35,185}[.!?]/) || [extract.slice(0, 165)])[0].trim();
      const wikiUrl = page.fullurl || ('https://en.wikipedia.org/wiki/' + encodeURIComponent(title.replace(/ /g, '_')));

      // Case A: Title isn't leaked verbatim in first sentence -> "Which topic matches this real encyclopedia summary?"
      if (!firstSentence.toLowerCase().includes(title.toLowerCase())) {
        const decoys = [];
        for (let j = 0; j < items.length && decoys.length < 3; j++) {
          if (j === i) continue;
          const cand = stripHtml(items[j].title);
          if (cand && cand.toLowerCase() !== title.toLowerCase() && !decoys.some(x => x.toLowerCase() === cand.toLowerCase())) {
            decoys.push(cand);
          }
        }
        if (decoys.length === 3) {
          out.push(makeQuizItem({
            id: 'wiki-disc-' + topic + '-' + Math.abs(hashStr(title + dayKey)).toString(36),
            topic: mappedTopic,
            subject: subjMap[topic] || 'general',
            difficulty: 'medium',
            q: 'Which subject matches this real Wikipedia summary: "' + firstSentence + '"',
            correct: title,
            wrong: decoys,
            why: extract.slice(0, 260),
            hint: 'Read the key scientific, geographic, or historical clues in the sentence.',
            source: { label: 'Wikipedia', title: title, url: wikiUrl }
          }));
        }
      } else {
        // Case B: Title IS mentioned in first sentence -> create fill-in-the-blank definition cloze!
        const escaped = title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const clozeSentence = firstSentence.replace(new RegExp(escaped, 'gi'), '_____');
        if (clozeSentence.includes('_____') && clozeSentence.length >= 35) {
          const decoys = [];
          for (let j = 0; j < items.length && decoys.length < 3; j++) {
            if (j === i) continue;
            const cand = stripHtml(items[j].title);
            if (cand && cand.toLowerCase() !== title.toLowerCase() && !decoys.some(x => x.toLowerCase() === cand.toLowerCase())) {
              decoys.push(cand);
            }
          }
          if (decoys.length === 3) {
            out.push(makeQuizItem({
              id: 'wiki-cloze-' + topic + '-' + Math.abs(hashStr(title + dayKey)).toString(36),
              topic: mappedTopic,
              subject: subjMap[topic] || 'general',
              difficulty: 'easy',
              q: 'Fill in the real Wikipedia fact: "' + clozeSentence + '"',
              correct: title,
              wrong: decoys,
              why: extract.slice(0, 260),
              hint: 'Look at the exact field or place described around the blank.',
              source: { label: 'Wikipedia', title: title, url: wikiUrl }
            }));
          }
        }
      }
    }

    return validateQuestionList(out.filter(Boolean));
  }

  // --- Live Internet Fetcher 3: Open Trivia DB (Keyless Educational Trivia API) ---
  async function fetchOpenTriviaWeb(topic, amount, timeoutMs) {
    const catMap = {
      science: [17, 18, 30],   // Science & Nature, Computers, Gadgets
      geography: [22],         // Geography
      history: [23],           // History
      tech: [18, 30],          // Computers, Gadgets
      nature: [27, 17],        // Animals, Science & Nature
      mixed: [9, 17, 22, 23, 27, 18]
    };
    const cats = catMap[topic] || catMap.mixed;
    const catId = cats[Math.floor(Math.random() * cats.length)];
    const count = Math.max(3, Math.min(12, Number(amount) || 8));
    const url = 'https://opentdb.com/api.php?amount=' + count + '&category=' + catId + '&type=multiple&encode=url3986';
    const data = await fetchJsonWithTimeout(url, timeoutMs || 5000);
    if (!data || data.response_code !== 0 || !Array.isArray(data.results)) return [];

    return validateQuestionList(data.results.map(function (r, idx) {
      const question = stripHtml(decodeURIComponent(r.question || ''));
      const correct = stripHtml(decodeURIComponent(r.correct_answer || ''));
      const wrong = (r.incorrect_answers || []).map(x => stripHtml(decodeURIComponent(x)));
      const cat = stripHtml(decodeURIComponent(r.category || 'General Knowledge'));
      return makeQuizItem({
        id: 'otdb-' + Math.abs(hashStr(question)).toString(36),
        topic: topic === 'mixed' ? cat.toLowerCase().replace(/[^a-z]+/g, '-') : topic,
        subject: cat.toLowerCase().includes('computer') ? 'tech' : cat.toLowerCase().includes('science') ? 'physics' : cat.toLowerCase().includes('geography') ? 'general' : 'general',
        difficulty: r.difficulty === 'hard' ? 'hard' : r.difficulty === 'easy' ? 'easy' : 'medium',
        q: question,
        correct: correct,
        wrong: wrong,
        why: 'Verified answer: ' + correct + '. Added to your ' + cat + ' learning notes!',
        hint: 'Category: ' + cat + ' · Difficulty: ' + (r.difficulty || 'medium'),
        source: { label: 'Open Trivia DB · ' + cat, title: 'Read more about ' + correct, url: 'https://en.wikipedia.org/wiki/Special:Search?search=' + encodeURIComponent(correct) }
      });
    }).filter(Boolean));
  }

  // --- Live Internet Fetcher 4: NASA Astronomy Picture of the Day ---
  async function fetchNasaApodQuestion(dateObj, timeoutMs) {
    const d = dateObj ? new Date(dateObj) : new Date();
    const dayKey = utcDateKey(d);
    const url = 'https://api.nasa.gov/planetary/apod?api_key=DEMO_KEY&date=' + encodeURIComponent(dayKey);
    const item = await fetchJsonWithTimeout(url, timeoutMs || 4500);
    if (!item || !item.title || !item.explanation || item.media_type !== 'image') return null;
    const title = stripHtml(item.title);
    const expl = stripHtml(item.explanation);
    if (title.length < 4 || title.length > 68 || expl.length < 60) return null;

    const decoys = ['Pillars of Creation (Eagle Nebula)', 'Andromeda Galaxy (M31)', 'Aurora Borealis over Iceland'];
    const wrong = decoys.filter(x => x.toLowerCase() !== title.toLowerCase());
    const q = makeQuizItem({
      id: 'nasa-apod-' + dayKey,
      topic: 'science',
      subject: 'physics',
      difficulty: 'medium',
      q: 'According to NASA’s Astronomy Picture of the Day for ' + dayKey + ', which real cosmic subject was featured?',
      correct: title,
      wrong: wrong,
      why: expl.slice(0, 260) + (expl.length > 260 ? '…' : ''),
      hint: 'Check the key astronomical structure mentioned in NASA’s description.',
      source: { label: 'NASA · APOD', title: title, url: item.url || ('https://apod.nasa.gov/apod/ap' + dayKey.slice(2).replace(/-/g, '') + '.html') }
    });
    return q;
  }

  function fetchJsonWithTimeout(url, timeoutMs) {
    const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), timeoutMs || 5000) : null;
    const headers = { 'Accept': 'application/json' };
    if (typeof window === 'undefined') {
      headers['User-Agent'] = 'QZ-DailyQuizWorker/1.0 (https://github.com/Ad3n1x/Quiz-App)';
    }
    return fetch(url, { signal: ctrl ? ctrl.signal : undefined, headers: headers })
      .then(function (res) {
        if (timer) clearTimeout(timer);
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .catch(function (err) {
        if (timer) clearTimeout(timer);
        throw err;
      });
  }

  function getSeenIds() {
    if (typeof localStorage === 'undefined') return [];
    try {
      const raw = JSON.parse(localStorage.getItem(SEEN_STORAGE_KEY) || '[]');
      return Array.isArray(raw) ? raw : [];
    } catch (e) { return []; }
  }

  function rememberSeenIds(ids) {
    if (typeof localStorage === 'undefined') return;
    try {
      const merged = [...getSeenIds()];
      (ids || []).forEach(function (id) {
        const idx = merged.indexOf(id);
        if (idx !== -1) merged.splice(idx, 1);
        merged.push(id);
      });
      localStorage.setItem(SEEN_STORAGE_KEY, JSON.stringify(merged.slice(-180)));
    } catch (e) {}
  }

  // --- Curated Web Vault Selector (Anti-Repetition + Daily Seeded Rotation) ---
  function getCuratedVaultQuestions(topic, count, dateKey, opts) {
    const t = topic || 'mixed';
    const seen = new Set(opts && opts.avoidSeen ? getSeenIds() : []);
    let pool = t === 'mixed'
      ? WEB_KNOWLEDGE_VAULT
      : WEB_KNOWLEDGE_VAULT.filter(item => item.topic === t);

    if (!pool.length) pool = WEB_KNOWLEDGE_VAULT;

    const seedPrefix = (opts && opts.freshRandom ? String(Date.now()) + '-' + Math.random() : String(dateKey || utcDateKey()));
    const shuffled = opts && opts.freshRandom ? randomShuffle(pool) : seededShuffle(pool, seedPrefix + '-' + t);
    const unseen = shuffled.filter(item => !seen.has(item.id));
    const ordered = unseen.concat(shuffled.filter(item => seen.has(item.id)));

    const built = ordered.map(function (raw) {
      return makeQuizItem({
        id: raw.id + '-' + seedPrefix.slice(0, 8),
        topic: raw.topic,
        subject: raw.topic === 'science' ? 'physics' : raw.topic === 'tech' ? 'tech' : raw.topic === 'nature' ? 'biology' : 'general',
        difficulty: 'medium',
        q: raw.q,
        correct: raw.correct,
        wrong: raw.wrong,
        why: raw.why,
        hint: raw.hint,
        source: raw.source,
        seed: opts && opts.freshRandom ? null : seedPrefix
      });
    }).filter(Boolean);

    return validateQuestionList(built).slice(0, Math.max(1, Number(count) || 10));
  }

  // --- Build a Daily Web Pack (used by Node Worker, Backend Server, and Browser Client!) ---
  async function generateDailyWebPack(options) {
    const opts = options || {};
    const dateObj = opts.date ? new Date(opts.date) : new Date();
    const dayKey = utcDateKey(dateObj);
    const topic = opts.topic || 'mixed';
    const targetCount = Math.max(3, Math.min(15, Number(opts.count) || 10));
    const timeoutMs = Number(opts.timeoutMs) || 4500;
    const allowNetwork = opts.allowNetwork !== false;
    const sourcesUsed = [];

    let liveQuestions = [];

    if (allowNetwork) {
      const tasks = [];
      if (topic === 'mixed' || topic === 'history') {
        tasks.push(fetchWikipediaOnThisDay(dateObj, timeoutMs).then(qs => {
          if (qs.length) sourcesUsed.push('Wikipedia On This Day');
          return qs;
        }).catch(() => []));
      }
      if (topic === 'mixed' || ['science', 'history', 'geography', 'tech', 'nature', 'africa'].includes(topic)) {
        const wikiTopic = topic === 'mixed'
          ? seededShuffle(['science', 'geography', 'tech', 'nature', 'history'], 'mixwt-' + dayKey)[0]
          : topic;
        tasks.push(fetchWikipediaDiscoveries(wikiTopic, dateObj, timeoutMs).then(qs => {
          if (qs.length) sourcesUsed.push('Wikipedia Live');
          return qs;
        }).catch(() => []));
      }
      if (topic !== 'africa') {
        tasks.push(fetchOpenTriviaWeb(topic, Math.max(6, targetCount), timeoutMs).then(qs => {
          if (qs.length) sourcesUsed.push('Open Trivia DB');
          return qs;
        }).catch(() => []));
      }
      if (topic === 'mixed' || topic === 'science') {
        tasks.push(fetchNasaApodQuestion(dateObj, timeoutMs).then(q => {
          if (q) { sourcesUsed.push('NASA APOD'); return [q]; }
          return [];
        }).catch(() => []));
      }

      const chunks = await Promise.all(tasks);
      liveQuestions = chunks.flat();
    }

    // Combine live internet questions (prioritized!) + web-referenced curated vault for guaranteed full, balanced, educational quiz
    const combined = validateQuestionList(liveQuestions);
    const seen = new Set(opts.avoidSeen ? getSeenIds() : []);

    const liveOrdered = opts.freshRandom ? randomShuffle(combined) : seededShuffle(combined, 'live-' + dayKey + '-' + topic);
    const picked = [];
    const seenPrompts = new Set();

    liveOrdered.forEach(function (q) {
      if (picked.length >= targetCount) return;
      const k = q.q.toLowerCase();
      if (seenPrompts.has(k)) return;
      seenPrompts.add(k);
      picked.push(q);
    });

    if (picked.length < targetCount) {
      const fallbackPool = getCuratedVaultQuestions(topic, targetCount * 2, dayKey, {
        freshRandom: !!opts.freshRandom,
        avoidSeen: opts.avoidSeen !== false
      });
      fallbackPool.forEach(function (q) {
        if (picked.length >= targetCount) return;
        const k = q.q.toLowerCase();
        if (seenPrompts.has(k)) return;
        seenPrompts.add(k);
        picked.push(q);
      });
      sourcesUsed.push('QZ Verified Knowledge Vault (Wikipedia / NASA / UNESCO cited)');
    }

    // Ensure crisp topic mix when topic === 'mixed'
    const finalQuestions = opts.freshRandom ? randomShuffle(picked) : seededShuffle(picked, 'final-' + dayKey + '-' + topic);

    return {
      date: dayKey,
      topic: topic,
      generatedAt: new Date().toISOString(),
      mode: liveQuestions.length > 0 ? 'live-web' : 'curated-vault',
      sources: [...new Set(sourcesUsed)],
      questions: finalQuestions.slice(0, targetCount)
    };
  }

  return {
    TOPICS: TOPICS,
    WEB_KNOWLEDGE_VAULT: WEB_KNOWLEDGE_VAULT,
    utcDateKey: utcDateKey,
    formatUtcCountdown: formatUtcCountdown,
    makeQuizItem: makeQuizItem,
    validateQuestionList: validateQuestionList,
    fetchWikipediaOnThisDay: fetchWikipediaOnThisDay,
    fetchWikipediaDiscoveries: fetchWikipediaDiscoveries,
    fetchOpenTriviaWeb: fetchOpenTriviaWeb,
    fetchNasaApodQuestion: fetchNasaApodQuestion,
    getCuratedVaultQuestions: getCuratedVaultQuestions,
    generateDailyWebPack: generateDailyWebPack,
    rememberSeenIds: rememberSeenIds,
    getSeenIds: getSeenIds
  };
});
