/***********************
 * 1) OFFLINE CURRICULUM
 ***********************/
const CURRICULUM = {
  Chemistry: {
    units: [
      {
        title: "Unit 1: Atomic Theory",
        lessons: [
          {
            title: "Dalton’s Atomic Theory",
            text: `Dalton proposed that matter is made of indivisible atoms, each element has identical atoms, and compounds are combinations of atoms. This laid the foundation for modern chemistry.`,
            video: "https://youtu.be/syi3pXJNe58?si=rz9dwNK2nhgFmICV",
            credit: "CrashCourse"
          },
          {
            title: "Limitations of Dalton’s Theory",
            text: `Dalton’s theory couldn’t explain isotopes, subatomic particles, or nuclear reactions. It was later refined by discoveries of electrons, protons, and neutrons.`,
            video: "https://youtu.be/L9K2p5cqcFo?si=rrbg3xwMb1FDtBqp",
            credit: "Amoeba Sisters"
          },
          {
            title: "Modern Atomic Theory",
            text: `Atoms consist of a nucleus (protons and neutrons) surrounded by electrons in orbitals. Quantum mechanics describes electron behavior, and isotopes have different neutron counts.`,
            video: "https://youtu.be/b1nu-A-4YYA?si=FTQFPNdow061GCvQ",
            credit: "FuseSchool"
          }
        ],
        quiz: [
          { 
            q: "Which scientist proposed the 'Plum Pudding' model of the atom?", 
            options: ["John Dalton", "J.J. Thomson", "Ernest Rutherford", "Niels Bohr"], 
            correct: 1 
          },
          { 
            q: "Rutherford's gold foil experiment led to the discovery of the:", 
            options: ["Electron", "Neutron", "Nucleus", "Quark"], 
            correct: 2 
          },
          { 
            q: "According to Dalton’s atomic theory, atoms of the same element are:", 
            options: ["Identical in mass and properties", "Always radioactive", "Able to be subdivided", "Composed of different protons"], 
            correct: 0 
          },
          { 
            q: "The Bohr model suggests that electrons move in:", 
            options: ["Random clouds", "Fixed circular orbits", "Straight lines", "The nucleus"], 
            correct: 1 
          },
          { 
            q: "Which subatomic particle was the last to be discovered due to its lack of charge?", 
            options: ["Proton", "Electron", "Neutron", "Positron"], 
            correct: 2 
          }
        ]
      },
      {
        title: "Unit 2: Organic Compounds",
        lessons: [
          {
            title: "Introduction to Carbon Chemistry",
            text: `Organic chemistry is the scientific study of the structure, properties, and reactions of organic compounds and organic materials. The central figure in this field is the carbon atom. Carbon is unique because it possesses four valence electrons, allowing it to form four stable covalent bonds with other atoms, including other carbon atoms. This ability, known as catenation, enables the formation of long chains, branched structures, and complex rings. These carbon backbones serve as the structural foundation for the diverse array of molecules that make up living organisms, from simple methane gas to complex DNA strands. Understanding how these atoms bond and rearrange is essential for grasping how biological systems function at a molecular level.`,
            video: "https://youtu.be/gipyujuKMf4?si=JdhPlgctFKdhuPTF",
            credit: "CrashCourse"
          },
          {
            title: "Hydrocarbons: Alkanes, Alkenes, and Alkynes",
            text: `Hydrocarbons represent the simplest class of organic compounds, consisting entirely of carbon and hydrogen atoms. They are categorized based on the types of carbon-carbon bonds present in their structures. Alkanes are "saturated" hydrocarbons, meaning they contain only single bonds and hold the maximum number of hydrogen atoms possible. Alkenes are "unsaturated" because they contain at least one carbon-carbon double bond, which introduces a level of chemical reactivity not found in alkanes. Alkynes contain at least one triple bond, making them even more reactive and structurally rigid. These compounds are the primary components of fossil fuels like natural gas and petroleum, and they serve as the raw materials for manufacturing plastics and synthetic fibers.`,
            video: "https://youtu.be/z5hQ8iZZ8dU?si=HrL0uUoGt4E3waAo",
            credit: "FuseSchool"
          },
          {
            title: "Functional Groups",
            text: `While the carbon backbone provides the skeleton of an organic molecule, functional groups are the "active sites" that determine its chemical personality. A functional group is a specific arrangement of atoms that consistently undergoes the same types of chemical reactions, regardless of the size of the molecule it is attached to. For example, the hydroxyl group (-OH) turns a hydrocarbon into an alcohol, making it more soluble in water. The carboxyl group (-COOH) acts as an acid and is a defining feature of organic acids like vinegar (acetic acid). By identifying these groups, chemists can predict how a molecule will interact with others, which is a fundamental skill in pharmacology, medicine, and biochemistry.`,
            video: "https://youtu.be/nMTQKBn2Iss?si=BHq_B2xycLP8qg4S",
            credit: "Amoeba Sisters"
          }
        ],
        quiz: [
          { 
            q: "Which element is considered the 'backbone' of organic chemistry due to its ability to form four covalent bonds?", 
            options: ["Nitrogen", "Oxygen", "Carbon", "Hydrogen"], 
            correct: 2 
          },
          { 
            q: "What is the primary difference between a saturated and an unsaturated hydrocarbon?", 
            options: ["Saturated hydrocarbons have double bonds", "Unsaturated hydrocarbons contain only single bonds", "Saturated hydrocarbons contain the maximum number of hydrogen atoms", "Unsaturated hydrocarbons are unable to react"], 
            correct: 2 
          },
          { 
            q: "Which type of hydrocarbon contains at least one carbon-to-carbon triple bond?", 
            options: ["Alkanes", "Alkenes", "Alkynes", "Isomers"], 
            correct: 2 
          },
          { 
            q: "How does the presence of a functional group affect an organic molecule?", 
            options: ["It makes the molecule invisible", "It determines the molecule's chemical reactivity and properties", "It prevents the molecule from bonding with carbon", "It always makes the molecule a gas"], 
            correct: 1 
          },
          { 
            q: "The carboxyl functional group (-COOH) is a signature characteristic of which organic molecules?", 
            options: ["Alcohols", "Simple Sugars", "Organic Acids", "Pure Hydrocarbons"], 
            correct: 2 
          }
        ]
      }
    ]
  },

  Biology: {
    units: [
      {
        title: "Unit 1: Cells",
        lessons: [
          {
            title: "What is a Cell?",
            text: `Cells are the basic structural, functional, and biological units of all living organisms.
            They are often called the "building blocks of life." This lesson introduces the history (Hooke) and modern cell theory.`,
            video: "https://www.youtube.com/watch?v=URUJD5NEXC8",
            credit: "CrashCourse"
          },
          {
            title: "Prokaryotic vs Eukaryotic Cells",
            text: `Prokaryotes lack a nucleus and membrane-bound organelles; eukaryotes have them.
            Compare size, DNA arrangement, and cell division methods.`,
            video: "https://www.youtube.com/watch?v=Pxujitlv8wc",
            credit: "Amoeba Sisters"
          },
          {
            title: "Organelles & Their Functions",
            text: `Nucleus (information control), mitochondria (ATP), ribosomes (protein synthesis),
            ER and Golgi (processing), lysosomes (digestion), chloroplasts (plants).`,
            video: "https://www.youtube.com/watch?v=8IlzKri08kk",
            credit: "FuseSchool"
          }
        ],
        quiz: [
          { q: "Who coined the term 'cell' after observing cork?", options: ["Robert Hooke","Anton van Leeuwenhoek","Schleiden","Schwann"], correct: 0 },
          { q: "Prokaryotes typically:", options: ["Have a nucleus","Lack membrane-bound organelles","Are larger than eukaryotes","Use mitosis"], correct: 1 },
          { q: "Organelle for ATP production is the:", options: ["Chloroplast","Ribosome","Mitochondrion","Golgi"], correct: 2 },
          { q: "Which is true of cell theory?", options: ["Cells arise from nonliving matter","All living things are made of cells","Viruses are cells","All cells are eukaryotic"], correct: 1 },
          { q: "Protein synthesis occurs at the:", options: ["Lysosome","Ribosome","Centrosome","Vacuole"], correct: 1 }
        ],
      },
      {
        title: "Unit 2: The Reproductive System",
        lessons: [
          {
            title: "Introduction to Reproductive Biology",
            text: `The reproductive system is a complex collection of internal and external organs that work together for the purpose of procreation. Unlike other body systems that are essential for the immediate survival of an individual, such as the respiratory or circulatory systems, the reproductive system is unique because it ensures the continued survival of the species. In humans, this system exhibits significant sexual dimorphism, meaning the structures differ greatly between males and females. Both versions, however, are designed to produce, nourish, and transport specialized reproductive cells known as gametes (sperm and eggs) and to produce sex hormones like testosterone and estrogen that regulate physical development and various physiological processes throughout life.`,
            video: "https://www.youtube.com/watch?v=RFDatCchpus",
            credit: "CrashCourse"
          },
          {
            title: "Gametes and Fertilization",
            text: `Reproduction begins with gametogenesis, the process by which the body creates haploid cells containing only half of the organism's genetic information. In males, this occurs in the testes through spermatogenesis, while in females, it occurs in the ovaries through oogenesis. Fertilization typically takes place in the fallopian tubes when a sperm cell successfully penetrates an egg cell, combining their genetic material to form a diploid zygote. This single cell contains a full set of 46 chromosomes—23 from each parent—and represents the very first stage of a new unique individual. The zygote then begins a rapid series of cell divisions as it travels toward the uterus for implantation.`,
            video: "https://youtu.be/CuxaXghfyeE?si=64pQMfs11hByeIY4",
            credit: "Amoeba Sisters"
          },
          {
            title: "Hormonal Regulation and the Menstrual Cycle",
            text: `The reproductive system is heavily governed by the endocrine system, specifically the hypothalamus and pituitary gland. These glands release hormones like Follicle-Stimulating Hormone (FSH) and Luteinizing Hormone (LH), which trigger the maturation of gametes and the release of sex steroids. In females, these hormones orchestrate the menstrual cycle, a roughly 28-day series of events that prepares the body for potential pregnancy. This cycle involves the thickening of the uterine lining (endometrium) and the release of a mature egg (ovulation). If fertilization does not occur, the lining is shed during menstruation, and the cycle resets. In males, testosterone levels remain more constant, supporting continuous sperm production and the maintenance of secondary sexual characteristics.`,
            video: "https://youtu.be/Vl2wRbO8LZU?si=13Gv9dYC1QZJjAAS",
            credit: "FuseSchool"
          }
        ],
        quiz: [
          { 
            q: "What is the primary biological purpose of the reproductive system?", 
            options: ["Maintaining individual homeostasis", "The survival of the species", "Filtering toxins from the blood", "Regulating blood glucose levels"], 
            correct: 1 
          },
          { 
            q: "Where does the fertilization of the human egg typically occur?", 
            options: ["The Uterus", "The Ovaries", "The Fallopian Tubes", "The Cervix"], 
            correct: 2 
          },
          { 
            q: "Which specialized cells are known as 'gametes'?", 
            options: ["Red and white blood cells", "Sperm and egg cells", "Neurons and glial cells", "Muscle and skin cells"], 
            correct: 1 
          },
          { 
            q: "What is the name of the first cell formed when a sperm fertilizes an egg?", 
            options: ["Embryo", "Fetus", "Zygote", "Blastocyst"], 
            correct: 2 
          },
          { 
            q: "Which hormone is primarily responsible for triggering ovulation in the female menstrual cycle?", 
            options: ["Testosterone", "Insulin", "Luteinizing Hormone (LH)", "Adrenaline"], 
            correct: 2 
          }
        ]
      }
    ]
  },

  Physics: {
    units: [
      {
        title: "Unit 1: Motion & Force",
        lessons: [
          {
            title: "Scalars, Vectors, and Velocity",
            text: `In the study of physics, it is critical to distinguish between scalar and vector quantities. A scalar quantity, such as distance or speed, is defined solely by its magnitude or size. For instance, saying a car traveled 50 miles describes a scalar distance. In contrast, a vector quantity includes both magnitude and a specific direction. Displacement is the vector equivalent of distance, representing the straight-line change in position from start to finish.`,
            video: "https://youtu.be/D0Hkd5TaaTQ?si=9XO9DRRR9ZZPx8Ps",
            credit: "Khan Academy"
          },
          {
            title: "Acceleration & Kinematics",
            text: `Kinematics is the subfield of physics that describes the motion of objects without necessarily considering the forces that cause that motion. When an object undergoes uniform (constant) acceleration, we can use a set of mathematical relationships known as the kinematic equations to predict its future state. These equations involve five variables: initial velocity (u), final velocity (v), acceleration (a), time (t), and displacement (s).`,
            video: "https://youtu.be/vxFYfumAAlY?si=_uNgxjgq7DBj3pfr",
            credit: "Khan Academy"
          },
          {
            title: "Newton’s Laws of Motion",
            text: `Sir Isaac Newton formulated three laws that remain the cornerstone of classical physics. The First Law, often called the Law of Inertia, states that an object will maintain its state of rest or uniform motion unless acted upon by an external force. The Second Law provides the quantitative link between force and motion, famously expressed as F = ma; it explains that the acceleration of an object is directly proportional to the net force applied and inversely proportional to its mass.`,
            video: "https://youtu.be/8YhYqN9BwB4?si=2mtrqH2_vrJH856b",
            credit: "CrashCourse"
          }
        ],
        quiz: [
          { 
            q: "Velocity differs from speed because it includes:", 
            options: ["Magnitude only", "Direction only", "Both magnitude and direction", "Acceleration"], 
            correct: 2 
          },
          { 
            q: "Which equation is used to find final velocity when time and acceleration are known?", 
            options: ["P=IV", "v = u + at", "F = G m1 m2 / r^2", "p = mv"], 
            correct: 1 
          },
          { 
            q: "The mathematical relationship F=ma represents which of Newton's laws?", 
            options: ["1st Law", "2nd Law", "3rd Law", "Law of Gravitation"], 
            correct: 1 
          },
          { 
            q: "According to Newton's Third Law, action–reaction pairs are equal in magnitude and:", 
            options: ["Same direction", "Opposite direction", "Applied to the same object", "Always results in zero velocity"], 
            correct: 1 
          },
          { 
            q: "Displacement is categorized as a:", 
            options: ["Scalar quantity", "Vector quantity", "Dimensionless constant", "Type of speed"], 
            correct: 1 
          }
        ]
      },
      {
        title: "Unit 2: Waves & Sound",
        lessons: [
          {
            title: "Properties of Waves",
            text: `Waves are disturbances that transfer energy from one location to another without the permanent transfer of matter. They are generally classified into two main types: mechanical waves, which require a medium (like air or water) to travel, and electromagnetic waves, which can travel through a vacuum. Key properties used to describe waves include amplitude (the maximum displacement from rest), wavelength (the distance between consecutive peaks), and frequency (the number of cycles per second, measured in Hertz). `,
            video: "https://youtu.be/CVsdXKO9xlk?si=g-yOFBrftEOM4p8T",
            credit: "CrashCourse"
          },
          {
            title: "Transverse vs. Longitudinal Waves",
            text: `The direction in which a wave vibrates relative to its direction of travel defines its classification. In a transverse wave, the particles of the medium oscillate perpendicular to the direction of energy transfer, creating a series of crests and troughs; light and "the wave" in a stadium are classic examples. In contrast, longitudinal waves involve particles oscillating parallel to the direction of travel, creating regions of high pressure (compressions) and low pressure (rarefactions).`,
            video: "https://youtu.be/0Anh9HthWgQ?si=WawFWnR29h3vQ3kb",
            credit: "Amoeba Sisters"
          },
          {
            title: "The Physics of Sound and the Doppler Effect",
            text: `Sound is a longitudinal mechanical wave produced by vibrating objects. The pitch we hear is determined by the frequency of the wave, while the volume is determined by its amplitude. A fascinating phenomenon associated with sound is the Doppler Effect, which occurs when there is relative motion between a sound source and an observer. As an ambulance speeds toward you, the sound waves are compressed, leading to a higher perceived frequency (pitch). As it passes and moves away, the waves are stretched out, resulting in a lower perceived pitch.`,
            video: "https://youtu.be/SqGtp6RQy_8?si=dKJ1ZE2iysDbACnr",
            credit: "DoodleScience"
          }
        ],
        quiz: [
          { 
            q: "What is the primary thing transferred by a wave as it moves through a medium?", 
            options: ["Matter", "Energy", "Water", "Particles"], 
            correct: 1 
          },
          { 
            q: "In which type of wave do the particles move parallel to the direction of the wave's travel?", 
            options: ["Transverse", "Longitudinal", "Electromagnetic", "Surface"], 
            correct: 1 
          },
          { 
            q: "The distance between two consecutive crests of a wave is known as the:", 
            options: ["Amplitude", "Frequency", "Wavelength", "Period"], 
            correct: 2 
          },
          { 
            q: "What property of a sound wave determines the pitch that we hear?", 
            options: ["Amplitude", "Frequency", "Velocity", "Medium"], 
            correct: 1 
          },
          { 
            q: "The change in observed frequency due to the motion of a sound source is called the:", 
            options: ["Photoelectric Effect", "Doppler Effect", "Refraction", "Diffraction"], 
            correct: 1 
          }
        ]
      }
    ]
  },

  Maths: {
    units: [
      {
        title: "Unit 1: Quadratics",
        lessons: [
          {
            title: "Standard Form & Graph",
            text: `A quadratic function is a second-degree polynomial function usually written in the standard form f(x) = ax² + bx + c, where 'a', 'b', and 'c' are constants and 'a' cannot be zero. The graph of a quadratic function is a U-shaped curve known as a parabola. This curve is symmetrical across a vertical line called the axis of symmetry, which can be calculated using the formula x = -b/(2a). The highest or lowest point on the parabola is the vertex, which always lies on this axis.`,
            video: "https://www.youtube.com/watch?v=XKBX0r3J-9Y",
            credit: "Khan Academy"
          },
          {
            title: "Factoring & Zeros",
            text: `The zeros or 'roots' of a quadratic function are the values of x that make f(x) equal to zero, representing the points where the parabola crosses the x-axis. One of the most efficient ways to find these zeros is through factoring. When a quadratic is in the form x² + bx + c (where a=1), we look for two numbers that multiply together to give the constant term 'c' and add together to give the middle coefficient 'b'.`,
            video: "https://youtu.be/NAQjSd2kbhk?si=-hx14xjtiPoEj5tt",
            credit: "Khan Academy"
          },
          {
            title: "Quadratic Formula & The Discriminant",
            text: `When a quadratic equation cannot be factored easily, the Quadratic Formula provides a universal method for finding solutions: x = [-b ± √(b² - 4ac)] / (2a). This formula is derived by completing the square on the standard form equation and works for every quadratic. A key component of this formula is the expression under the square root, b² - 4ac, known as the discriminant. The value of the discriminant determines the nature of the roots without needing to solve the entire equation.`,
            video: "https://youtu.be/522V7v8Y1fQ?si=8VLUKEvHXgLPTqX0",
            credit: "Khan Academy"
          }
        ],
        quiz: [
          { 
            q: "What is the formula for the axis of symmetry in a standard form quadratic equation?", 
            options: ["b/(2a)", "-b/(2a)", "-2a/b", "(b^2-4ac)"], 
            correct: 1 
          },
          { 
            q: "Using the zero-product property, what are the roots of the equation (x - 2)(x - 3) = 0?", 
            options: ["2 and 3", "-2 and -3", "2 and -3", "-2 and 3"], 
            correct: 0 
          },
          { 
            q: "What part of the quadratic formula is known as the discriminant?", 
            options: ["b^2 - 4ac", "-b / 2a", "2a", "sqrt(b)"], 
            correct: 0 
          },
          { 
            q: "The parabola of a quadratic function opens upward whenever:", 
            options: ["a > 0", "a < 0", "b > 0", "c > 0"], 
            correct: 0 
          },
          { 
            q: "In terms of the coefficients, what does the sum of the roots of a quadratic equation equal?", 
            options: ["-b/a", "c/a", "b/a", "-c/a"], 
            correct: 0 
          }
        ]
      },
      {
        title: "Unit 2: Trigonometry",
        lessons: [
          {
            title: "Right Triangle Trigonometry (SOH CAH TOA)",
            text: `Trigonometry is the study of the relationships between the sides and angles of triangles. For right-angled triangles, these relationships are defined by three primary ratios: Sine, Cosine, and Tangent. The mnemonic SOH CAH TOA is a widely used tool to remember these ratios: Sine is the Opposite side over the Hypotenuse, Cosine is the Adjacent side over the Hypotenuse, and Tangent is the Opposite side over the Adjacent.`,
            video: "https://youtu.be/SifUQHn9f78?si=9YeZxTYIvwOMrwVh",
            credit: "Khan Academy"
          },
          {
            title: "The Unit Circle and Radians",
            text: `While right triangle trigonometry is limited to angles between 0 and 90 degrees, the Unit Circle extends these concepts to any angle. The Unit Circle is a circle with a radius of exactly one, centered at the origin (0,0) of a coordinate plane. In this context, the coordinates of any point (x, y) on the circle represent (cos θ, sin θ). This allows for the definition of trigonometric functions for obtuse, reflex, and even negative angles. Additionally, mathematicians often use radians instead of degrees to measure angles.`,
            video: "https://www.youtube.com/watch?v=1m9p9iubMLU",
            credit: "Khan Academy"
          },
          {
            title: "Trigonometric Identities and Laws",
            text: `Beyond simple ratios, trigonometry involves powerful identities and laws that apply to all triangles, not just right-angled ones. The Pythagorean Identity, sin²θ + cos²θ = 1, is perhaps the most famous, derived directly from the Pythagorean theorem as applied to the Unit Circle. When dealing with non-right (oblique) triangles, we use the Law of Sines and the Law of Cosines. The Law of Sines relates the ratio of the side lengths to the sines of their opposite angles, while the Law of Cosines is a generalized version of the Pythagorean theorem that accounts for the angle between two sides.`,
            video: "https://youtu.be/SifUQHn9f78?si=fOV0--U0HzD_U_AP",
            credit: "CrashCourse"
          }
        ],
        quiz: [
          { 
            q: "In the SOH CAH TOA mnemonic, what does the 'Tangent' ratio represent?", 
            options: ["Adjacent / Hypotenuse", "Opposite / Hypotenuse", "Opposite / Adjacent", "Hypotenuse / Opposite"], 
            correct: 2 
          },
          { 
            q: "On the Unit Circle, which trigonometric function corresponds to the y-coordinate of a point?", 
            options: ["Sine", "Cosine", "Tangent", "Secant"], 
            correct: 0 
          },
          { 
            q: "How many degrees are equivalent to π radians?", 
            options: ["90 degrees", "180 degrees", "270 degrees", "360 degrees"], 
            correct: 1 
          },
          { 
            q: "Which identity is known as the Pythagorean Identity in trigonometry?", 
            options: ["tanθ = sinθ/cosθ", "sin²θ + cos²θ = 1", "a² + b² = c²", "sin(2θ) = 2sinθcosθ"], 
            correct: 1 
          },
          { 
            q: "Which law is most useful for finding a missing side in a triangle when you know two sides and the included angle?", 
            options: ["Law of Sines", "Law of Cosines", "Law of Tangents", "Newton's Second Law"], 
            correct: 1 
          }
        ]
      }
    ]
  },
  English: {
    units: [
      {
        title: "Unit 1: English Tenses",
        lessons: [
          {
            title: "The Simple Tenses: Past, Present, and Future",
            text: `Simple tenses are the foundation of English communication, used to describe actions that happen at a specific point in time or occur habitually. The Simple Present is often used for universal truths or recurring routines, such as "The sun rises in the east." The Simple Past describes completed actions that took place at a definite time in the past, often marked by the suffix "-ed" for regular verbs, like "I walked to the store yesterday." Finally, the Simple Future predicts or plans events that have yet to occur, typically using the auxiliary verb "will."`,
            video: "https://youtu.be/sCiG6rlk2Bc?si=j1CBCb7sV1S8aeMP",
            credit: "English with Lucy"
          },
          {
            title: "Continuous and Progressive Aspects",
            text: `The continuous (or progressive) aspect is used to describe ongoing actions that are incomplete at the time being discussed. To form these tenses, English uses a version of the verb "to be" combined with the present participle (the "-ing" form of the verb). For example, the Present Continuous ("I am studying") indicates an action happening right now, while the Past Continuous ("I was sleeping") often sets the scene for another interrupted action.`,
            video: "https://youtu.be/2iR346E2pjE?si=eobdDRp569R7xI3r",
            credit: "Learn English with TV Series"
          },
          {
            title: "The Perfect Tenses: Connecting Different Times",
            text: `The perfect tenses are used to show a relationship between two different points in time, often indicating that one action was completed before another event or has a continuing effect. The Present Perfect ("I have finished") uses "have/has" plus the past participle and is unique because it connects the past to the present, often describing experiences or changes over time. The Past Perfect ("I had eaten") is used to clarify the sequence of two past events, specifically identifying the action that happened further back in time.`,
            video: "https://youtu.be/p_LBYUO8Ai4?si=sDfP-pUwO8FfDfTZ",
            credit: "BBC Learning English"
          }
        ],
        quiz: [
          { 
            q: "Which tense would you use to describe a permanent fact or a daily habit?", 
            options: ["Simple Present", "Present Continuous", "Past Perfect", "Future Simple"], 
            correct: 0 
          },
          { 
            q: "In the sentence 'I was watching a movie when the phone rang,' which tense is 'was watching'?", 
            options: ["Simple Past", "Past Continuous", "Past Perfect", "Present Continuous"], 
            correct: 1 
          },
          { 
            q: "What is the correct auxiliary verb used to form the Simple Future tense?", 
            options: ["Have", "Be", "Will", "Did"], 
            correct: 2 
          },
          { 
            q: "Which tense is used for an action that happened before another action in the past?", 
            options: ["Present Perfect", "Simple Past", "Past Perfect", "Future Perfect"], 
            correct: 2 
          },
          { 
            q: "The Present Perfect tense is formed using which combination?", 
            options: ["Will + Verb", "Had + Past Participle", "Have/Has + Past Participle", "Am/Is/Are + -ing Verb"], 
            correct: 2 
          }
        ]
      },
      {
        title: "Unit 2: Direct and Reported Speech",
        lessons: [
          {
            title: "Understanding Direct Speech",
            text: `Direct speech involves quoting the exact words spoken by a person, placed within quotation marks. It is a fundamental tool in storytelling and journalism because it preserves the original tone, emphasis, and specific vocabulary of the speaker. In written English, direct speech is usually introduced by a reporting verb like "said," "shouted," or "asked," followed by a comma and the quoted text starting with a capital letter—for example: She said, "I am going to the library."`,
            video: "https://youtu.be/jEfNx4LZC_0?si=4Kapd1TIqiPHLRZ2",
            credit: "BBC Learning English"
          },
          {
            title: "The Mechanics of Reported Speech",
            text: `Reported speech, also known as indirect speech, is used to communicate what someone else said without using their exact words. When we transition from direct to reported speech, we typically remove the quotation marks and change the tense of the verb—a process often called "backshifting." For instance, the direct statement "I like coffee" becomes "He said that he liked coffee." In addition to tense changes, reported speech often requires adjustments to pronouns (I becomes he/she) and time expressions (now becomes then, tomorrow becomes the next day) to maintain the correct context from the reporter's perspective.`,
            video: "https://youtu.be/eplQBhE0-Hg?si=WJCWnl-0XUbEDrNh",
            credit: "English with Lucy"
          },
          {
            title: "Reporting Questions and Commands",
            text: `Reporting questions and commands requires a slightly different structure than reporting statements. For "Yes/No" questions, we use the word "if" or "whether" to link the reporting verb to the reported clause, such as changing "Are you hungry?" to "He asked if I was hungry." For commands or requests, we often use an infinitive structure (to + verb). For example, the direct command "Sit down!" becomes "He told me to sit down." It is important to note that when reporting a command, the reporting verb often changes to something more descriptive of the intent, such as "ordered," "urged," or "requested," to provide better context.`,
            video: "https://youtu.be/Hm-Kls1n8h0?si=KB4QseYUxjujmm08",
            credit: "Learn English with TV Series"
          }
        ],
        quiz: [
          { 
            q: "Which of the following is a characteristic of Direct Speech?", 
            options: ["Use of the word 'that'", "Removing all quotation marks", "Using the exact words of the speaker", "Backshifting the verb tense"], 
            correct: 2 
          },
          { 
            q: "In reported speech, what does the present simple usually change into?", 
            options: ["Past Simple", "Present Perfect", "Future Simple", "Present Continuous"], 
            correct: 0 
          },
          { 
            q: "How would you change the direct speech 'I am tired' into reported speech?", 
            options: ["He said I am tired.", "He said that he was tired.", "He said he is tired.", "He said that I was tired."], 
            correct: 1 
          },
          { 
            q: "When reporting a 'Yes/No' question, which word is typically used to introduce the reported clause?", 
            options: ["Who", "Why", "If", "That"], 
            correct: 2 
          },
          { 
            q: "In reported speech, the word 'tomorrow' often changes to:", 
            options: ["The day before", "The next day", "Then", "Yesterday"], 
            correct: 1 
          }
        ]
      }
    ]
  },
};

/****************************************
 * 2) BUILD SUBJECT TABS & UNITS SIDEBAR
 ****************************************/
const subjectTabs = document.getElementById('subjectTabs');
const unitsList   = document.getElementById('unitsList');

let current = {
  subject: null,
  unitIndex: 0,
  lessonIndex: 0
};

function buildSubjectTabs(){
  subjectTabs.innerHTML = '';
  Object.keys(CURRICULUM).forEach((name, i)=>{
    const b = document.createElement('button');
    b.className = 'tab' + (i===0 ? ' active':'');
    b.textContent = name;
    b.addEventListener('click', ()=>loadSubject(name));
    subjectTabs.appendChild(b);
  });
}

function buildUnitsSidebar(){
  unitsList.innerHTML = '';
  const units = CURRICULUM[current.subject].units;
  units.forEach((u, idx)=>{
    const li = document.createElement('li');
    const label = document.createElement('label');
    const cb = document.createElement('input');
    cb.type='checkbox'; cb.dataset.unit = idx+1;
    cb.checked = getProgress(current.subject, idx);
    cb.addEventListener('change', ()=>setProgress(current.subject, idx, cb.checked));
    label.appendChild(cb);
    label.append(` ${u.title}`);
    li.appendChild(label);
    unitsList.appendChild(li);
  });
}

/*************************
 * 3) PROGRESS PERSISTENCE
 *************************/
const progressSidebar = document.getElementById("progressSidebar");
const progressOpenBtn = document.getElementById("progressOpen");

function openProgress() {
  progressOpenBtn.style.display = "none";
  progressSidebar.classList.add("open");
}

function closeProgress() {
  progressSidebar.classList.remove("open");
  progressOpenBtn.style.display = "block";
}

const PROG_KEY = 'fsh_units_progress_v2';
function getProgress(subject, unitIdx){
  const map = JSON.parse(localStorage.getItem(PROG_KEY)||'{}');
  return !!(map[subject] && map[subject][unitIdx]);
}
function setProgress(subject, unitIdx, val){
  const map = JSON.parse(localStorage.getItem(PROG_KEY)||'{}');
  map[subject] = map[subject] || {};
  map[subject][unitIdx] = val;
  localStorage.setItem(PROG_KEY, JSON.stringify(map));
}

/************************
 * 4) RENDER LESSON/QUIZ
 ************************/
const crumbSubject = document.getElementById('crumbSubject');
const crumbUnit    = document.getElementById('crumbUnit');
const crumbLesson  = document.getElementById('crumbLesson');
const lessonTitle  = document.getElementById('lessonTitle');
const lessonText   = document.getElementById('lessonText');
const ytFrame      = document.getElementById('ytFrame');
const videoCredit  = document.getElementById('videoCredit');

const quizSection  = document.getElementById('quizSection');
const quizForm     = document.getElementById('quizForm');
const quizTitle    = document.getElementById('quizTitle');
const quizResult   = document.getElementById('quizResult');
const submitQuiz   = document.getElementById('submitQuiz');
const retryQuiz    = document.getElementById('retryQuiz');

const prevBtn      = document.getElementById('prevBtn');
const nextBtn      = document.getElementById('nextBtn');

function loadSubject(name){
  document.querySelectorAll('.subjects .tab').forEach(t=>{
    t.classList.toggle('active', t.textContent===name);
  });
  current.subject = name;
  current.unitIndex = 0;
  current.lessonIndex = 0;
  if (document.getElementById('nextUnitBtn')) document.getElementById('nextUnitBtn').style.display = 'none';
  buildUnitsSidebar();
  renderLesson();
}

function setCrumbs(){
  const unit = CURRICULUM[current.subject].units[current.unitIndex];
  const lesson = unit.lessons[current.lessonIndex];
  crumbSubject.textContent = current.subject;
  crumbUnit.textContent = unit.title;
  crumbLesson.textContent = lesson ? lesson.title : 'Quiz';
}

function embedYouTube(url){
  let src = url;
  if (url.includes('watch?v=')) {
    const id = new URL(url).searchParams.get('v');
    src = `https://www.youtube.com/embed/${id}`;
  } else if (/^https:\/\/youtu\.be\//.test(url)) {
    src = `https://www.youtube.com/embed/${url.split('/').pop()}`;
  }
  ytFrame.src = src + '?rel=0';
}

function renderLesson(){
  quizSection.style.display = 'none';
  document.getElementById('lesson').style.display = 'block';
  const unit = CURRICULUM[current.subject].units[current.unitIndex];
  const lesson = unit.lessons[current.lessonIndex];
  setCrumbs();
  lessonTitle.textContent = lesson.title;
  lessonText.textContent  = lesson.text;
  embedYouTube(lesson.video);
  videoCredit.textContent = `Source: ${lesson.credit}`;
  prevBtn.disabled = (current.lessonIndex===0 && current.unitIndex===0);
  nextBtn.textContent = (current.lessonIndex === unit.lessons.length - 1) ? 'Go to Quiz →' : 'Next →';
}

function renderQuiz(){
  document.getElementById('lesson').style.display = 'none';
  quizSection.style.display = 'block';
  quizResult.textContent = '';
  retryQuiz.style.display = 'none';
  if (document.getElementById('nextUnitBtn')) document.getElementById('nextUnitBtn').style.display = 'none';

  const unit = CURRICULUM[current.subject].units[current.unitIndex];
  quizTitle.textContent = `${unit.title} — Quiz`;
  quizForm.innerHTML = '';
  unit.quiz.forEach((item, i)=>{
    const wrap = document.createElement('div'); wrap.className='q';
    const q = document.createElement('div'); q.textContent = `${i+1}. ${item.q}`;
    const opts = document.createElement('div'); opts.className='opts';
    item.options.forEach((op, j)=>{
      const id = `q${i}_o${j}`;
      const label = document.createElement('label');
      const radio = document.createElement('input'); radio.type='radio'; radio.name=`q${i}`; radio.value=j; radio.id=id;
      label.setAttribute('for', id); label.appendChild(radio); label.append(` ${op}`);
      opts.appendChild(label);
    });
    wrap.appendChild(q); wrap.appendChild(opts);
    quizForm.appendChild(wrap);
  });
}

prevBtn.addEventListener('click', ()=>{
  if (current.lessonIndex>0) {
    current.lessonIndex--;
    renderLesson();
  } else if (current.unitIndex>0) {
    current.unitIndex--; 
    const unit = CURRICULUM[current.subject].units[current.unitIndex];
    current.lessonIndex = unit.lessons.length-1;
    renderLesson();
  }
});

nextBtn.addEventListener('click', ()=>{
  const unit = CURRICULUM[current.subject].units[current.unitIndex];
  if (current.lessonIndex < unit.lessons.length-1) {
    current.lessonIndex++;
    renderLesson();
  } else {
    renderQuiz();
  }
});

submitQuiz.addEventListener('click', ()=>{
  const units = CURRICULUM[current.subject].units;
  const unit = units[current.unitIndex];
  let score = 0;
  unit.quiz.forEach((item, i)=>{
    const val = document.querySelector(`input[name="q${i}"]:checked`);
    if (val && Number(val.value)===item.correct) score++;
  });
  quizResult.textContent = `You scored ${score} / ${unit.quiz.length}.`;
  retryQuiz.style.display = 'inline-block';
  if (score >= unit.quiz.length-1) setProgress(current.subject, current.unitIndex, true);
  buildUnitsSidebar();

  if (current.unitIndex < units.length - 1) {
    let nextUnitBtn = document.getElementById('nextUnitBtn');
    if (!nextUnitBtn) {
      nextUnitBtn = document.createElement('button');
      nextUnitBtn.id = 'nextUnitBtn';
      nextUnitBtn.className = 'btn';
      nextUnitBtn.style.marginLeft = '10px';
      submitQuiz.parentNode.appendChild(nextUnitBtn);
    }
    nextUnitBtn.textContent = `Start ${units[current.unitIndex + 1].title} →`;
    nextUnitBtn.style.display = 'inline-block';
    nextUnitBtn.onclick = () => {
      current.unitIndex++;
      current.lessonIndex = 0;
      nextUnitBtn.style.display = 'none';
      renderLesson();
    };
  }
});

retryQuiz.addEventListener('click', ()=>renderQuiz());

/***********************
 * 5) DICTIONARY
 ***********************/
const dictInput   = document.getElementById('dictInput');
const dictLookup  = document.getElementById('dictLookup');
const dictResults = document.getElementById('dictResults');

dictLookup.addEventListener('click', async ()=>{
  const word = (dictInput.value||'').trim();
  dictResults.innerHTML = '';
  if (!word) return;
  dictResults.textContent = 'Searching…';
  try{
    const res = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word)}`);
    const data = await res.json();
    dictResults.innerHTML = '';
    if (!Array.isArray(data)) { dictResults.textContent = 'No results.'; return; }
    data.forEach(entry=>{
      entry.meanings?.forEach(m=>{
        const div = document.createElement('div'); div.className='entry';
        const pos = document.createElement('div'); pos.className='pos'; pos.textContent = m.partOfSpeech || '';
        div.appendChild(pos);
        m.definitions?.slice(0,4).forEach(d=>{
          const def = document.createElement('div'); def.className='def'; def.textContent = '• ' + d.definition;
          div.appendChild(def);
        });
        dictResults.appendChild(div);
      });
    });
  }catch(e){ dictResults.textContent = 'Error reaching dictionary service.'; }
});

/*******************************
 * 6) CALCULATOR
 *******************************/
const calcDisplay = document.getElementById('calcDisplay');
const calcOut     = document.getElementById('calcOut');

document.querySelectorAll('#calculator .keys button').forEach(btn=>{
  const ins = btn.getAttribute('data-insert');
  const act = btn.getAttribute('data-action');
  if (ins) btn.addEventListener('click', ()=> { calcDisplay.value += (ins==='pi'?'π':ins==='e'?'ℯ':ins); calcDisplay.focus(); });
  else if (act==='eval') btn.addEventListener('click', ()=> {
    try {
      let expr = calcDisplay.value.replace(/π/g,'Math.PI').replace(/ℯ/g,'Math.E');
      const map = {'sin':'Math.sin','cos':'Math.cos','tan':'Math.tan','sqrt':'Math.sqrt','ln':'Math.log'};
      Object.keys(map).forEach(k=> expr = expr.replace(new RegExp(`\\b${k}\\s*\\(`,'g'), `${map[k]}(`));
      const res = Function(`"use strict"; return (${expr});`)();
      calcOut.textContent = `= ${res}`;
    } catch(e) { calcOut.textContent = 'Error'; }
  });
  else if (act==='clear') btn.addEventListener('click', ()=>{ calcDisplay.value=''; calcOut.textContent=''; });
  else if (act==='back') btn.addEventListener('click', ()=> calcDisplay.value = calcDisplay.value.slice(0,-1));
});

/**************************
 * 7) TIMER
 **************************/
const timerMinutes = document.getElementById('timerMinutes');
const timerSet     = document.getElementById('timerSet');
const timerFace    = document.getElementById('timerFace');
const timerStart   = document.getElementById('timerStart');
const timerPause   = document.getElementById('timerPause');
const timerReset   = document.getElementById('timerReset');

window.toggleTimerSet = function() {
  const timerSetDiv = document.querySelector('.timer-set');
  const arrow = document.getElementById('toggleArrow');
  
  // Toggle the 'open' class to trigger the CSS transition
  timerSetDiv.classList.toggle('open');
  
  // Change the arrow icon based on whether the menu is open
  if (timerSetDiv.classList.contains('open')) {
    arrow.name = 'arrow-up';
  } else {
    arrow.name = 'arrow-down';
  }
};

let timerSecs = 1500; let timerRunning = false; let timerId = null;
function renderTimer(){ 
  timerFace.textContent = `${Math.floor(timerSecs/60).toString().padStart(2,'0')}:${(timerSecs%60).toString().padStart(2,'0')}`;
}
timerSet.addEventListener('click', ()=>{ timerSecs = (Number(timerMinutes.value)||25)*60; renderTimer(); });
timerStart.addEventListener('click', ()=>{
  if (timerId) clearInterval(timerId);
  timerRunning = true;
  timerId = setInterval(()=>{
    if (timerRunning) { timerSecs = Math.max(0, timerSecs-1); renderTimer(); if(timerSecs===0) { clearInterval(timerId); alert("Time!"); } }
  }, 1000);
});
timerPause.addEventListener('click', ()=> timerRunning = !timerRunning);
timerReset.addEventListener('click', ()=>{ clearInterval(timerId); timerSecs = (Number(timerMinutes.value)||25)*60; renderTimer(); });

/************************
 * 9) TO‑DO
 ************************/
/************************
 * 9) TO‑DO LIST UPDATED
 ************************/
const TODO_KEY = 'fsh_todos_v2';
const todoInput = document.getElementById('todoInput');
const todoAdd   = document.getElementById('todoAdd');
const todoList  = document.getElementById('todoList');
const todoClear = document.getElementById('todoClearDone');

function renderTodos() {
  const items = JSON.parse(localStorage.getItem(TODO_KEY) || '[]');
  todoList.innerHTML = '';

  items.forEach((t, i) => {
    const li = document.createElement('li');
    li.style.display = "flex";
    li.style.alignItems = "center";
    li.style.justifyContent = "space-between";
    li.style.marginBottom = "5px";

    // Left side: Checkbox and Text
    const leftGroup = document.createElement('div');
    leftGroup.style.display = "flex";
    leftGroup.style.alignItems = "center";

    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.checked = t.done;
    cb.style.marginRight = "8px";
    
    cb.addEventListener('change', () => {
      items[i].done = cb.checked;
      saveAndRender(items);
    });

    const span = document.createElement('span');
    span.textContent = t.text;
    // 1. Automatically apply line-through if checked
    if (t.done) {
      span.style.textDecoration = "line-through";
      span.style.color = "#888";
    }

    leftGroup.append(cb, span);

    // 2. Delete button for each item
    const delBtn = document.createElement('button');
    delBtn.innerHTML = "Delete"; // Simple 'x' icon
    delBtn.className = "btn sm ghost";
    delBtn.style.padding = "7.5px 11px";
    delBtn.style.color = "red";
    delBtn.onclick = () => {
      items.splice(i, 1); // Remove this specific item
      saveAndRender(items);
    };

    li.append(leftGroup, delBtn);
    todoList.appendChild(li);
  });
}

// Helper to save to localStorage and refresh the UI
function saveAndRender(array) {
  localStorage.setItem(TODO_KEY, JSON.stringify(array));
  renderTodos();
}

// Add new task
todoAdd.addEventListener('click', () => {
  const val = todoInput.value.trim();
  if (!val) return;
  const items = JSON.parse(localStorage.getItem(TODO_KEY) || '[]');
  items.push({ text: val, done: false });
  todoInput.value = '';
  saveAndRender(items);
});

// 3. Clear Completed Logic
todoClear.addEventListener('click', () => {
  const items = JSON.parse(localStorage.getItem(TODO_KEY) || '[]');
  // Filter out items that are done
  const filteredItems = items.filter(t => !t.done);
  saveAndRender(filteredItems);
});

// Initial render
renderTodos();

/************************************
 * 10) TOOL PANE TOGGLE
 ************************************/
document.querySelectorAll('.pill').forEach(p=>{
  p.addEventListener('click', ()=>{
    document.querySelectorAll('.tool-pane').forEach(pn=>pn.style.display='none');
    document.getElementById(p.dataset.pane).style.display='block';
  });
});

/***********************
 * STUDY ASSISTANT CHAT
 ***********************/
const chatWindow = document.getElementById("chatWindow");
const chatMessage = document.getElementById("chatMessage");
const chatSend = document.getElementById("chatSend");

// Function to handle sending the message
async function handleSendMessage() {
  const msg = chatMessage.value.trim();
  
  // 1. Validation: Don't send empty messages
  if (!msg) return;

  // 2. Display User Message in the window
  const userDiv = document.createElement("div");
  userDiv.className = "user-msg"; 
  userDiv.style.cssText = "background:#e3f2fd; padding:8px; margin:5px 0; border-radius:8px; align-self:flex-end; font-family: sans-serif;";
  userDiv.innerHTML = `<strong>You:</strong> ${msg}`;
  chatWindow.appendChild(userDiv);

  // Clear input and scroll to bottom
  chatMessage.value = "";
  chatWindow.scrollTop = chatWindow.scrollHeight;

  try {
    // 3. Send request to your local server
    const res = await fetch("http://localhost:3000/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: msg }),
    });

    const data = await res.json();

    // 4. Display Bot Response
    const botDiv = document.createElement("div");
    botDiv.style.cssText = "background:#f5f5f5; padding:8px; margin:5px 0; border-radius:8px; font-family: sans-serif;";
    
    if (res.ok && data.reply) {
      botDiv.innerHTML = `<strong>Chat:</strong> ${data.reply}`;
    } else {
      botDiv.innerHTML = `<strong>Bot:</strong> ${data.error || "I'm having trouble connecting to the brain."}`;
    }

    chatWindow.appendChild(botDiv);
  } catch (e) {
    // Handle connection errors (e.g., server not running)
    const errorDiv = document.createElement("div");
    errorDiv.style.color = "red";
    errorDiv.innerHTML = `<em>System: Connection to local server failed. Make sure your backend is running on port 3000.</em>`;
    chatWindow.appendChild(errorDiv);
  }

  // Final scroll to show latest message
  chatWindow.scrollTop = chatWindow.scrollHeight;
}

// Event Listener for the 'Send' button
chatSend.addEventListener("click", handleSendMessage);

// Event Listener for the 'Enter' key
chatMessage.addEventListener("keypress", (e) => {
  if (e.key === "Enter") {
    handleSendMessage();
  }
});

/***********************
 * 11) INIT
 ***********************/
buildSubjectTabs();
loadSubject('English');