/* QZ Curated Question Banks — Verified across 6 subject arenas × 3 difficulty tiers + Daily, Blitz & Studio templates. */
(function (global) {
  'use strict';

  function q(id, question, options, correct, why, hint) {
    return { id, q: question, a: options, correct: correct, why: why, hint: hint || '' };
  }

  const SUBJECTS = {
    math: {
      key: 'math',
      name: 'Mathematics',
      shortName: 'Math',
      icon: '➗',
      tagline: 'Arithmetic, algebra, geometry & sharp problem-solving.',
      color: '#8bc8f4',
      accentSoft: 'rgba(139, 200, 244, 0.14)',
      hubUrl: './math.html',
      quizUrls: { easy: './mathquiz.html', medium: './mathnorm.html', hard: './mathhard.html' },
      difficulties: {
        easy: [
          q('ma-e-1', 'What is 15 × 4?', ['45', '60', '64', '75'], 1, '15 × 4 adds 15 four times (15 + 15 + 15 + 15 = 60).', 'Think of four fifteen-dollar notes.'),
          q('ma-e-2', 'Solve: 36 ÷ 6', ['5', '6', '7', '8'], 1, '6 × 6 = 36, so 36 divided by 6 equals 6.', 'What number multiplied by 6 gives 36?'),
          q('ma-e-3', 'What is 25% of 80?', ['15', '20', '25', '30'], 1, '25% is one quarter, and 80 ÷ 4 = 20.', 'Divide 80 by 4.'),
          q('ma-e-4', 'Simplify: 3² + 4', ['10', '12', '13', '16'], 2, '3² = 3 × 3 = 9, and 9 + 4 = 13.', 'Square 3 before adding 4.'),
          q('ma-e-5', 'What is the perimeter of a square with side length 5 cm?', ['10 cm', '15 cm', '20 cm', '25 cm'], 2, 'A square has 4 equal sides, so perimeter = 4 × 5 = 20 cm.', 'Add 5 cm four times.'),
          q('ma-e-6', 'What is 7/10 written as a decimal?', ['0.07', '0.7', '7.0', '0.17'], 1, 'Dividing 7 by 10 moves the decimal point one place left, giving 0.7.', 'Seven tenths.'),
          q('ma-e-7', 'Which of the following numbers is prime?', ['21', '27', '29', '33'], 2, '29 has no positive divisors other than 1 and 29 (21 = 3×7, 27 = 3³, 33 = 3×11).', 'It is not divisible by 2, 3, or 5.'),
          q('ma-e-8', 'What is the mean (average) of 4, 8, 10, and 14?', ['8', '9', '10', '12'], 1, 'Add them to get 36, then divide by 4: 36 ÷ 4 = 9.', 'Sum the four numbers and divide by 4.'),
          q('ma-e-9', 'How many degrees are in a right angle?', ['45°', '90°', '120°', '180°'], 1, 'A right angle measures exactly 90 degrees (one quarter of a full turn).', 'Think of the corner of a square.'),
          q('ma-e-10', 'What is 144 ÷ 12?', ['10', '11', '12', '14'], 2, '12 × 12 = 144, so 144 ÷ 12 = 12.', 'It is the square of 12.'),
          q('ma-e-11', 'A shirt costs ₦4,000 and is discounted by 10%. What is the sale price?', ['₦3,400', '₦3,600', '₦3,800', '₦4,400'], 1, '10% of ₦4,000 is ₦400, so the sale price is ₦4,000 − ₦400 = ₦3,600.', 'Subtract one tenth of ₦4,000.'),
          q('ma-e-12', 'What is the value of x in: x + 17 = 42?', ['23', '25', '27', '29'], 1, 'Subtract 17 from both sides: 42 − 17 = 25.', 'What plus 17 makes 42?'),
          q('ma-e-13', 'How many faces does a standard cube have?', ['4', '6', '8', '12'], 1, 'A cube has 6 square faces (top, bottom, front, back, left, right).', 'Think of a standard six-sided die.'),
          q('ma-e-14', 'What is 3/4 + 1/8?', ['4/12', '7/8', '5/8', '1/2'], 1, 'Convert 3/4 to 6/8, then add 1/8 to get 7/8.', 'Rewrite 3/4 with denominator 8 first.'),
          q('ma-e-15', 'What is the area of a rectangle with length 9 m and width 4 m?', ['13 m²', '26 m²', '36 m²', '40 m²'], 2, 'Area of a rectangle = length × width = 9 × 4 = 36 m².', 'Multiply length by width.'),
          q('ma-e-16', 'What is 2⁵?', ['10', '16', '25', '32'], 3, '2⁵ = 2 × 2 × 2 × 2 × 2 = 32.', 'Double 2 five times.'),
          q('ma-e-17', 'What is the next number in the pattern: 3, 6, 12, 24, __?', ['30', '36', '42', '48'], 3, 'Each term doubles the previous number, so 24 × 2 = 48.', 'Multiply the previous number by 2.'),
          q('ma-e-18', 'How many millimetres are in 3.5 centimetres?', ['3.5 mm', '35 mm', '350 mm', '0.35 mm'], 1, '1 centimetre equals 10 millimetres, so 3.5 cm = 35 mm.', 'Multiply by 10.')
        ],
        medium: [
          q('ma-m-1', 'Solve for x: 3x − 7 = 20', ['7', '8', '9', '11'], 2, 'Add 7 to both sides (3x = 27), then divide by 3 to get x = 9.', 'First add 7, then divide by 3.'),
          q('ma-m-2', 'A right triangle has legs of 6 cm and 8 cm. What is the length of its hypotenuse?', ['10 cm', '12 cm', '14 cm', '15 cm'], 0, 'By the Pythagorean theorem, c² = 6² + 8² = 36 + 64 = 100, so c = 10 cm.', 'Use a² + b² = c².'),
          q('ma-m-3', 'If f(x) = 2x² − 3x + 1, what is f(4)?', ['17', '21', '25', '29'], 1, '2(16) − 3(4) + 1 = 32 − 12 + 1 = 21.', 'Substitute x = 4 carefully.'),
          q('ma-m-4', 'What is the sum of the interior angles of a pentagon?', ['360°', '540°', '720°', '900°'], 1, 'For an n-sided polygon, sum = (n − 2) × 180° = (5 − 2) × 180° = 540°.', 'Split a pentagon into 3 triangles.'),
          q('ma-m-5', 'A fair six-sided die is rolled once. What is the probability of rolling a number greater than 4?', ['1/6', '1/3', '1/2', '2/3'], 1, 'Numbers greater than 4 are 5 and 6 (2 outcomes out of 6), so 2/6 = 1/3.', 'Only 5 and 6 qualify out of 6 faces.'),
          q('ma-m-6', 'Simplify: (2x³y²)²', ['2x⁶y⁴', '4x⁶y⁴', '4x⁵y⁴', '4x⁶y²'], 1, 'Square the coefficient (2² = 4) and multiply each exponent by 2 to get 4x⁶y⁴.', 'Apply the exponent to 2 as well as x and y.'),
          q('ma-m-7', 'What is the slope of the line passing through (2, 3) and (6, 11)?', ['1', '2', '3', '4'], 1, 'Slope m = (11 − 3) / (6 − 2) = 8 / 4 = 2.', 'Rise over run: (y₂ − y₁) / (x₂ − x₁).'),
          q('ma-m-8', 'What is the volume of a cylinder with radius 3 cm and height 10 cm? (Use π ≈ 3.14)', ['94.2 cm³', '188.4 cm³', '282.6 cm³', '314.0 cm³'], 2, 'V = πr²h = 3.14 × 9 × 10 = 282.6 cm³.', 'Use V = πr²h with r² = 9.'),
          q('ma-m-9', 'What are the roots of x² − 5x + 6 = 0?', ['−2 and −3', '2 and 3', '−1 and 6', '1 and 6'], 1, 'Factor as (x − 2)(x − 3) = 0, giving x = 2 and x = 3.', 'Find two numbers that multiply to 6 and add to −5.'),
          q('ma-m-10', 'The angles of a triangle are in the ratio 2 : 3 : 4. What is the largest angle?', ['60°', '70°', '80°', '90°'], 2, 'Total parts = 2 + 3 + 4 = 9. Largest angle = (4/9) × 180° = 80°.', 'Divide 180° by 9 parts first.'),
          q('ma-m-11', 'If a ₦50,000 investment grows at 10% simple interest per year, how much interest does it earn in 3 years?', ['₦5,000', '₦15,000', '₦16,550', '₦65,000'], 1, 'Simple interest = P × R × T = 50,000 × 0.10 × 3 = ₦15,000.', 'Simple interest does not compound.'),
          q('ma-m-12', 'What is the midpoint between points (−2, 5) and (6, −1)?', ['(2, 2)', '(4, 4)', '(2, 3)', '(0, 2)'], 0, 'Midpoint = ((−2 + 6)/2, (5 + (−1))/2) = (4/2, 4/2) = (2, 2).', 'Average the x-coordinates and average the y-coordinates.'),
          q('ma-m-13', 'What is sin(30°)?', ['√3/2', '1/2', '√2/2', '1'], 1, 'In a 30°–60°–90° triangle, the side opposite 30° is half the hypotenuse, so sin(30°) = 1/2.', 'Recall the standard 30°–60°–90° triangle.'),
          q('ma-m-14', 'What is the 10th term of the arithmetic sequence 3, 7, 11, 15, ...?', ['35', '39', '43', '47'], 1, 'aₙ = a₁ + (n − 1)d = 3 + 9(4) = 39.', 'Common difference d is 4.'),
          q('ma-m-15', 'How many ways can you choose 2 books from a shelf of 5 distinct books?', ['5', '10', '20', '25'], 1, 'Order does not matter, so C(5, 2) = (5 × 4) / 2 = 10.', 'Use combinations: 5 × 4 ÷ 2.'),
          q('ma-m-16', 'Simplify: √72', ['6√2', '3√8', '8√2', '4√3'], 0, '√72 = √(36 × 2) = 6√2.', 'Factor out the largest perfect square (36).'),
          q('ma-m-17', 'Two parallel lines are crossed by a transversal. If one angle measures 68°, what is its co-interior (same-side interior) angle?', ['68°', '112°', '122°', '22°'], 1, 'Co-interior angles between parallel lines sum to 180°, so 180° − 68° = 112°.', 'They add up to 180°.'),
          q('ma-m-18', 'What is the median of: 11, 4, 18, 7, 15, 9?', ['9', '10', '11', '12'], 1, 'Ordered: 4, 7, 9, 11, 15, 18. The middle two numbers are 9 and 11, and (9 + 11)/2 = 10.', 'Sort first, then average the two middle values.')
        ],
        hard: [
          q('ma-h-1', 'What is the derivative of f(x) = 3x³ − 4x² + 7x − 2?', ['9x² − 8x + 7', '9x² − 4x + 7', '3x² − 8x + 7', '9x³ − 8x² + 7'], 0, 'Apply the power rule term-by-term: d/dx(3x³) = 9x², d/dx(−4x²) = −8x, d/dx(7x) = 7, constant = 0.', 'Multiply each coefficient by its power and reduce the power by 1.'),
          q('ma-h-2', 'Evaluate log₂(64) + log₃(1/9).', ['2', '4', '6', '8'], 1, 'log₂(64) = 6 (since 2⁶ = 64) and log₃(1/9) = −2 (since 3⁻² = 1/9), so 6 + (−2) = 4.', '2⁶ = 64 and 3⁻² = 1/9.'),
          q('ma-h-3', 'How many distinct arrangements are there of the letters in the word "BANANA"?', ['60', '120', '360', '720'], 0, '6 letters with 3 A’s and 2 N’s: 6! / (3! × 2!) = 720 / (6 × 2) = 60.', 'Divide 6! by the factorials of repeated letters.'),
          q('ma-h-4', 'What is the sum of the infinite geometric series: 27 + 9 + 3 + 1 + 1/3 + ...?', ['40', '40.5', '54', '81'], 1, 'S∞ = a / (1 − r) = 27 / (1 − 1/3) = 27 / (2/3) = 40.5.', 'Use a / (1 − r) with a = 27 and r = 1/3.'),
          q('ma-h-5', 'If sin(θ) = 5/13 and θ is acute, what is cos(2θ)?', ['119/169', '−119/169', '120/169', '10/13'], 0, 'cos(2θ) = 1 − 2sin²(θ) = 1 − 2(25/169) = (169 − 50)/169 = 119/169.', 'Use cos(2θ) = 1 − 2sin²(θ).'),
          q('ma-h-6', 'What is the remainder when 2¹⁰⁰ is divided by 7?', ['1', '2', '4', '6'], 1, 'By Fermat’s Little Theorem, 2⁶ ≡ 1 (mod 7). Since 100 = 6×16 + 4, 2¹⁰⁰ ≡ 2⁴ = 16 ≡ 2 (mod 7).', 'Find the repeating remainder cycle of powers of 2 mod 7.'),
          q('ma-h-7', 'What is the determinant of the matrix [[3, 5], [2, 4]]?', ['2', '7', '10', '22'], 0, 'For [[a, b], [c, d]], det = ad − bc = (3)(4) − (5)(2) = 12 − 10 = 2.', 'Multiply main diagonal, subtract anti-diagonal.'),
          q('ma-h-8', 'Evaluate the definite integral ∫₀² (3x² + 1) dx.', ['8', '10', '12', '14'], 1, 'Antiderivative is x³ + x. Evaluated from 0 to 2: (8 + 2) − (0 + 0) = 10.', 'Find the antiderivative, then plug in 2 and 0.'),
          q('ma-h-9', 'In a normal distribution with mean 50 and standard deviation 5, approximately what percentage of data lies between 45 and 55?', ['50%', '68%', '95%', '99.7%'], 1, '45 to 55 is ±1 standard deviation from the mean; the empirical rule states ≈68% lies within 1σ.', 'Remember the 68–95–99.7 empirical rule.'),
          q('ma-h-10', 'What is the complex number modulus |3 + 4i|?', ['5', '7', '25', '√7'], 0, '|a + bi| = √(a² + b²) = √(9 + 16) = √25 = 5.', 'Use the Pythagorean theorem on real and imaginary parts.'),
          q('ma-h-11', 'If tan(θ) = 3/4 and θ is in Quadrant III (180° to 270°), what is sin(θ)?', ['3/5', '−3/5', '4/5', '−4/5'], 1, 'In Quadrant III, both sine and cosine are negative. Opposite = −3, hypotenuse = 5, so sin(θ) = −3/5.', 'In QIII, x and y are negative while r = 5 is positive.'),
          q('ma-h-12', 'What is the limit as x approaches 0 of sin(5x) / x?', ['0', '1', '5', 'undefined'], 2, 'Using lim(u→0) sin(u)/u = 1, sin(5x)/x = 5 · sin(5x)/(5x) → 5.', 'Multiply and divide inside the sine by 5.'),
          q('ma-h-13', 'Solve for x: e²ˣ − 5eˣ + 6 = 0.', ['ln(2) and ln(3)', '2 and 3', 'ln(6) and 0', 'e² and e³'], 0, 'Let u = eˣ: u² − 5u + 6 = (u − 2)(u − 3) = 0, so eˣ = 2 or 3, giving x = ln(2) or ln(3).', 'Substitute u = eˣ to make it quadratic.'),
          q('ma-h-14', 'How many diagonals does a regular decagon (10-sided polygon) have?', ['25', '35', '45', '90'], 1, 'Each vertex connects to 7 non-adjacent vertices, and each diagonal is counted twice: 10 × 7 ÷ 2 = 35.', 'Formula is n(n − 3) / 2.'),
          q('ma-h-15', 'What is the solution set of |2x − 5| < 7?', ['−1 < x < 6', 'x < 6', '−6 < x < 1', 'x < −1 or x > 6'], 0, '−7 < 2x − 5 < 7 ⇒ −2 < 2x < 12 ⇒ −1 < x < 6.', 'Split into a compound inequality −7 < 2x − 5 < 7.'),
          q('ma-h-16', 'What is the vertex x-coordinate of the parabola y = 2x² − 12x + 5?', ['−3', '3', '6', '−6'], 1, 'For y = ax² + bx + c, x-vertex = −b / (2a) = −(−12) / (2 × 2) = 12 / 4 = 3.', 'Use −b / (2a).'),
          q('ma-h-17', 'If A and B are independent events with P(A) = 0.4 and P(B) = 0.5, what is P(A ∪ B)?', ['0.2', '0.7', '0.9', '0.45'], 1, 'P(A ∪ B) = P(A) + P(B) − P(A ∩ B) = 0.4 + 0.5 − (0.4 × 0.5) = 0.7.', 'Subtract P(A)·P(B) from P(A) + P(B).'),
          q('ma-h-18', 'What is the 4th derivative of f(x) = x⁴ − 2x³ + 5x² − x + 9?', ['24', '24x − 12', '12x² − 12x + 10', '0'], 0, 'f′ = 4x³ − 6x² + 10x − 1, f″ = 12x² − 12x + 10, f‴ = 24x − 12, f⁽⁴⁾ = 24.', 'Differentiate four times; all lower-degree terms vanish.')
        ]
      }
    },
    physics: {
      key: 'physics',
      name: 'Physics',
      shortName: 'Physics',
      icon: '⚡',
      tagline: 'Motion, energy, waves, electricity & the laws of the universe.',
      color: '#a4f2d6',
      accentSoft: 'rgba(164, 242, 214, 0.14)',
      hubUrl: './phyquiz.html',
      quizUrls: { easy: './phyeasy.html', medium: './phynorm.html', hard: './phyhard.html' },
      difficulties: {
        easy: [
          q('ph-e-1', 'What is the SI unit of force?', ['Joule', 'Newton', 'Watt', 'Pascal'], 1, 'Force is measured in Newtons (N), where 1 N = 1 kg·m/s².', 'Named after Isaac Newton.'),
          q('ph-e-2', 'Which instrument measures electric current in a circuit?', ['Voltmeter', 'Thermometer', 'Ammeter', 'Barometer'], 2, 'An ammeter measures electric current in amperes (A) and is connected in series.', 'Ampere → Ammeter.'),
          q('ph-e-3', 'Approximately how fast does light travel in a vacuum?', ['3 × 10⁶ m/s', '3 × 10⁸ m/s', '3 × 10¹⁰ m/s', '300 m/s'], 1, 'The speed of light in vacuum is approximately 3 × 10⁸ metres per second (300,000 km/s).', 'Roughly 300 million metres per second.'),
          q('ph-e-4', 'What kind of energy does a moving bicycle possess?', ['Chemical energy', 'Potential energy', 'Kinetic energy', 'Nuclear energy'], 2, 'Kinetic energy is the energy an object possesses due to its motion (KE = ½mv²).', 'From the Greek word kinesis, meaning motion.'),
          q('ph-e-5', 'What is the SI unit of electrical resistance?', ['Ohm', 'Ampere', 'Volt', 'Coulomb'], 0, 'Electrical resistance is measured in ohms (Ω), named after Georg Simon Ohm.', 'Represented by the Greek letter Ω.'),
          q('ph-e-6', 'What causes an object to sink in water?', ['Its density is less than water', 'Its density is greater than water', 'It has no mass', 'It is brightly coloured'], 1, 'An object sinks when its overall density is greater than the density of the fluid it displaces.', 'Compare its density to water (1 g/cm³).'),
          q('ph-e-7', 'Which type of wave requires a medium (such as air or water) to travel?', ['Light wave', 'Radio wave', 'Sound wave', 'X-ray'], 2, 'Sound is a mechanical longitudinal wave, so it cannot travel through a vacuum.', 'You cannot hear sound in empty space.'),
          q('ph-e-8', 'What is the acceleration due to gravity near Earth’s surface?', ['1.6 m/s²', '9.8 m/s²', '15.0 m/s²', '3.0 m/s²'], 1, 'Near Earth’s surface, free-falling objects accelerate downward at roughly 9.8 m/s².', 'Close to 10 m/s².'),
          q('ph-e-9', 'In a simple circuit, which component stores electrical energy in an electric field?', ['Resistor', 'Capacitor', 'Fuse', 'Switch'], 1, 'A capacitor stores electric charge and energy between two conductive plates separated by an insulator.', 'Two plates separated by a dielectric.'),
          q('ph-e-10', 'Why does a swimming pool often appear shallower than it really is when viewed from above?', ['Reflection', 'Refraction of light', 'Diffraction', 'Total darkness'], 1, 'Light bends away from the normal as it exits water into air, making the bottom appear higher.', 'Light changes speed between water and air.'),
          q('ph-e-11', 'What is the boiling point of pure water at standard atmospheric pressure (1 atm)?', ['50°C', '90°C', '100°C', '120°C'], 2, 'At 1 atmosphere of pressure, pure water boils at 100°C (212°F / 373.15 K).', 'Standard Celsius scale benchmark.'),
          q('ph-e-12', 'Which form of heat transfer can travel through the vacuum of space?', ['Conduction', 'Convection', 'Radiation', 'Evaporation'], 2, 'Electromagnetic radiation (like sunlight) transfers heat without needing particles or a medium.', 'How the Sun warms the Earth.'),
          q('ph-e-13', 'What does a lever multiply when effort is applied far from the fulcrum?', ['Force', 'Temperature', 'Voltage', 'Frequency'], 0, 'A lever increases mechanical advantage, multiplying the input force.', 'Think of using a crowbar to lift a heavy stone.'),
          q('ph-e-14', 'Like magnetic poles placed near each other will:', ['Attract each other', 'Repel each other', 'Lose their magnetism', 'Reverse instantly'], 1, 'Like poles (N–N or S–S) repel, while opposite poles (N–S) attract.', 'Try pushing two North poles together.'),
          q('ph-e-15', 'Which colour of visible light has the longest wavelength?', ['Violet', 'Blue', 'Green', 'Red'], 3, 'In the visible spectrum (ROYGBIV), red light has the longest wavelength (~700 nm) and lowest frequency.', 'Think of the first colour of a rainbow.'),
          q('ph-e-16', 'What is the SI unit of power?', ['Joule', 'Newton', 'Watt', 'Volt'], 2, 'Power is the rate of transferring energy per second, measured in watts (W = J/s).', 'Often seen on light bulbs.'),
          q('ph-e-17', 'An object moving at constant velocity in a straight line has what net force acting on it?', ['Increasing force', 'Constant forward force', 'Zero net force', 'Backward force'], 2, 'By Newton’s First Law, zero net force means an object stays at rest or continues at constant velocity.', 'Newton’s First Law of inertia.'),
          q('ph-e-18', 'Which simple machine consists of a wheel with a grooved rim and a rope?', ['Pulley', 'Wedge', 'Screw', 'Inclined plane'], 0, 'A pulley changes the direction of an applied force and can provide mechanical advantage.', 'Used on flagpoles and cranes.')
        ],
        medium: [
          q('ph-m-1', 'A car accelerates uniformly from rest at 3 m/s² for 6 seconds. What is its final velocity?', ['12 m/s', '15 m/s', '18 m/s', '24 m/s'], 2, 'Using v = u + at = 0 + (3)(6) = 18 m/s.', 'Multiply acceleration by time since initial velocity is 0.'),
          q('ph-m-2', 'A 12 V battery is connected across a 4 Ω resistor. How much current flows through the circuit?', ['2 A', '3 A', '4 A', '8 A'], 1, 'By Ohm’s Law, I = V / R = 12 / 4 = 3 A.', 'Divide voltage by resistance.'),
          q('ph-m-3', 'A 2 kg trolley moving at 5 m/s collides and sticks to a stationary 3 kg trolley. What is their combined velocity right after collision?', ['1 m/s', '2 m/s', '2.5 m/s', '5 m/s'], 1, 'By conservation of momentum: (2)(5) = (2 + 3)v ⇒ 10 = 5v ⇒ v = 2 m/s.', 'Total momentum before = total momentum after.'),
          q('ph-m-4', 'A sound wave has a frequency of 250 Hz and a wavelength of 1.4 m. What is its speed?', ['176 m/s', '351 m/s', '350 m/s', '364 m/s'], 2, 'Wave speed v = f × λ = 250 × 1.4 = 350 m/s.', 'Multiply frequency by wavelength.'),
          q('ph-m-5', 'How much work is done when a steady force of 25 N pushes a box 4 m in the direction of the force?', ['29 J', '50 J', '100 J', '200 J'], 2, 'Work W = F × d = 25 N × 4 m = 100 J.', 'Multiply force by distance.'),
          q('ph-m-6', 'A 1000 W electric kettle runs for 2 minutes. How much electrical energy does it use?', ['1000 J', '2000 J', '120,000 J', '500,000 J'], 2, 'Energy = Power × time in seconds = 1000 W × 120 s = 120,000 J (120 kJ).', 'Convert 2 minutes into 120 seconds first.'),
          q('ph-m-7', 'Two 6 Ω resistors are connected in parallel. What is their equivalent resistance?', ['12 Ω', '6 Ω', '3 Ω', '1.5 Ω'], 2, 'For two equal resistors in parallel, R_eq = R / 2 = 6 / 2 = 3 Ω.', 'Parallel paths reduce total resistance.'),
          q('ph-m-8', 'Which law states that the pressure of a fixed mass of gas is inversely proportional to its volume at constant temperature?', ['Charles’s Law', 'Boyle’s Law', 'Ohm’s Law', 'Hooke’s Law'], 1, 'Boyle’s Law states P ∝ 1/V (or PV = constant) when temperature is constant.', 'P₁V₁ = P₂V₂.'),
          q('ph-m-9', 'An object of mass 4 kg is lifted vertically by 5 m. How much gravitational potential energy does it gain? (g = 9.8 m/s²)', ['98 J', '196 J', '200 J', '392 J'], 1, 'ΔPE = mgh = 4 × 9.8 × 5 = 196 J.', 'Use m × g × h.'),
          q('ph-m-10', 'A wave transfers from air into glass at an oblique angle and slows down. How does its wavelength and frequency behave?', ['Frequency increases, wavelength stays same', 'Frequency stays same, wavelength decreases', 'Both frequency and wavelength decrease', 'Frequency decreases, wavelength increases'], 1, 'Frequency is set by the source and stays constant; since v decreases in glass, λ = v/f also decreases.', 'Frequency does not change at a boundary.'),
          q('ph-m-11', 'What happens to the total resistance of a series circuit if a third identical resistor is added in series?', ['It decreases', 'It stays the same', 'It increases', 'It becomes zero'], 2, 'In series, resistances add directly: R_total = R₁ + R₂ + R₃.', 'Adding obstacles in a single path increases total resistance.'),
          q('ph-m-12', 'What is the momentum of a 0.5 kg football travelling at 12 m/s?', ['3 kg·m/s', '6 kg·m/s', '12 kg·m/s', '24 kg·m/s'], 1, 'Momentum p = m × v = 0.5 × 12 = 6 kg·m/s.', 'Multiply mass by velocity.'),
          q('ph-m-13', 'A converging (convex) lens forms a real, inverted, magnified image when an object is placed:', ['Beyond 2F', 'Exactly at F', 'Between F and 2F', 'Behind the lens'], 2, 'Placing an object between the focal point F and 2F produces a real, inverted, magnified image beyond 2F.', 'Just outside the focal length.'),
          q('ph-m-14', 'Which type of nuclear decay emits a helium-4 nucleus?', ['Alpha decay', 'Beta decay', 'Gamma decay', 'Positron emission'], 0, 'An alpha (α) particle consists of 2 protons and 2 neutrons — a helium-4 nucleus.', 'Symbol α, charge +2.'),
          q('ph-m-15', 'A spring with spring constant k = 200 N/m is stretched by 0.15 m. What is the elastic potential energy stored?', ['1.5 J', '2.25 J', '3.0 J', '4.5 J'], 1, 'Elastic potential energy = ½kx² = 0.5 × 200 × (0.15)² = 100 × 0.0225 = 2.25 J.', 'Use ½kx² with x = 0.15 m.'),
          q('ph-m-16', 'In which unit is the frequency of alternating mains electricity measured?', ['Volts (V)', 'Amperes (A)', 'Hertz (Hz)', 'Watts (W)'], 2, 'Frequency (cycles per second) is measured in Hertz (Hz) — 50 Hz in Nigeria/UK, 60 Hz in the US.', 'Cycles per second.'),
          q('ph-m-17', 'Why does a metal spoon feel colder than a wooden spoon at the exact same room temperature?', ['Metal has lower temperature', 'Metal conducts heat away from your hand faster', 'Wood produces heat', 'Metal has no mass'], 1, 'Both are at room temperature, but metal’s high thermal conductivity draws heat away from your skin much faster.', 'Compare thermal conductivity.'),
          q('ph-m-18', 'An electric transformer steps up voltage from 220 V to 1100 V. If the primary coil has 200 turns, how many turns does the secondary coil have?', ['40', '500', '1000', '2000'], 2, 'V₂ / V₁ = N₂ / N₁ ⇒ 1100 / 220 = 5, so N₂ = 200 × 5 = 1000 turns.', 'Voltage ratio equals turns ratio.')
        ],
        hard: [
          q('ph-h-1', 'In Einstein’s photoelectric equation KE_max = hf − φ, what happens to the maximum kinetic energy of emitted electrons if light frequency is increased above threshold?', ['It stays constant', 'It increases linearly with frequency', 'It decreases', 'It depends only on light intensity'], 1, 'Higher photon energy hf above the work function φ gives emitted electrons higher maximum kinetic energy.', 'KE_max rises step-for-step with f.'),
          q('ph-h-2', 'A Carnot heat engine operates between a hot reservoir at 600 K and a cold reservoir at 300 K. What is its maximum theoretical efficiency?', ['30%', '50%', '67%', '100%'], 1, 'Carnot efficiency η = 1 − T_cold / T_hot = 1 − 300/600 = 0.50 (50%).', 'Use absolute temperatures in Kelvin.'),
          q('ph-h-3', 'What happens to the time experienced by a fast-moving clock according to special relativity compared to a stationary observer?', ['It runs faster', 'It runs slower (time dilation)', 'It stops immediately at 0.5c', 'It stays identical'], 1, 'Special relativity predicts time dilation: Δt = γΔt₀, so a moving clock ticks slower relative to a stationary observer.', 'The famous "twin paradox" effect.'),
          q('ph-h-4', 'A 2 μF and a 4 μF capacitor are connected in series. What is their total capacitance?', ['6 μF', '3 μF', '1.33 μF', '0.75 μF'], 2, 'For capacitors in series, 1/C_total = 1/2 + 1/4 = 3/4, so C_total = 4/3 ≈ 1.33 μF.', 'Series capacitors combine like parallel resistors.'),
          q('ph-h-5', 'What does Faraday’s Law of electromagnetic induction state about the induced EMF in a closed loop?', ['Proportional to magnetic flux', 'Proportional to the rate of change of magnetic flux linkage', 'Inversely proportional to coil area', 'Always constant in a steady field'], 1, 'Faraday’s Law states ε = −N(dΦ/dt): induced EMF equals the negative rate of change of magnetic flux linkage.', 'A steady magnetic flux induces zero EMF.'),
          q('ph-h-6', 'An ideal simple pendulum has length L. If its length is quadrupled (4L), how does its period T change?', ['It doubles (2T)', 'It quadruples (4T)', 'It halves (T/2)', 'It stays unchanged'], 0, 'T = 2π√(L/g). Replacing L with 4L multiplies T by √4 = 2.', 'Period is proportional to the square root of length.'),
          q('ph-h-7', 'In quantum mechanics, the de Broglie wavelength λ of a particle is given by:', ['h / p', 'p / h', 'h × p', 'h × f'], 0, 'De Broglie’s relation is λ = h / p, where h is Planck’s constant and p is momentum.', 'Planck’s constant divided by momentum.'),
          q('ph-h-8', 'According to Bernoulli’s principle for horizontal ideal fluid flow, where fluid speed increases, its static pressure:', ['Increases', 'Decreases', 'Remains constant', 'Becomes zero'], 1, 'Along a streamline, ½ρv² + P = constant, so faster flow corresponds to lower static pressure.', 'Faster air over an airplane wing produces lift.'),
          q('ph-h-9', 'Two point charges are moved so the distance between them doubles. By Coulomb’s Law, the electrostatic force between them becomes:', ['Half', 'One quarter', 'Double', 'Four times larger'], 1, 'Coulomb’s Law is an inverse-square law (F ∝ 1/r²), so doubling r reduces force to 1/4.', 'Square the change in distance in the denominator.'),
          q('ph-h-10', 'What is the SI unit of magnetic flux?', ['Tesla', 'Weber', 'Henry', 'Gauss'], 1, 'Magnetic flux Φ is measured in Webers (Wb), where 1 Wb = 1 T·m².', 'Named after Wilhelm Eduard Weber.'),
          q('ph-h-11', 'In an LC ideal resonant circuit, increasing either inductance L or capacitance C will cause the resonant frequency to:', ['Increase', 'Decrease', 'Stay the same', 'Drop to zero'], 1, 'Resonant frequency f = 1 / (2π√(LC)), so increasing L or C decreases the resonant frequency.', 'Check where L and C sit in the LC frequency formula.'),
          q('ph-h-12', 'Which quantity remains conserved in BOTH elastic and inelastic collisions in an isolated system?', ['Kinetic energy', 'Total momentum', 'Speed of each particle', 'Temperature'], 1, 'Total linear momentum is always conserved when net external force is zero, even when kinetic energy is lost to heat/deformation.', 'Kinetic energy is lost in inelastic collisions, but momentum is not.'),
          q('ph-h-13', 'What is the work function in the photoelectric effect?', ['Minimum energy needed to eject an electron from a metal surface', 'Total energy of the incident photon', 'Kinetic energy of the emitted electron', 'Energy of the magnetic field'], 0, 'The work function (φ) is the minimum energy required for an electron to escape the surface of a metal.', 'Think of it as the "escape fee" for an electron.'),
          q('ph-h-14', 'A wire of resistance R is stretched to twice its original length while its volume stays constant. What is its new resistance?', ['2R', '4R', 'R/2', '8R'], 1, 'Volume AL is constant, so doubling length halves cross-sectional area A. Since R = ρL/A, new resistance = (2L)/(A/2) × ρ = 4R.', 'Length doubles AND area halves!'),
          q('ph-h-15', 'What is the phenomenon where light bends around an obstacle whose size is comparable to its wavelength called?', ['Polarisation', 'Diffraction', 'Dispersion', 'Interference cancellation'], 1, 'Diffraction is the spreading and bending of waves around edges or through narrow apertures.', 'Enables single-slit and diffraction-grating patterns.'),
          q('ph-h-16', 'What is the root-mean-square speed of gas molecules proportional to?', ['√T (square root of absolute temperature)', 'T directly', 'T²', '1/√T'], 0, 'From kinetic theory, v_rms = √(3kT/m), so rms speed is proportional to √T in Kelvin.', 'Higher temperature means faster molecular motion.'),
          q('ph-h-17', 'In SHM, at which point in the oscillation is kinetic energy at its maximum?', ['At maximum displacement (amplitude)', 'At the equilibrium position', 'Halfway between equilibrium and amplitude', 'Kinetic energy is constant throughout'], 1, 'At the equilibrium position, potential energy is minimum and speed is maximum, so kinetic energy peaks there.', 'Where the pendulum bob moves fastest.'),
          q('ph-h-18', 'Which principle states that no two identical fermions (such as electrons) can occupy the same quantum state simultaneously?', ['Heisenberg Uncertainty Principle', 'Pauli Exclusion Principle', 'Huygens’ Principle', 'Archimedes’ Principle'], 1, 'The Pauli Exclusion Principle explains electron shell structure and the stability of matter.', 'Wolfgang Pauli’s rule for fermions.')
        ]
      }
    },
    chemistry: {
      key: 'chemistry',
      name: 'Chemistry',
      shortName: 'Chemistry',
      icon: '🧪',
      tagline: 'Elements, reactions, bonds, acids & molecular structure.',
      color: '#e7c98b',
      accentSoft: 'rgba(231, 201, 139, 0.14)',
      hubUrl: './chemquiz.html',
      quizUrls: { easy: './chemeasy.html', medium: './chemnorm.html', hard: './chemhard.html' },
      difficulties: {
        easy: [
          q('ch-e-1', 'What is the chemical symbol for sodium?', ['So', 'S', 'Na', 'Ni'], 2, 'Sodium’s symbol is Na, derived from its Latin name natrium.', 'Comes from the Latin word natrium.'),
          q('ch-e-2', 'A solution with pH 3 is best described as:', ['Acidic', 'Neutral', 'Alkaline', 'Saturated'], 0, 'The pH scale runs from 0 to 14; values below 7 are acidic, 7 is neutral, and above 7 is alkaline.', 'Anything below pH 7 is acidic.'),
          q('ch-e-3', 'Which gas is commonly produced when reactive metals react with dilute acids?', ['Oxygen', 'Hydrogen', 'Nitrogen', 'Chlorine'], 1, 'Metal + dilute acid → salt + hydrogen gas (which gives a squeaky pop with a burning splint).', 'The lightest element in the periodic table.'),
          q('ch-e-4', 'What is the chemical formula of water?', ['CO₂', 'H₂O', 'O₂', 'H₂O₂'], 1, 'Each water molecule consists of two hydrogen atoms bonded to one oxygen atom: H₂O.', 'Dihydrogen monoxide.'),
          q('ch-e-5', 'Which subatomic particle carries a negative electric charge?', ['Proton', 'Neutron', 'Electron', 'Nucleus'], 2, 'Electrons carry a negative charge (−1), protons are positive (+1), and neutrons are neutral (0).', 'Orbits the nucleus.'),
          q('ch-e-6', 'What is the chemical symbol for gold?', ['Ag', 'Au', 'Go', 'Gd'], 1, 'Gold has the symbol Au from its Latin name aurum. (Ag is silver, from argentum.)', 'From Latin aurum.'),
          q('ch-e-7', 'What gas makes up roughly 78% of Earth’s atmosphere?', ['Oxygen', 'Carbon dioxide', 'Nitrogen', 'Argon'], 2, 'Dry air is approximately 78% nitrogen (N₂), 21% oxygen (O₂), and 1% other gases.', 'Symbol N₂.'),
          q('ch-e-8', 'Dissolving sugar in water is an example of what kind of change?', ['Chemical change', 'Physical change', 'Nuclear change', 'Irreversible reaction'], 1, 'Dissolving sugar is a physical change because the sugar molecules remain chemically unchanged and can be recovered by evaporation.', 'No new chemical substance is formed.'),
          q('ch-e-9', 'What is the atomic number of carbon?', ['4', '6', '12', '14'], 1, 'Carbon has 6 protons in its nucleus, so its atomic number is 6.', 'Six protons.'),
          q('ch-e-10', 'Which gas do plants absorb from the air during photosynthesis?', ['Oxygen', 'Carbon dioxide', 'Hydrogen', 'Helium'], 1, 'Plants take in carbon dioxide (CO₂) and water using sunlight to produce glucose and oxygen.', 'CO₂.'),
          q('ch-e-11', 'What is the common name for sodium chloride (NaCl)?', ['Baking soda', 'Table salt', 'Quicklime', 'Vinegar'], 1, 'Sodium chloride (NaCl) is everyday table salt.', 'Found in seawater.'),
          q('ch-e-12', 'Which state of matter has a definite volume but takes the shape of its container?', ['Solid', 'Liquid', 'Gas', 'Plasma'], 1, 'Liquid particles stay close together (fixed volume) but flow freely to match the container’s shape.', 'Think of water in a glass.'),
          q('ch-e-13', 'What is the chemical symbol for iron?', ['Ir', 'Fe', 'In', 'I'], 1, 'Iron’s symbol is Fe, from the Latin word ferrum.', 'From Latin ferrum.'),
          q('ch-e-14', 'Which of these is a noble gas?', ['Chlorine', 'Neon', 'Hydrogen', 'Oxygen'], 1, 'Noble gases (Group 18) — including helium, neon, argon, krypton, xenon, and radon — are very unreactive.', 'Used in glowing signs.'),
          q('ch-e-15', 'What is the pH of pure water at 25°C?', ['0', '5', '7', '14'], 2, 'Pure water is neutral with a pH of 7 at 25°C.', 'Right in the middle of 0–14.'),
          q('ch-e-16', 'In the periodic table, horizontal rows are called:', ['Groups', 'Periods', 'Families', 'Shells'], 1, 'Horizontal rows are periods; vertical columns are groups.', 'Periods run left to right.'),
          q('ch-e-17', 'Which metal is liquid at room temperature (25°C)?', ['Aluminium', 'Mercury', 'Copper', 'Zinc'], 1, 'Mercury (Hg) is the only metal that is liquid at standard room temperature and pressure.', 'Used in old thermometers; symbol Hg.'),
          q('ch-e-18', 'What do we call a substance made of two or more different elements chemically bonded in fixed proportions?', ['Mixture', 'Compound', 'Solution', 'Alloy'], 1, 'A chemical compound (like H₂O or CO₂) contains elements chemically joined in a fixed ratio.', 'Can only be separated chemically.')
        ],
        medium: [
          q('ch-m-1', 'What is the total number of moles in 36 g of water (H₂O)? (Molar mass of H₂O = 18 g/mol)', ['1 mol', '2 mol', '3 mol', '4 mol'], 1, 'Moles = mass / molar mass = 36 / 18 = 2 mol.', 'Divide mass by molar mass.'),
          q('ch-m-2', 'What is the electron configuration of a neutral oxygen atom (atomic number 8)?', ['1s² 2s² 2p²', '1s² 2s² 2p⁴', '1s² 2s² 2p⁶', '1s² 2s⁴ 2p²'], 1, 'Oxygen has 8 electrons: 2 in 1s, 2 in 2s, and 4 in 2p (2 + 2 + 4 = 8).', 'The 2p subshell holds 4 of oxygen’s 6 valence electrons.'),
          q('ch-m-3', 'What type of chemical bond forms when one atom transfers electrons to another atom?', ['Covalent bond', 'Ionic bond', 'Metallic bond', 'Hydrogen bond'], 1, 'Ionic bonds form through the electrostatic attraction between oppositely charged ions created by electron transfer.', 'Common between metals and non-metals like NaCl.'),
          q('ch-m-4', 'What is the pH of a 0.001 M HCl solution (assuming complete dissociation)?', ['1', '3', '11', '13'], 1, 'HCl is a strong acid giving [H⁺] = 10⁻³ M, so pH = −log₁₀(10⁻³) = 3.', 'Count the decimal places in 0.001.'),
          q('ch-m-5', 'In the balanced reaction: __CH₄ + __O₂ → CO₂ + 2H₂O, what are the missing coefficients in order?', ['1 and 1', '1 and 2', '2 and 1', '2 and 3'], 1, 'Balancing carbons (1 CH₄), hydrogens (4 H → 2 H₂O), and oxygens (2 + 2 = 4 O → 2 O₂) gives CH₄ + 2O₂ → CO₂ + 2H₂O.', 'Count oxygen atoms on the right-hand side (4 total).'),
          q('ch-m-6', 'Which functional group characterises alkenes?', ['Hydroxyl (−OH)', 'Carbon–carbon double bond (C=C)', 'Carboxyl (−COOH)', 'Amino (−NH₂)'], 1, 'Alkenes are unsaturated hydrocarbons containing at least one carbon–carbon double bond (C=C).', 'Saturated alkanes only have single bonds.'),
          q('ch-m-7', 'What is the volume of 1 mole of an ideal gas at standard temperature and pressure (STP: 0°C, 1 atm)?', ['12.2 L', '22.4 L', '24.5 L', '44.8 L'], 1, 'At STP (273.15 K, 1 atm), one mole of any ideal gas occupies approximately 22.4 litres.', 'Standard molar gas volume.'),
          q('ch-m-8', 'What is the oxidation state of sulfur in sulfuric acid (H₂SO₄)?', ['+2', '+4', '+6', '−2'], 2, '2(+1) + S + 4(−2) = 0 ⇒ 2 + S − 8 = 0 ⇒ S = +6.', 'Hydrogen is +1 and oxygen is −2.'),
          q('ch-m-9', 'Which law states that equal volumes of gases at the same temperature and pressure contain equal numbers of molecules?', ['Avogadro’s Law', 'Dalton’s Law', 'Henry’s Law', 'Hess’s Law'], 0, 'Avogadro’s Law links gas volume directly to the number of moles (V ∝ n at constant T and P).', 'Avogadro’s number (6.022 × 10²³).'),
          q('ch-m-10', 'What is the shape (molecular geometry) of a methane (CH₄) molecule?', ['Linear', 'Trigonal planar', 'Tetrahedral', 'Bent'], 2, 'Carbon in CH₄ has 4 bonding pairs and 0 lone pairs, giving a 109.5° tetrahedral shape.', 'Four equivalent C–H bonds.'),
          q('ch-m-11', 'Which of the following is an isomer of butane (C₄H₁₀)?', ['Propane', '2-methylpropane', 'Butene', 'Cyclobutane'], 1, '2-methylpropane (isobutane) has the same molecular formula C₄H₁₀ with a branched carbon skeleton.', 'Same formula C₄H₁₀, different structure.'),
          q('ch-m-12', 'In an exothermic chemical reaction, what happens to the enthalpy change (ΔH)?', ['ΔH is positive', 'ΔH is negative', 'ΔH equals zero', 'ΔH depends on the catalyst'], 1, 'Exothermic reactions release heat energy to the surroundings, so ΔH < 0.', 'Think of combustion warming a room.'),
          q('ch-m-13', 'What is the chemical name of quicklime (CaO)?', ['Calcium hydroxide', 'Calcium carbonate', 'Calcium oxide', 'Calcium sulfate'], 2, 'CaO is calcium oxide; adding water produces slaked lime, Ca(OH)₂.', 'Binary compound of calcium and oxygen.'),
          q('ch-m-14', 'Which technique separates an insoluble solid (like sand) from a liquid (like water)?', ['Distillation', 'Filtration', 'Chromatography', 'Evaporation'], 1, 'Filtration passes the liquid through a porous barrier that traps the insoluble solid particles.', 'Uses filter paper and a funnel.'),
          q('ch-m-15', 'What is the molar mass of calcium carbonate (CaCO₃)? (Ca=40, C=12, O=16)', ['68 g/mol', '84 g/mol', '100 g/mol', '116 g/mol'], 2, '40 + 12 + (3 × 16) = 40 + 12 + 48 = 100 g/mol.', 'Add 40 + 12 + 48.'),
          q('ch-m-16', 'A catalyst increases the rate of a chemical reaction by:', ['Increasing the activation energy', 'Lowering the activation energy', 'Increasing the equilibrium yield', 'Raising the reaction temperature permanently'], 1, 'A catalyst provides an alternative reaction pathway with lower activation energy without being consumed.', 'It speeds up both forward and reverse reactions equally.'),
          q('ch-m-17', 'Which type of reaction occurs when an acid reacts with a base?', ['Combustion', 'Neutralisation', 'Polymerisation', 'Sublimation'], 1, 'Acid + base → salt + water is a neutralisation reaction (e.g. HCl + NaOH → NaCl + H₂O).', 'Produces salt and water.'),
          q('ch-m-18', 'How many neutrons are in an atom of Chlorine-35 (³⁵₁₇Cl)?', ['17', '18', '35', '52'], 1, 'Neutrons = mass number − atomic number = 35 − 17 = 18.', 'Subtract 17 from 35.')
        ],
        hard: [
          q('ch-h-1', 'What is the hybridisation and molecular geometry of carbon in ethyne (C₂H₂)?', ['sp², trigonal planar', 'sp, linear', 'sp³, tetrahedral', 'sp³d, trigonal bipyramidal'], 1, 'Each carbon in H–C≡C–H has 2 electron domains (triple bond + single bond), giving sp hybridisation and a 180° linear shape.', 'A triple bond uses one σ and two π bonds.'),
          q('ch-h-2', 'For a reaction with ΔH < 0 and ΔS < 0, under what condition is the reaction spontaneous (ΔG < 0)?', ['At all temperatures', 'At high temperatures only', 'At low temperatures only', 'Never spontaneous'], 2, 'Since ΔG = ΔH − TΔS, when ΔH < 0 and ΔS < 0, ΔG is negative only when |ΔH| > T|ΔS| (low temperature).', 'Consider the sign of −TΔS as T becomes large vs small.'),
          q('ch-h-3', 'What is the pH of a buffer solution containing equal molar concentrations of acetic acid and sodium acetate? (pKa = 4.76)', ['2.38', '4.76', '7.00', '9.24'], 1, 'By the Henderson–Hasselbalch equation, pH = pKa + log([A⁻]/[HA]). When [A⁻] = [HA], log(1) = 0, so pH = pKa = 4.76.', 'When acid and conjugate base are equal, pH equals pKa.'),
          q('ch-h-4', 'According to Le Chatelier’s principle, for N₂(g) + 3H₂(g) ⇌ 2NH₃(g) (exothermic), which change increases the equilibrium yield of NH₃?', ['Increasing temperature', 'Decreasing pressure', 'Increasing pressure', 'Removing N₂'], 2, 'The forward reaction reduces gas moles from 4 to 2, so increasing pressure shifts equilibrium toward NH₃.', 'Compare total gas moles on left (4) vs right (2).'),
          q('ch-h-5', 'What is the geometry and bond angle of an ammonia (NH₃) molecule?', ['Trigonal planar, 120°', 'Trigonal pyramidal, ~107°', 'Tetrahedral, 109.5°', 'Bent, 104.5°'], 1, 'Nitrogen has 3 bonding pairs and 1 lone pair; lone-pair repulsion compresses the H–N–H bond angle from 109.5° to ~107°.', 'One lone pair sits atop nitrogen.'),
          q('ch-h-6', 'In a galvanic cell made of Zn/Zn²⁺ (E° = −0.76 V) and Cu/Cu²⁺ (E° = +0.34 V), what is the standard cell potential E°_cell?', ['−1.10 V', '−0.42 V', '+1.10 V', '+0.42 V'], 2, 'E°_cell = E°_cathode − E°_anode = +0.34 − (−0.76) = +1.10 V.', 'Copper is the cathode; zinc is the anode.'),
          q('ch-h-7', 'Which mechanism is favoured for a tertiary alkyl halide reacting with a strong base (such as OH⁻)?', ['SN2', 'SN1', 'E2', 'Electrophilic aromatic substitution'], 2, 'Tertiary alkyl halides are too sterically hindered for backside SN2 attack; with a strong base, E2 elimination dominates.', 'Steric hindrance blocks SN2, and a strong base promotes elimination.'),
          q('ch-h-8', 'What is the oxidation state of manganese in potassium permanganate (KMnO₄)?', ['+2', '+4', '+7', '+6'], 2, 'K(+1) + Mn + 4×O(−2) = 0 ⇒ 1 + Mn − 8 = 0 ⇒ Mn = +7.', 'Potassium is +1 and each oxygen is −2.'),
          q('ch-h-9', 'Which colligative property explains why adding salt lowers the freezing point of water?', ['Vapour pressure lowering & freezing point depression', 'High lattice energy only', 'Catalytic reaction with ice', 'Increase in pH'], 0, 'Dissolving a non-volatile solute lowers solvent chemical potential and vapour pressure, depressing the freezing point (ΔT_f = i·K_f·m).', 'Depends on the number of dissolved solute particles.'),
          q('ch-h-10', 'What is the conjugate base of H₂PO₄⁻ in aqueous solution?', ['H₃PO₄', 'HPO₄²⁻', 'PO₄³⁻', 'H₃O⁺'], 1, 'A conjugate base forms when an acid donates one proton (H⁺): H₂PO₄⁻ − H⁺ = HPO₄²⁻.', 'Remove one H⁺ and decrease charge by 1.'),
          q('ch-h-11', 'How many σ (sigma) and π (pi) bonds are in a molecule of ethene (C₂H₄)?', ['4 σ and 2 π', '5 σ and 1 π', '3 σ and 2 π', '6 σ and 0 π'], 1, 'Each C–H bond is 1 σ (4 total) plus 1 σ and 1 π in the C=C double bond = 5 σ and 1 π.', 'A double bond consists of 1 σ and 1 π bond.'),
          q('ch-h-12', 'What is the IUPAC name of CH₃–CH(CH₃)–CH₂–CH₃?', ['Pentane', '2-methylbutane', '3-methylbutane', '2-ethylpropane'], 1, 'The longest continuous chain has 4 carbons (butane) with a methyl branch on carbon 2 → 2-methylbutane.', 'Number from the end closest to the methyl branch.'),
          q('ch-h-13', 'What is the rate law for an elementary bimolecular step: 2A + B → C?', ['rate = k[A][B]', 'rate = k[A]²[B]', 'rate = k[A][B]²', 'rate = k[A]²'], 1, 'For an elementary reaction, molecularity equals stoichiometry, so rate = k[A]²[B].', 'Use stoichiometric coefficients as exponents for an elementary step.'),
          q('ch-h-14', 'Which intermolecular force is strongest between water molecules?', ['London dispersion forces', 'Dipole–dipole forces', 'Hydrogen bonding', 'Ionic bonding'], 2, 'Water molecules form strong intermolecular hydrogen bonds between H and lone pairs on O.', 'Occurs when H is bonded to N, O, or F.'),
          q('ch-h-15', 'According to Hess’s Law, the enthalpy change of an overall reaction is:', ['Dependent only on the fastest step', 'Independent of the pathway and depends only on initial and final states', 'Always zero in a calorimeter', 'Always equal to activation energy'], 1, 'Enthalpy is a state function, so ΔH depends solely on the initial reactants and final products.', 'State function property.'),
          q('ch-h-16', 'What is the empirical formula of a compound containing 40% C, 6.7% H, and 53.3% O by mass?', ['CH₂O', 'C₂H₄O₂', 'CH₄O', 'C₂H₂O'], 0, 'Moles per 100 g: C = 40/12 ≈ 3.33, H = 6.7/1 = 6.7, O = 53.3/16 ≈ 3.33 → simplest whole ratio 1 : 2 : 1 = CH₂O.', 'Divide each mass percentage by its atomic mass.'),
          q('ch-h-17', 'Which principle limits the accuracy with which position and momentum of an electron can be known simultaneously?', ['Hund’s Rule', 'Heisenberg Uncertainty Principle', 'Pauli Exclusion Principle', 'Aufbau Principle'], 1, 'Heisenberg’s Uncertainty Principle states Δx·Δp ≥ ħ/2.', 'Famous quantum principle by Werner Heisenberg.'),
          q('ch-h-18', 'What type of isomerism exists between CH₃CH₂OH (ethanol) and CH₃OCH₃ (dimethyl ether)?', ['Chain isomerism', 'Functional group isomerism', 'Geometric isomerism', 'Optical isomerism'], 1, 'Both have formula C₂H₆O, but one is an alcohol (−OH) and the other is an ether (C–O–C).', 'Same molecular formula, different functional groups.')
        ]
      }
    },
    general: {
      key: 'general',
      name: 'General Knowledge',
      shortName: 'General',
      icon: '🌍',
      tagline: 'World geography, Nigerian & African heritage, history & culture.',
      color: '#c4b5fd',
      accentSoft: 'rgba(196, 181, 253, 0.14)',
      hubUrl: './general.html',
      quizUrls: { easy: './general.html?diff=easy', medium: './general.html?diff=medium', hard: './general.html?diff=hard' },
      difficulties: {
        easy: [
          q('gk-e-1', 'Which Nigerian city is known as the "Centre of Excellence"?', ['Abuja', 'Lagos', 'Ibadan', 'Enugu'], 1, 'Lagos, Nigeria’s largest city and economic hub, is famously nicknamed the Centre of Excellence.', 'It is Nigeria’s coastal commercial capital.'),
          q('gk-e-2', 'Which planet in our solar system is famous for its bright, wide ring system?', ['Mars', 'Venus', 'Saturn', 'Mercury'], 2, 'Saturn has the most extensive and visible ring system made of ice and rock particles.', 'The sixth planet from the Sun.'),
          q('gk-e-3', 'What is the capital city of Nigeria?', ['Lagos', 'Kano', 'Abuja', 'Port Harcourt'], 2, 'Abuja replaced Lagos as the capital of Nigeria on 12 December 1991.', 'Located in Nigeria’s Federal Capital Territory.'),
          q('gk-e-4', 'What is the largest ocean on Earth?', ['Atlantic Ocean', 'Indian Ocean', 'Arctic Ocean', 'Pacific Ocean'], 3, 'The Pacific Ocean covers more than 30% of Earth’s surface — larger than all land combined.', 'Borders Asia and the Americas.'),
          q('gk-e-5', 'How many sides does a hexagon have?', ['Five', 'Six', 'Seven', 'Eight'], 1, 'A hexagon is a six-sided polygon (from Greek hex, meaning six).', 'Like a single honeycomb cell.'),
          q('gk-e-6', 'Which African country is famous for the ancient pyramids of Giza?', ['Nigeria', 'Egypt', 'Kenya', 'Ghana'], 1, 'The Great Pyramids of Giza stand near Cairo, Egypt, along the Nile.', 'Home to the Nile River and Cairo.'),
          q('gk-e-7', 'Which organ pumps blood throughout the human body?', ['Lungs', 'Liver', 'Heart', 'Kidneys'], 2, 'The heart is a muscular organ that circulates blood through arteries and veins.', 'Beats roughly 100,000 times a day.'),
          q('gk-e-8', 'What is the capital of Oyo State in Nigeria?', ['Ogbomoso', 'Ibadan', 'Oyo', 'Iseyin'], 1, 'Ibadan is the capital of Oyo State and one of the largest cities in West Africa by land area.', 'Famous for Mapo Hall and Cocoa House.'),
          q('gk-e-9', 'What is the closest star to Earth?', ['Sirius', 'Polaris', 'The Sun', 'Alpha Centauri'], 2, 'The Sun is our nearest star, about 150 million kilometres away.', 'Provides daylight every morning.'),
          q('gk-e-10', 'What is the currency of Nigeria?', ['Cedi', 'Naira', 'Dalasi', 'Shilling'], 1, 'Nigeria uses the naira (₦), managed by the Central Bank of Nigeria.', 'Symbol ₦.'),
          q('gk-e-11', 'How many continents are there on Earth?', ['5', '6', '7', '8'], 2, 'The seven continents are Africa, Antarctica, Asia, Europe, North America, South America, and Australia/Oceania.', 'Includes Antarctica.'),
          q('gk-e-12', 'Which sport is played with a racket across a net at Wimbledon?', ['Cricket', 'Tennis', 'Badminton', 'Volleyball'], 1, 'Wimbledon is the oldest and most prestigious grass-court tennis tournament in the world.', 'Held in London, England.'),
          q('gk-e-13', 'Which continent has the Equator, the Sahara, and the Serengeti?', ['Asia', 'South America', 'Africa', 'Europe'], 2, 'The Sahara, Equator, and Serengeti are all located in Africa.', 'Second-largest continent by population and area.'),
          q('gk-e-14', 'How many days are in a leap year?', ['364', '365', '366', '367'], 2, 'A leap year includes 29 February, giving it 366 days.', 'Adds an extra day in February.'),
          q('gk-e-15', 'Who wrote the novel Things Fall Apart (1958)?', ['Wole Soyinka', 'Chinua Achebe', 'Ngũgĩ wa Thiong’o', 'Chimamanda Ngozi Adichie'], 1, 'Chinua Achebe wrote Things Fall Apart, one of the most widely read works of African literature.', 'Legendary Nigerian author from Ogidi.')
        ],
        medium: [
          q('gk-m-1', 'Which Nigerian writer became the first African to win the Nobel Prize in Literature in 1986?', ['Chinua Achebe', 'Wole Soyinka', 'Ben Okri', 'Cyprian Ekwensi'], 1, 'Wole Soyinka, born in Abeokuta, Nigeria, won the Nobel Prize in Literature in 1986.', 'Also wrote Death and the King’s Horseman.'),
          q('gk-m-2', 'What is the longest river in Africa?', ['River Niger', 'Congo River', 'River Nile', 'Zambezi River'], 2, 'The Nile stretches about 6,650 km through northeastern Africa to the Mediterranean Sea.', 'Flows through Egypt and Sudan.'),
          q('gk-m-3', 'In which modern-day country did the ancient Benin Empire thrive?', ['Ghana', 'Nigeria', 'Togo', 'Senegal'], 1, 'The historic Kingdom of Benin was centred in Benin City in present-day Edo State, Nigeria.', 'Famous for its historic bronze and brass plaques.'),
          q('gk-m-4', 'Which city hosted the 1996 Summer Olympics, where Nigeria’s U-23 football team won gold?', ['Barcelona', 'Atlanta', 'Sydney', 'Athens'], 1, 'Nigeria’s "Dream Team" won Olympic football gold at the Atlanta 1996 Games.', 'Major city in the US state of Georgia.'),
          q('gk-m-5', 'What is the capital city of Rwanda?', ['Kigali', 'Nairobi', 'Kampala', 'Bujumbura'], 0, 'Kigali is the capital of Rwanda, known as the "Land of a Thousand Hills."', 'Also the capital of Rwanda.'),
          q('gk-m-6', 'Which desert is the largest hot desert in the world?', ['Gobi', 'Kalahari', 'Sahara', 'Namib'], 2, 'The Sahara in North Africa is the world’s largest hot desert, spanning ~9.2 million km².', 'Covers much of North Africa.'),
          q('gk-m-7', 'Which instrument is used to measure atmospheric pressure?', ['Hygrometer', 'Barometer', 'Anemometer', 'Seismograph'], 1, 'A barometer measures atmospheric pressure, helping forecast weather changes.', 'Not a thermometer or anemometer.'),
          q('gk-m-8', 'Which ancient wonder of the world still stands today?', ['Hanging Gardens of Babylon', 'Colossus of Rhodes', 'Great Pyramid of Giza', 'Lighthouse of Alexandria'], 2, 'The Great Pyramid of Giza is the only surviving monument of the Seven Wonders of the Ancient World.', 'Built for Pharaoh Khufu.'),
          q('gk-m-9', 'What is the smallest country in the world by land area?', ['Monaco', 'Vatican City', 'San Marino', 'Liechtenstein'], 1, 'Vatican City in Rome covers roughly 0.49 square kilometres.', 'Seat of the Roman Catholic Church.'),
          q('gk-m-10', 'Which element has the chemical symbol "Fe" and is the most abundant metal in Earth’s core?', ['Fluorine', 'Iron', 'Francium', 'Fermium'], 1, 'Iron (from Latin ferrum, Fe) makes up most of Earth’s outer and inner core.', 'Latin name ferrum.'),
          q('gk-m-11', 'Which strait separates Europe from Africa at the western entrance to the Mediterranean Sea?', ['Strait of Hormuz', 'Strait of Gibraltar', 'Bosphorus Strait', 'Bering Strait'], 1, 'The Strait of Gibraltar separates Spain (Europe) from Morocco (Africa).', 'Bounded by the Rock of Gibraltar.'),
          q('gk-m-12', 'Which Nigerian film industry, based in Lagos, is among the largest in the world by films produced?', ['Kannywood', 'Nollywood', 'Ghallywood', 'Riverwood'], 1, 'Nollywood is Nigeria’s globally celebrated film industry, famous across Africa and the diaspora.', 'Name combines Nigeria and Hollywood.'),
          q('gk-m-13', 'Which mountain is the highest peak in Africa?', ['Mount Kenya', 'Mount Kilimanjaro', 'Mount Cameroon', 'Atlas Peak'], 1, 'Mount Kilimanjaro in Tanzania rises 5,895 metres above sea level.', 'Located in Tanzania.'),
          q('gk-m-14', 'Who developed the World Wide Web (WWW) in 1989 at CERN?', ['Bill Gates', 'Tim Berners-Lee', 'Steve Jobs', 'Vint Cerf'], 1, 'British computer scientist Tim Berners-Lee invented the World Wide Web in 1989.', 'Created HTML and HTTP at CERN.'),
          q('gk-m-15', 'What is the largest island in the world (excluding continental landmasses)?', ['Madagascar', 'Borneo', 'Greenland', 'New Guinea'], 2, 'Greenland covers about 2.16 million km² and is the world’s largest island.', 'Arctic territory north of Canada.')
        ],
        hard: [
          q('gk-h-1', 'Which ancient West African scholar and emperor of the Mali Empire went on a famous 1324 pilgrimage to Mecca?', ['Sundiata Keita', 'Mansa Musa', 'Askia Muhammad', 'Sunni Ali Ber'], 1, 'Mansa Musa ruled the Mali Empire (c. 1312–1337) and became legendary for the immense wealth displayed during his 1324 hajj.', 'Often cited as one of history’s wealthiest rulers.'),
          q('gk-h-2', 'What was the name of the famous 14th-century Moroccan traveller who visited the Mali Empire in 1352?', ['Ibn Battuta', 'Al-Idrisi', 'Leo Africanus', 'Ibn Khaldun'], 0, 'Ibn Battuta visited Timbuktu and the court of Mansa Musa’s successor in 1352, documenting West Africa in his Rihla.', 'Authored the famous travelogue Rihla.'),
          q('gk-h-3', 'In geology, what is the boundary between Earth’s crust and mantle called?', ['Gutenberg discontinuity', 'Mohorovičić discontinuity (Moho)', 'Lehmann discontinuity', 'Conrad gap'], 1, 'The Mohorovičić discontinuity (or Moho) marks the sharp seismic boundary separating the crust from the mantle.', 'Often shortened to "Moho."'),
          q('gk-h-4', 'Which treaty signed in 1884–1885 regulated European colonisation and trade in Africa?', ['Treaty of Versailles', 'Berlin Conference (Congo Act)', 'Treaty of Tordesillas', 'Treaty of Westphalia'], 1, 'The Berlin Conference (1884–1885) established rules among European powers for the Scramble for Africa.', 'Chaired by German Chancellor Otto von Bismarck.'),
          q('gk-h-5', 'What is the name of the deepest known point in Earth’s oceans?', ['Tonga Trench', 'Challenger Deep in the Mariana Trench', 'Puerto Rico Trench', 'Java Trench'], 1, 'Challenger Deep in the Mariana Trench (western Pacific) reaches roughly 10,935 metres below sea level.', 'Part of the Mariana Trench.'),
          q('gk-h-6', 'Which Nigerian chemist and university vice-chancellor was the first Nigerian president of the Nigerian Academy of Science and pioneered spectrochemical analysis of Nigerian minerals?', ['Professor Abdulqadir Abubakar', 'Professor Akintunde Koleoso', 'Professor Tekena Tamuno', 'Professor Grace Alele-Williams'], 0, 'Professor Abdulqadir Abubakar was a renowned Nigerian chemist, Vice-Chancellor of Ahmadu Bello University, and President of the Nigerian Academy of Science.', 'Renowned chemist and ABU Zaria VC.'),
          q('gk-h-7', 'What is the capital of Mongolia?', ['Astana', 'Ulaanbaatar', 'Bishkek', 'Tashkent'], 1, 'Ulaanbaatar is the capital and largest city of Mongolia.', 'Pronounced oo-lahn-BAH-tahr.'),
          q('gk-h-8', 'Which international organisation was established by the Lagos Plan of Action (1980) under the OAU?', ['ECOWAS', 'African Union industrialisation self-reliance framework', 'OPEC', 'NATO'], 1, 'The 1980 Lagos Plan of Action prioritised Africa-led self-reliant development and regional integration.', 'Adopted in Lagos under the Organisation of African Unity.'),
          q('gk-h-9', 'Which particle accelerator near Geneva, Switzerland discovered the Higgs boson in 2012?', ['Fermilab Tevatron', 'Large Hadron Collider (LHC)', 'SLAC Linear Accelerator', 'ITER'], 1, 'CERN’s Large Hadron Collider (LHC) confirmed the discovery of the Higgs boson in July 2012.', '27-kilometre circular tunnel beneath the Franco-Swiss border.'),
          q('gk-h-10', 'In music history, which Nigerian pioneer created the Afrobeat genre by blending Yoruba music, jazz, and funk?', ['King Sunny Ade', 'Fela Kuti', 'Victor Olaiya', 'Bala Miller'], 1, 'Fela Anikulapo Kuti pioneered Afrobeat in Lagos alongside drummer Tony Allen in the late 1960s and 1970s.', 'Founded the Afrika Shrine.'),
          q('gk-h-11', 'What is the only sea on Earth with no land boundaries, defined entirely by ocean currents?', ['Sargasso Sea', 'Coral Sea', 'Arabian Sea', 'Baltic Sea'], 0, 'The Sargasso Sea in the North Atlantic gyre is bounded by four ocean currents rather than coastlines.', 'Famous for floating Sargassum seaweed.'),
          q('gk-h-12', 'Which empire built the Great Zimbabwe stone complex between the 11th and 15th centuries?', ['Kingdom of Kush', 'Shona ancestors of the Kingdom of Zimbabwe', 'Songhai Empire', 'Ashanti Empire'], 1, 'Great Zimbabwe was built by the ancestors of the Shona people and served as a thriving gold-trading capital.', 'Gave modern Zimbabwe its name.'),
          q('gk-h-13', 'What is the study of earthquakes and seismic waves called?', ['Meteorology', 'Seismology', 'Volcanology', 'Petrology'], 1, 'Seismology is the scientific study of earthquakes and the propagation of elastic waves through Earth.', 'Measured using seismographs.'),
          q('gk-h-14', 'Which country has the most time zones in the world when overseas territories are included?', ['Russia', 'United States', 'France', 'China'], 2, 'France spans 12 time zones across its overseas regions (more than Russia’s 11).', 'Includes French Polynesia, Réunion, and Caribbean territories.'),
          q('gk-h-15', 'Who was the first woman to win a Nobel Prize (in Physics in 1903)?', ['Rosalind Franklin', 'Marie Curie', 'Ada Lovelace', 'Dorothy Hodgkin'], 1, 'Marie Curie won the Nobel Prize in Physics in 1903 and later the Nobel Prize in Chemistry in 1911.', 'Also discovered radium and polonium.')
        ]
      }
    },
    biology: {
      key: 'biology',
      name: 'Biology',
      shortName: 'Biology',
      icon: '🧬',
      tagline: 'Cells, genetics, human physiology, plants & ecosystems.',
      color: '#6ee7b7',
      accentSoft: 'rgba(110, 231, 183, 0.14)',
      hubUrl: './biology.html',
      quizUrls: { easy: './biology.html?diff=easy', medium: './biology.html?diff=medium', hard: './biology.html?diff=hard' },
      difficulties: {
        easy: [
          q('bi-e-1', 'Which organelle is known as the "powerhouse of the cell"?', ['Nucleus', 'Mitochondrion', 'Ribosome', 'Vacuole'], 1, 'Mitochondria generate most of the cell’s supply of ATP through cellular respiration.', 'Produces ATP energy.'),
          q('bi-e-2', 'Which green pigment allows plants to absorb sunlight for photosynthesis?', ['Haemoglobin', 'Chlorophyll', 'Melanin', 'Keratin'], 1, 'Chlorophyll in chloroplasts absorbs red and blue light to power photosynthesis.', 'Gives leaves their green colour.'),
          q('bi-e-3', 'What gas do humans inhale to keep their cells alive?', ['Carbon dioxide', 'Oxygen', 'Nitrogen', 'Helium'], 1, 'Human cells use oxygen for aerobic respiration to release energy from glucose.', 'Makes up about 21% of air.'),
          q('bi-e-4', 'How many bones are in the typical adult human skeleton?', ['106', '186', '206', '306'], 2, 'Babies are born with ~270 bones that fuse over time into 206 bones in adulthood.', 'Just over two hundred.'),
          q('bi-e-5', 'Which blood cells help fight infections in the human body?', ['Red blood cells', 'White blood cells', 'Platelets', 'Plasma cells only'], 1, 'White blood cells (leukocytes) identify and destroy pathogens like bacteria and viruses.', 'Key part of the immune system.'),
          q('bi-e-6', 'What is the basic structural and functional unit of all living organisms?', ['Tissue', 'Cell', 'Organ', 'Atom'], 1, 'Every living organism is made up of one or more cells.', 'Discovered by Robert Hooke.'),
          q('bi-e-7', 'Which part of a plant absorbs water and minerals from the soil?', ['Leaves', 'Flowers', 'Roots', 'Petals'], 2, 'Roots anchor the plant and absorb water and dissolved minerals through root hairs.', 'Grow downward into the ground.'),
          q('bi-e-8', 'Which organ in the human body produces insulin?', ['Liver', 'Pancreas', 'Stomach', 'Kidney'], 1, 'Beta cells in the islets of Langerhans of the pancreas produce insulin to regulate blood sugar.', 'Located behind the stomach.'),
          q('bi-e-9', 'What process do plants use to release water vapour through tiny pores in their leaves?', ['Transpiration', 'Germination', 'Pollination', 'Digestion'], 0, 'Transpiration is the evaporation of water from plant leaves mainly through stomata.', 'Driven by evaporation at the leaf surface.'),
          q('bi-e-10', 'Which animals are mammals?', ['Sharks and tuna', 'Dolphins and whales', 'Crocodiles and turtles', 'Frogs and toads'], 1, 'Dolphins and whales are warm-blooded, breathe air with lungs, and nurse their young with milk.', 'Live in the ocean but breathe air.'),
          q('bi-e-11', 'What carries genetic information in almost all living organisms?', ['DNA', 'Water', 'Glucose', 'Haemoglobin'], 0, 'DNA (deoxyribonucleic acid) stores the hereditary instructions for growth, function, and reproduction.', 'Double helix.'),
          q('bi-e-12', 'In a food chain, organisms that make their own food are called:', ['Consumers', 'Decomposers', 'Producers', 'Predators'], 2, 'Producers (autotrophs, such as green plants and algae) convert sunlight into chemical energy.', 'Sit at the first trophic level.')
        ],
        medium: [
          q('bi-m-1', 'In genetics, if a heterozygous brown-eyed parent (Bb) and a heterozygous brown-eyed parent (Bb) have a child, what is the chance the child shows the recessive trait (bb)?', ['0%', '25%', '50%', '75%'], 1, 'A Punnett square for Bb × Bb yields BB, Bb, Bb, bb — so 1 out of 4 (25%) is bb.', '1 in 4 combinations is bb.'),
          q('bi-m-2', 'Which blood vessel carries oxygenated blood from the lungs back to the heart?', ['Pulmonary artery', 'Pulmonary vein', 'Vena cava', 'Aorta'], 1, 'The pulmonary vein is the exception among veins: it carries oxygen-rich blood from the lungs into the left atrium.', 'Pulmonary vessels connect heart and lungs.'),
          q('bi-m-3', 'During photosynthesis, the light-independent reactions (Calvin cycle) take place in which part of the chloroplast?', ['Thylakoid membrane', 'Stroma', 'Outer membrane', 'Cristae'], 1, 'Light-dependent reactions occur in thylakoids, while the Calvin cycle fixes CO₂ in the stroma.', 'Fluid-filled space around the thylakoids.'),
          q('bi-m-4', 'Which enzyme in human saliva begins the digestion of starch?', ['Pepsin', 'Salivary amylase', 'Lipase', 'Trypsin'], 1, 'Salivary amylase (ptyalin) in the mouth breaks down starch into simpler maltose sugars.', 'Starts chemical digestion in the mouth.'),
          q('bi-m-5', 'What is the role of the xylem tissue in vascular plants?', ['Transport sugars from leaves', 'Transport water and minerals from roots upward', 'Produce flowers', 'Store chlorophyll only'], 1, 'Xylem carries water and dissolved minerals upward from roots to leaves; phloem carries sugars.', 'Xylem = water; Phloem = food.'),
          q('bi-m-6', 'Which type of cell division produces four genetically unique haploid gametes?', ['Mitosis', 'Meiosis', 'Binary fission', 'Budding'], 1, 'Meiosis involves two divisions and crossing over, halving chromosome number to create haploid sex cells.', 'Used in sexual reproduction.'),
          q('bi-m-7', 'Which part of the human brain is primarily responsible for balance and coordinating smooth movement?', ['Cerebrum', 'Cerebellum', 'Medulla oblongata', 'Hypothalamus'], 1, 'The cerebellum sits at the back of the brain and fine-tunes motor control, posture, and balance.', 'Latin for "little brain."'),
          q('bi-m-8', 'What is the functional difference between arteries and veins?', ['Arteries always carry oxygenated blood away from the heart; veins return blood to the heart', 'Veins carry blood away from the heart', 'Arteries have valves and thin walls', 'Veins have thicker muscular walls than arteries'], 0, 'Arteries carry blood away from the heart under higher pressure (thick elastic walls); veins return blood to the heart and have valves.', 'Think: Artery = Away.'),
          q('bi-m-9', 'Which nitrogenous base is found in RNA instead of thymine?', ['Adenine', 'Uracil', 'Guanine', 'Cytosine'], 1, 'In RNA, uracil (U) replaces thymine (T) and pairs with adenine (A).', 'Letter U.'),
          q('bi-m-10', 'What do decomposers like fungi and bacteria do in an ecosystem?', ['Produce sunlight', 'Break down dead organic matter and recycle nutrients', 'Hunt herbivores', 'Stop the water cycle'], 1, 'Decomposers break down dead organisms, returning vital minerals to the soil for producers.', 'Nature’s recycling crew.'),
          q('bi-m-11', 'Which molecule in the human body carries oxygen inside red blood cells?', ['Insulin', 'Haemoglobin', 'Collagen', 'Amylase'], 1, 'Haemoglobin is an iron-containing protein in red blood cells that binds and transports oxygen.', 'Contains iron, giving blood its red colour.'),
          q('bi-m-12', 'What is osmosis?', ['Movement of solute across a membrane', 'Net movement of water molecules across a selectively permeable membrane from high to low water potential', 'Active pumping of salts using ATP', 'Breakdown of glucose'], 1, 'Osmosis is the passive diffusion of water across a semipermeable membrane down its own concentration gradient.', 'Specifically about water moving.')
        ],
        hard: [
          q('bi-h-1', 'During aerobic cellular respiration, approximately how many net ATP molecules are produced per molecule of glucose in eukaryotic cells?', ['2 ATP', '8 ATP', '30–32 ATP', '100 ATP'], 2, 'Glycolysis, the link reaction, the Krebs cycle, and oxidative phosphorylation yield roughly 30–32 ATP per glucose.', 'Far more efficient than anaerobic glycolysis (2 ATP).'),
          q('bi-h-2', 'In Hardy–Weinberg equilibrium, if a recessive phenotype affects 16% of a population (q² = 0.16), what percentage of the population are heterozygous carriers (2pq)?', ['24%', '48%', '64%', '84%'], 1, 'q = √0.16 = 0.4, so p = 0.6. Heterozygotes 2pq = 2(0.6)(0.4) = 0.48 (48%).', 'Find q first, then p = 1 − q, then compute 2pq.'),
          q('bi-h-3', 'Which enzyme unwinds the DNA double helix during DNA replication?', ['DNA ligase', 'Helicase', 'DNA polymerase I', 'Primase'], 1, 'Helicase breaks hydrogen bonds between complementary base pairs to unwind the double helix at the replication fork.', 'Its name literally describes what it does.'),
          q('bi-h-4', 'What causes the "oxygen dissociation curve" of haemoglobin to shift to the right (the Bohr effect)?', ['Lower CO₂ and lower temperature', 'Higher CO₂, lower pH, and higher temperature in active tissues', 'Higher blood pH', 'Less metabolic activity'], 1, 'Active tissues produce CO₂ and heat, lowering pH and reducing haemoglobin’s oxygen affinity so it releases O₂ where needed.', 'Active muscles need more oxygen unloaded.'),
          q('bi-h-5', 'Which cells in the human immune system produce antibodies?', ['Cytotoxic T cells', 'B lymphocytes (plasma cells)', 'Red blood cells', 'Platelets'], 1, 'Activated B cells differentiate into plasma cells that secrete large quantities of specific antibodies.', 'Part of humoral (adaptive) immunity.'),
          q('bi-h-6', 'In ecology, why is typically only about 10% of energy transferred from one trophic level to the next?', ['Energy is created at the top', 'Most energy is used in respiration (lost as heat) or remains undigested/excreted', 'Plants do not absorb sunlight efficiently', 'Decomposers consume 90% of sunlight'], 1, 'Organisms use most assimilated energy for metabolic respiration (heat loss), movement, and excretion, leaving ~10% for the next level.', 'The "10% rule" in ecological pyramids.'),
          q('bi-h-7', 'What is the function of the loop of Henle in a mammalian nephron?', ['Filtering blood cells', 'Creating a hypertonic medullary gradient to conserve water', 'Producing urea', 'Secreting insulin'], 1, 'The loop of Henle acts as a countercurrent multiplier, building a salt gradient in the kidney medulla so collecting ducts can reabsorb water.', 'Allows production of concentrated urine.'),
          q('bi-h-8', 'Which type of natural selection favours intermediate phenotypes and reduces extreme variants?', ['Directional selection', 'Stabilising selection', 'Disruptive selection', 'Artificial selection'], 1, 'Stabilising selection favours average traits (like human birth weight) and selects against extremes.', 'Keeps the curve narrow around the mean.'),
          q('bi-h-9', 'What is the net chemical equation for aerobic photosynthesis?', ['C₆H₁₂O₆ + 6O₂ → 6CO₂ + 6H₂O', '6CO₂ + 6H₂O + light → C₆H₁₂O₆ + 6O₂', '6O₂ + 6H₂O → C₆H₁₂O₆ + 6CO₂', 'CO₂ + H₂O → CO + H₂ + O₂'], 1, 'Photosynthesis uses light energy to convert six molecules of carbon dioxide and six of water into glucose and six of oxygen.', 'Reverse of aerobic respiration.'),
          q('bi-h-10', 'In eukaryotic transcription, which enzyme synthesises messenger RNA (mRNA) from a DNA template?', ['DNA polymerase', 'RNA polymerase II', 'Reverse transcriptase', 'Restriction endonuclease'], 1, 'RNA polymerase II transcribes protein-coding genes into pre-mRNA in the nucleus.', 'Reads DNA 3′→5′ and builds RNA 5′→3′.'),
          q('bi-h-11', 'What is chemoreception in the carotid and aortic bodies primarily monitoring?', ['Blood glucose concentration', 'Partial pressure of O₂, CO₂, and blood pH', 'Blood platelet count', 'Calcium absorption'], 1, 'Peripheral chemoreceptors detect drops in blood pO₂, rises in pCO₂, and falls in pH to regulate breathing rate.', 'Helps control ventilation rate.'),
          q('bi-h-12', 'Which molecule acts as the final electron acceptor in the mitochondrial electron transport chain during aerobic respiration?', ['Carbon dioxide', 'Oxygen (O₂)', 'Glucose', 'NAD+'], 1, 'Oxygen accepts electrons and hydrogen ions at the end of the chain to form metabolic water (H₂O).', 'Why we cannot survive long without breathing O₂.')
        ]
      }
    },
    tech: {
      key: 'tech',
      name: 'Tech & Logic',
      shortName: 'Tech & Logic',
      icon: '💻',
      tagline: 'Computing, the web, critical reasoning & digital literacy.',
      color: '#93c5fd',
      accentSoft: 'rgba(147, 197, 253, 0.14)',
      hubUrl: './tech.html',
      quizUrls: { easy: './tech.html?diff=easy', medium: './tech.html?diff=medium', hard: './tech.html?diff=hard' },
      difficulties: {
        easy: [
          q('te-e-1', 'Which programming language runs natively in all modern web browsers for interactive pages?', ['Python', 'Java', 'JavaScript', 'C++'], 2, 'JavaScript is the standard scripting language built directly into web browsers.', 'Powers interactive quizzes and websites.'),
          q('te-e-2', 'What does "HTML" stand for?', ['HyperText Markup Language', 'High Tech Modern Language', 'Home Tool Markup Language', 'Hyperlink Text Machine Language'], 0, 'HTML (HyperText Markup Language) defines the structure and content of web pages.', 'Uses tags like <h1> and <p>.'),
          q('te-e-3', 'Which language is primarily used to style the layout, colours, and fonts of a web page?', ['SQL', 'CSS', 'HTML', 'Binary'], 1, 'CSS (Cascading Style Sheets) controls presentation, layout, spacing, and colours.', 'Cascading Style Sheets.'),
          q('te-e-4', 'In computing, what is a "bit"?', ['8 bytes', 'A single binary digit (0 or 1)', '1,000 megabytes', 'A type of computer screen'], 1, 'A bit (binary digit) is the most basic unit of digital information, represented as either 0 or 1.', 'Eight bits make one byte.'),
          q('te-e-5', 'Which of the following is a strong password practice?', ['Using your birthday', 'Using "123456"', 'Using a long, unique passphrase with mixed characters', 'Reusing one short password everywhere'], 2, 'Long, unique passphrases or randomly generated passwords protect accounts against brute-force and credential-stuffing attacks.', 'Length and uniqueness matter most.'),
          q('te-e-6', 'What does "URL" stand for?', ['Uniform Resource Locator', 'Universal Robot Link', 'Unified Read Logic', 'User Reference Line'], 0, 'A URL (Uniform Resource Locator) is the web address used to locate a resource on the internet.', 'Like https://...'),
          q('te-e-7', 'Which device is considered the "brain" of a computer that executes instructions?', ['Hard drive', 'CPU (Central Processing Unit)', 'Monitor', 'Keyboard'], 1, 'The CPU executes program instructions and performs calculations and logic operations.', 'Central Processing Unit.'),
          q('te-e-8', 'If all Bloops are Razzies and all Razzies are Lazzies, then all Bloops are definitely:', ['Lazzies', 'Not Lazzies', 'Razzies only', 'Impossible to tell'], 0, 'This is a classic transitive syllogism: A ⊂ B and B ⊂ C implies A ⊂ C.', 'Follow the chain from Bloops → Razzies → Lazzies.'),
          q('te-e-9', 'What does "Wi-Fi" allow devices to do?', ['Charge without cables', 'Connect to a local network wirelessly', 'Print in colour', 'Increase battery size'], 1, 'Wi-Fi is wireless local area networking technology based on IEEE 802.11 standards.', 'No Ethernet cable needed.'),
          q('te-e-10', 'Which computer memory loses its stored data when the power is turned off?', ['SSD', 'RAM', 'Flash drive', 'ROM'], 1, 'RAM (Random Access Memory) is volatile memory, so its contents clear when power is lost.', 'Volatile working memory.'),
          q('te-e-11', 'What is the purpose of a web browser?', ['To compile operating systems', 'To request, render, and interact with websites', 'To cool the processor', 'To format hard drives'], 1, 'Web browsers (like Chrome, Firefox, and Safari) fetch web resources and render HTML, CSS, and JavaScript.', 'Used to browse the internet.'),
          q('te-e-12', 'What does "HTTPS" add to regular HTTP traffic?', ['Faster screen resolution', 'Encryption via TLS/SSL for secure communication', 'Automatic spell-check', 'Free web hosting'], 1, 'HTTPS encrypts data between your browser and the server using TLS, protecting privacy and integrity.', 'Look for the padlock icon.')
        ],
        medium: [
          q('te-m-1', 'What is the time complexity of binary search on a sorted array of n elements?', ['O(n)', 'O(log n)', 'O(n²)', 'O(1)'], 1, 'Binary search halves the remaining search space at every step, taking at most log₂(n) comparisons.', 'Halving repeatedly gives logarithmic time.'),
          q('te-m-2', 'In JavaScript, which method converts a JSON string into a JavaScript object?', ['JSON.stringify()', 'JSON.parse()', 'JSON.toObject()', 'JSON.decode()'], 1, 'JSON.parse() parses a JSON-formatted string and constructs the corresponding JavaScript value or object.', 'Opposite of stringify().'),
          q('te-m-3', 'What does DNS (Domain Name System) do on the internet?', ['Encrypts emails', 'Translates human-readable domain names into IP addresses', 'Speeds up CPU clock cycles', 'Stores web page images'], 1, 'DNS acts like the internet’s phonebook, mapping names like example.com to numerical IP addresses.', 'Turns domain names into IP addresses.'),
          q('te-m-4', 'In logic, what is the negation of the statement "All programmers drink coffee"?', ['No programmers drink coffee', 'At least one programmer does not drink coffee', 'All programmers dislike tea', 'Every non-programmer drinks coffee'], 1, 'The logical negation of "For all x, P(x)" is "There exists at least one x such that not P(x)."', 'You only need one counterexample to disprove "all."'),
          q('te-m-5', 'Which HTTP status code means "Not Found"?', ['200', '301', '404', '500'], 2, 'HTTP 404 indicates that the server cannot find the requested resource.', 'The most famous web error code.'),
          q('te-m-6', 'What does version control software like Git primarily track?', ['Computer temperature', 'Changes to source code over time across commits and branches', 'Wi-Fi signal strength', 'Monitor brightness'], 1, 'Git records snapshots (commits) of files so developers can collaborate, branch, and revert changes safely.', 'Tracks repository history and commits.'),
          q('te-m-7', 'Which data structure operates on a Last-In, First-Out (LIFO) principle?', ['Queue', 'Stack', 'Linked List', 'Hash Table'], 1, 'A stack pushes and pops from the top, so the most recently added element is removed first.', 'Like a stack of plates.'),
          q('te-m-8', 'What is the decimal value of the binary number 1011?', ['9', '11', '13', '15'], 1, '1011₂ = 1×8 + 0×4 + 1×2 + 1×1 = 8 + 0 + 2 + 1 = 11.', 'Place values from right to left: 1, 2, 4, 8.'),
          q('te-m-9', 'In relational databases (SQL), what is a "primary key"?', ['A password to log in', 'A column (or set of columns) that uniquely identifies each row in a table', 'The largest number in a column', 'An encrypted backup'], 1, 'A primary key enforces uniqueness and non-nullability for every record in a relational table.', 'Uniquely identifies each row.'),
          q('te-m-10', 'Which CSS Flexbox property aligns items along the main axis?', ['align-items', 'justify-content', 'z-index', 'float'], 1, 'justify-content controls alignment along the main axis, while align-items controls the cross axis.', 'Main-axis distribution in Flexbox.'),
          q('te-m-11', 'A phishing attack primarily tries to:', ['Physically damage a hard drive', 'Trick users into revealing sensitive credentials or personal data', 'Boost Wi-Fi speed', 'Compress image files'], 1, 'Phishing uses deceptive emails, messages, or fake websites to steal passwords, OTPs, or payment info.', 'Social engineering via impersonation.'),
          q('te-m-12', 'In Big-O notation, what is the time complexity of checking if an element exists in a hash table (average case)?', ['O(n²)', 'O(n)', 'O(1)', 'O(log n)'], 2, 'A well-designed hash table computes a bucket index directly, giving O(1) average lookup time.', 'Constant average-time lookup.')
        ],
        hard: [
          q('te-h-1', 'Which data structure is commonly used to implement Breadth-First Search (BFS) in a graph?', ['Stack', 'Queue', 'Binary Search Tree', 'Heap'], 1, 'BFS visits neighbours level by level using a First-In, First-Out (FIFO) queue.', 'FIFO structure for level-order traversal.'),
          q('te-h-2', 'In relational database theory, what does the "ACID" acronym stand for?', ['Atomicity, Consistency, Isolation, Durability', 'Accuracy, Concurrency, Indexing, Data', 'Asynchronous, Cached, Integrated, Distributed', 'Authentication, Confidentiality, Integrity, Decryption'], 0, 'ACID guarantees reliable database transactions: Atomicity, Consistency, Isolation, and Durability.', 'Core transactional guarantees in SQL databases.'),
          q('te-h-3', 'In JavaScript, what is the output of `typeof null`?', ['"null"', '"object"', '"undefined"', '"boolean"'], 1, '`typeof null` returns `"object"` — a famous historical quirk preserved for backward compatibility since the first version of JS.', 'One of JavaScript’s oldest quirks!'),
          q('te-h-4', 'What problem does a hash collision resolution strategy (like chaining or open addressing) solve?', ['Running out of disk space', 'When two distinct keys produce the same hash table index', 'Slow CSS rendering', 'Deadlocks in SQL'], 1, 'Because a hash function maps a large key space into finite buckets, two different keys can hash to the same slot and must be resolved.', 'Two different keys landing in the same bucket.'),
          q('te-h-5', 'In cryptography, why is asymmetric encryption (like RSA or ECC) essential for HTTPS key exchange?', ['It uses no mathematics', 'It allows two parties to establish a shared secret over an insecure channel without prior key sharing', 'It is faster than AES for bulk data', 'It produces shorter hashes'], 1, 'Asymmetric cryptography lets a server publish a public key so clients can securely negotiate symmetric session keys (e.g., via ECDHE).', 'Public key + private key pair.'),
          q('te-h-6', 'In propositional logic, which compound statement is a tautology (always true for every truth assignment to P and Q)?', ['P ∧ ¬P', '(P → Q) ↔ (¬Q → ¬P)', 'P ∧ Q', 'P → ¬P'], 1, 'An implication (P → Q) is logically equivalent to its contrapositive (¬Q → ¬P), so their biconditional is always true.', 'A statement is always equivalent to its contrapositive.'),
          q('te-h-7', 'What is the worst-case time complexity of QuickSort with a naive pivot choice (e.g. always picking the first element) on an already-sorted array?', ['O(n log n)', 'O(n²)', 'O(n)', 'O(log n)'], 1, 'Picking the first element on a sorted array creates maximally unbalanced partitions, degrading QuickSort to O(n²).', 'Unbalanced partitions of size 0 and n−1.'),
          q('te-h-8', 'What does "idempotent" mean for an HTTP method like GET or PUT?', ['It never returns an error', 'Making the same request multiple times produces the same server state as making it once', 'It requires admin privileges', 'It always caches in the browser'], 1, 'An idempotent operation can be repeated safely without unintended side effects — essential for reliable distributed systems.', 'Running once or ten times yields the same result.'),
          q('te-h-9', 'How many nodes are in a complete binary tree of height h (where a single root node has height 0)?', ['h + 1', '2^(h+1) − 1', '2h', 'h²'], 1, 'Summing 1 + 2 + 4 + ... + 2^h gives 2^(h+1) − 1 total nodes.', 'Sum of a geometric series of powers of 2.'),
          q('te-h-10', 'In distributed systems, what does the CAP theorem state during a network partition?', ['You can guarantee Consistency, Availability, and Partition tolerance simultaneously', 'During a partition, a distributed system must choose between Consistency and Availability', 'Caching eliminates latency', 'Every server must use SQL'], 1, 'CAP states that if a network partition (P) occurs, a distributed data store must trade off between strict Consistency (C) and Availability (A).', 'Brewer’s theorem: pick C or A when P happens.'),
          q('te-h-11', 'What is the output of `0.1 + 0.2 === 0.3` in JavaScript (IEEE-754 floating point)?', ['true', 'false', 'TypeError', 'NaN'], 1, 'Binary floating-point cannot represent 0.1 or 0.2 exactly; `0.1 + 0.2` evaluates to `0.30000000000000004`, so strict equality with 0.3 is false.', 'IEEE-754 binary rounding error!'),
          q('te-h-12', 'In machine learning, what happens when a model has high variance (overfitting)?', ['It performs poorly on both training and test data', 'It memorises training noise and performs poorly on unseen test data', 'It is too simple to capture patterns', 'It always has zero error'], 1, 'Overfitting (high variance) means a model fits the training set too closely and generalises poorly to new data.', 'Great on training data, weak on unseen data.')
        ]
      }
    }
  };

  // Rich 40-question General Knowledge bank for deterministic date-seeded Daily 20 Challenge (so Daily Challenge is ALWAYS meaningful trivia, never repetitive arithmetic!)
  const DAILY_BANK = [
    q('d-1', 'Which planet in our solar system has the shortest orbital period around the Sun?', ['Mercury', 'Venus', 'Mars', 'Neptune'], 0, 'Mercury completes an orbit around the Sun in just 88 Earth days.', 'Closest planet to the Sun.'),
    q('d-2', 'Which Nigerian city is widely known as the "Centre of Excellence"?', ['Abuja', 'Lagos', 'Kano', 'Ibadan'], 1, 'Lagos is Nigeria’s bustling coastal economic hub, nicknamed the Centre of Excellence.', 'Famous for Third Mainland Bridge and Victoria Island.'),
    q('d-3', 'What is the chemical symbol for gold?', ['Ag', 'Au', 'Gd', 'Go'], 1, 'Au comes from the Latin word aurum.', 'Two-letter symbol starting with A.'),
    q('d-4', 'How many minutes are in two and a half hours?', ['120', '140', '150', '160'], 2, '2.5 × 60 = 150 minutes.', 'Two hours is 120, plus thirty more.'),
    q('d-5', 'Which organ pumps blood around the human body?', ['Lungs', 'Liver', 'Heart', 'Kidneys'], 2, 'The heart circulates oxygen and nutrients throughout the body.', 'Beats rhythmically in your chest.'),
    q('d-6', 'What is the largest ocean on Earth?', ['Atlantic Ocean', 'Indian Ocean', 'Arctic Ocean', 'Pacific Ocean'], 3, 'The Pacific Ocean is the largest and deepest ocean on Earth.', 'Sits between Asia and the Americas.'),
    q('d-7', 'Which gas do plants absorb from the atmosphere during photosynthesis?', ['Oxygen', 'Carbon dioxide', 'Hydrogen', 'Nitrogen'], 1, 'Plants use carbon dioxide and water with sunlight to make sugars.', 'Humans breathe it out.'),
    q('d-8', 'Which element has atomic number 1 in the periodic table?', ['Helium', 'Hydrogen', 'Oxygen', 'Carbon'], 1, 'Hydrogen has 1 proton, making it the lightest and most abundant element in the universe.', 'Symbol H.'),
    q('d-9', 'What is the capital of Oyo State in Nigeria?', ['Ogbomoso', 'Ibadan', 'Oyo', 'Iseyin'], 1, 'Ibadan is the capital of Oyo State.', 'Home of the Cocoa House.'),
    q('d-10', 'Which African country is home to the Great Pyramid of Giza?', ['Egypt', 'Sudan', 'Morocco', 'Ethiopia'], 0, 'The Great Pyramid of Giza was built in ancient Egypt for Pharaoh Khufu.', 'Famous for the Nile Valley.'),
    q('d-11', 'How many degrees are in a right angle?', ['45°', '90°', '120°', '180°'], 1, 'A right angle is one quarter of a full circle, measuring 90°.', 'Corner of a sheet of paper.'),
    q('d-12', 'Which language runs natively inside modern web browsers for interactivity?', ['Python', 'Java', 'JavaScript', 'C++'], 2, 'JavaScript is the native programming language of web browsers.', 'Often abbreviated JS.'),
    q('d-13', 'Who wrote Things Fall Apart?', ['Wole Soyinka', 'Chinua Achebe', 'Ben Okri', 'Cyprian Ekwensi'], 1, 'Chinua Achebe published Things Fall Apart in 1958.', 'Classic African novel set in Umuofia.'),
    q('d-14', 'Which planet is known as the Red Planet?', ['Venus', 'Mars', 'Jupiter', 'Saturn'], 1, 'Iron oxide (rust) on its surface gives Mars its distinctive red appearance.', 'Fourth planet from the Sun.'),
    q('d-15', 'What is the boiling point of pure water at standard atmospheric pressure?', ['50°C', '90°C', '100°C', '120°C'], 2, 'At 1 atm, pure water boils at 100°C.', 'Right at the century mark in Celsius.'),
    q('d-16', 'Which continent is the Sahara Desert located on?', ['Asia', 'Africa', 'Australia', 'South America'], 1, 'The Sahara spans across North Africa.', 'Largest hot desert on Earth.'),
    q('d-17', 'What is the currency of Nigeria?', ['Cedi', 'Naira', 'Dalasi', 'Shilling'], 1, 'Nigeria uses the naira (₦).', 'Issued by the Central Bank of Nigeria.'),
    q('d-18', 'Which instrument measures temperature?', ['Barometer', 'Thermometer', 'Ammeter', 'Voltmeter'], 1, 'A thermometer measures temperature in °C, °F, or K.', 'Thermo = heat.'),
    q('d-19', 'How many sides does a hexagon have?', ['5', '6', '7', '8'], 1, 'A hexagon has six sides and six angles.', 'Honeycomb shape.'),
    q('d-20', 'Which star is closest to planet Earth?', ['Sirius', 'Polaris', 'The Sun', 'Alpha Centauri'], 2, 'The Sun is Earth’s closest star, providing light and warmth.', 'Centre of our solar system.'),
    q('d-21', 'What is the largest organ of the human body by surface area?', ['Heart', 'Liver', 'Skin', 'Lungs'], 2, 'The skin is the body’s largest organ, protecting against infection and regulating temperature.', 'Covers the entire outside of your body.'),
    q('d-22', 'Which gas makes up about 78% of Earth’s atmosphere?', ['Oxygen', 'Nitrogen', 'Carbon dioxide', 'Argon'], 1, 'Nitrogen (N₂) accounts for roughly 78% of dry air.', 'Not oxygen.'),
    q('d-23', 'What is 15% of 200?', ['15', '20', '30', '35'], 2, '10% of 200 is 20, and 5% is 10, so 15% is 30.', 'Add 20 and 10.'),
    q('d-24', 'Which mountain is the tallest in Africa?', ['Mount Kenya', 'Mount Kilimanjaro', 'Mount Cameroon', 'Mount Toubkal'], 1, 'Mount Kilimanjaro in Tanzania stands at 5,895 metres.', 'Located in East Africa.'),
    q('d-25', 'Which Nigerian author became the first African Nobel laureate in Literature (1986)?', ['Chinua Achebe', 'Wole Soyinka', 'Chimamanda Adichie', 'Ben Okri'], 1, 'Wole Soyinka won the 1986 Nobel Prize in Literature.', 'Playwright and poet from Abeokuta.'),
    q('d-26', 'What is the fastest land animal in the world?', ['Lion', 'Cheetah', 'Gazelle', 'Leopard'], 1, 'The cheetah can accelerate to roughly 100 km/h in short bursts.', 'Spotted wild cat.'),
    q('d-27', 'How many players from one team are on the pitch at kick-off in a standard football (soccer) match?', ['9', '10', '11', '12'], 2, 'A standard football team fields 11 players including the goalkeeper.', 'Ten outfield players plus a goalkeeper.'),
    q('d-28', 'Which continent is both the largest by land area and by population?', ['Africa', 'Europe', 'Asia', 'North America'], 2, 'Asia is the world’s largest and most populous continent.', 'Home to China and India.'),
    q('d-29', 'What is the freezing point of water on the Celsius scale?', ['0°C', '10°C', '32°C', '−10°C'], 0, 'Pure water freezes at 0°C (which equals 32°F).', 'Zero degrees Celsius.'),
    q('d-30', 'In computing, what does "CPU" stand for?', ['Central Processing Unit', 'Computer Power Utility', 'Core Program User', 'Central Print Unit'], 0, 'CPU stands for Central Processing Unit, the primary processor of a computer.', 'Central Processing Unit.'),
    q('d-31', 'Which gas is essential for human respiration and makes up about 21% of the air?', ['Nitrogen', 'Oxygen', 'Hydrogen', 'Carbon dioxide'], 1, 'Oxygen (O₂) makes up roughly 21% of the atmosphere.', 'Symbol O₂.'),
    q('d-32', 'Which river is the longest in Africa?', ['River Niger', 'Congo River', 'River Nile', 'River Zambezi'], 2, 'The River Nile runs approximately 6,650 kilometres.', 'Flows north through Egypt.'),
    q('d-33', 'What is the square root of 169?', ['11', '12', '13', '14'], 2, '13 × 13 = 169, so √169 = 13.', 'A baker’s dozen squared.'),
    q('d-34', 'Which planet is largest in our solar system?', ['Saturn', 'Earth', 'Jupiter', 'Neptune'], 2, 'Jupiter is the largest planet in our solar system, more than 1,300 times Earth’s volume.', 'Famous for the Great Red Spot.'),
    q('d-35', 'What is the capital city of Ghana?', ['Lagos', 'Accra', 'Abuja', 'Nairobi'], 1, 'Accra, on the Gulf of Guinea, is the capital of Ghana.', 'Accra.'),
    q('d-36', 'Which blood cells carry oxygen around the human body?', ['White blood cells', 'Red blood cells', 'Platelets', 'Plasma'], 1, 'Red blood cells contain haemoglobin, which binds and transports oxygen.', 'Give blood its crimson colour.'),
    q('d-37', 'Which sport uses a shuttlecock?', ['Squash', 'Badminton', 'Table tennis', 'Tennis'], 1, 'Badminton players hit a lightweight conical shuttlecock across a high net.', 'Played with light rackets.'),
    q('d-38', 'How many days are in a non-leap year?', ['364', '365', '366', '360'], 1, 'A standard calendar year has 365 days.', '52 weeks plus 1 day.'),
    q('d-39', 'What is the chemical formula of table salt?', ['NaCl', 'H₂O', 'CO₂', 'CaCO₃'], 0, 'Table salt is sodium chloride, NaCl.', 'Sodium + Chlorine.'),
    q('d-40', 'Which planet is hottest in our solar system due to its thick runaway greenhouse atmosphere?', ['Mercury', 'Venus', 'Mars', 'Jupiter'], 1, 'Venus has surface temperatures around 465°C, hotter than Mercury.', 'Earth’s "sister planet."')
  ];

  const STUDIO_TEMPLATES = [
    {
      id: 'tpl-general',
      name: 'General Knowledge Warm-Up',
      title: 'Quick General Knowledge Challenge',
      description: 'A balanced 5-question trivia challenge covering geography, science, and culture.',
      timerPerQ: 25,
      passingScore: 60,
      questions: [
        { question: 'What is the largest ocean on Earth?', options: ['Atlantic Ocean', 'Indian Ocean', 'Pacific Ocean', 'Arctic Ocean'], correctIndex: 2, explanation: 'The Pacific Ocean covers over 30% of Earth’s surface.' },
        { question: 'Which planet is famous for its prominent ring system?', options: ['Mars', 'Saturn', 'Venus', 'Mercury'], correctIndex: 1, explanation: 'Saturn’s bright rings are made of ice and rock debris.' },
        { question: 'How many sides does a hexagon have?', options: ['Five', 'Six', 'Seven', 'Eight'], correctIndex: 1, explanation: 'Hexa- means six in Greek.' },
        { question: 'Which gas do plants absorb during photosynthesis?', options: ['Oxygen', 'Nitrogen', 'Carbon dioxide', 'Hydrogen'], correctIndex: 2, explanation: 'Plants use CO₂, water, and sunlight to synthesize glucose.' },
        { question: 'Who wrote the classic novel Things Fall Apart?', options: ['Wole Soyinka', 'Chinua Achebe', 'Ben Okri', 'Ngũgĩ wa Thiong’o'], correctIndex: 1, explanation: 'Chinua Achebe published Things Fall Apart in 1958.' }
      ]
    },
    {
      id: 'tpl-nigeria',
      name: 'Nigeria & Africa Spotlight',
      title: 'Nigeria & Africa Trivia',
      description: 'Test how well your friends know Nigerian and African geography, culture, and history.',
      timerPerQ: 30,
      passingScore: 60,
      questions: [
        { question: 'What is the capital city of Nigeria?', options: ['Lagos', 'Kano', 'Abuja', 'Ibadan'], correctIndex: 2, explanation: 'Abuja became Nigeria’s capital in December 1991.' },
        { question: 'Which Nigerian city is nicknamed the Centre of Excellence?', options: ['Enugu', 'Lagos', 'Ibadan', 'Benin City'], correctIndex: 1, explanation: 'Lagos is celebrated as Nigeria’s commercial Centre of Excellence.' },
        { question: 'What is the longest river in Africa?', options: ['River Niger', 'Congo River', 'River Nile', 'Zambezi River'], correctIndex: 2, explanation: 'The Nile stretches roughly 6,650 km across northeastern Africa.' },
        { question: 'Who was the first African to win the Nobel Prize in Literature (1986)?', options: ['Chinua Achebe', 'Wole Soyinka', 'Camara Laye', 'Ngũgĩ wa Thiong’o'], correctIndex: 1, explanation: 'Wole Soyinka won the 1986 Nobel Prize in Literature.' },
        { question: 'What is the highest mountain peak in Africa?', options: ['Mount Kenya', 'Mount Cameroon', 'Mount Kilimanjaro', 'Atlas Peak'], correctIndex: 2, explanation: 'Mount Kilimanjaro in Tanzania rises to 5,895 m.' }
      ]
    },
    {
      id: 'tpl-stem',
      name: 'STEM Quickfire',
      title: 'Math, Physics & Chemistry Mix',
      description: 'A fast 5-question science & maths check for curious minds.',
      timerPerQ: 25,
      passingScore: 60,
      questions: [
        { question: 'What is 12 × 8?', options: ['84', '92', '96', '108'], correctIndex: 2, explanation: '12 multiplied by 8 equals 96.' },
        { question: 'What is the SI unit of electrical resistance?', options: ['Watt', 'Ohm', 'Volt', 'Ampere'], correctIndex: 1, explanation: 'Resistance is measured in ohms (Ω).' },
        { question: 'What is the chemical symbol for sodium?', options: ['S', 'So', 'Na', 'N'], correctIndex: 2, explanation: 'Na comes from the Latin natrium.' },
        { question: 'Approximately how fast does light travel in a vacuum?', options: ['3 × 10⁸ m/s', '3 × 10⁶ m/s', '340 m/s', '1,000 m/s'], correctIndex: 0, explanation: 'Light travels at ~300,000 km/s (3 × 10⁸ m/s).' },
        { question: 'A solution with pH 3 is:', options: ['Alkaline', 'Neutral', 'Acidic', 'Saturated'], correctIndex: 2, explanation: 'Any pH below 7 is acidic.' }
      ]
    }
  ];

  global.QZData = {
    SUBJECTS: SUBJECTS,
    DAILY_BANK: DAILY_BANK,
    STUDIO_TEMPLATES: STUDIO_TEMPLATES,
    getAllQuestions: function () {
      const all = [];
      Object.values(SUBJECTS).forEach(sub => {
        Object.entries(sub.difficulties).forEach(([diff, list]) => {
          list.forEach(item => all.push({ ...item, subject: sub.key, difficulty: diff }));
        });
      });
      return all;
    },
    getBlitzPool: function () {
      const pool = [];
      Object.values(SUBJECTS).forEach(sub => {
        ['easy', 'medium'].forEach(diff => {
          (sub.difficulties[diff] || []).forEach(item => pool.push({ ...item, subject: sub.key, difficulty: diff }));
        });
      });
      DAILY_BANK.forEach(item => pool.push({ ...item, subject: 'general', difficulty: 'easy' }));
      return pool;
    },
    getSubjectQuestions: function (subjectKey, difficulty, count) {
      const sub = SUBJECTS[subjectKey];
      if (!sub) return [];
      let list = [];
      if (difficulty === 'mixed') {
        ['easy', 'medium', 'hard'].forEach(d => {
          list = list.concat(sub.difficulties[d] || []);
        });
      } else {
        list = [...(sub.difficulties[difficulty] || sub.difficulties.easy || [])];
      }
      return list.map(item => ({ ...item, subject: subjectKey, difficulty: difficulty === 'mixed' ? (item.difficulty || 'mixed') : difficulty }));
    },
    getDailyQuestionsForDate: function (dayKey, count) {
      const safeCount = Math.min(DAILY_BANK.length, Math.max(1, Number(count) || 10));
      if (global.QZ && typeof global.QZ.seededDailyItems === 'function') {
        return global.QZ.seededDailyItems(DAILY_BANK, safeCount, dayKey);
      }
      const seedStr = 'qz-daily-' + String(dayKey || 'today');
      let seed = 2166136261;
      for (let i = 0; i < seedStr.length; i++) seed = Math.imul(seed ^ seedStr.charCodeAt(i), 16777619) >>> 0;
      const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
      const copy = DAILY_BANK.slice();
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(rnd() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy.slice(0, safeCount);
    }
  };
})(window);
