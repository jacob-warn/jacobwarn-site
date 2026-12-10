
  const { useState, useEffect } = React;

  const AlertCircle = ({ className }) => (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  );

  function FishStory() {
    const [selectedSpecies, setSelectedSpecies] = useState(null);
    const [currentChapter, setCurrentChapter] = useState(0);
    const [showChoice, setShowChoice] = useState(false);
    const [userPath, setUserPath] = useState([]);
    const [showCallout, setShowCallout] = useState(false);
    const [asphyxiationTime, setAsphyxiationTime] = useState(55);
    const [showTimer, setShowTimer] = useState(false);
    const [timerSkipped, setTimerSkipped] = useState(false);
    const [fishId] = useState(Math.floor(Math.random() * 1000000000000));

const speciesOptions = [
  { 
    id: 'anchoveta', 
    name: 'Anchoveta', 
    subtitle: 'Peruvian Anchovy', 
    description: 'You are silver and small. You have swum these waters for eight months, never alone, always surrounded by millions like you.', 
    color: 'from-blue-600 to-cyan-600', 
    image: '/media/2025/12/anchoveta-1.jpg',
    welcomeInfo: {
      scientificName: 'Engraulis ringens',
      habitat: 'Eastern Pacific Ocean, primarily off the coast of Peru and Chile',
      lifespan: 'Typically 2-3 years in the wild',
      size: 'Up to 20 cm (8 inches) in length',
      facts: 'Anchoveta are small schooling fish that form the foundation of one of the world\'s largest fisheries. They feed on plankton and are themselves food for larger fish, marine mammals, and seabirds. Their populations can number in the trillions, making them one of the most abundant fish species on Earth.'
    }
  },
  { 
    id: 'shrimp', 
    name: 'Whiteleg Shrimp', 
    subtitle: 'Farmed Crustacean', 
    description: 'You were born in concrete. The ocean is a memory you never had. This tank is the only world you know.', 
    color: 'from-pink-600 to-red-600',
    image: '/media/2025/12/whitelegshrimp-2.jpg',
    welcomeInfo: {
      scientificName: 'Litopenaeus vannamei',
      habitat: 'Originally native to the Pacific coast of Central and South America, now farmed globally',
      lifespan: 'Up to 2 years in the wild; 4-6 months in farms',
      size: 'Can grow up to 23 cm (9 inches) in length',
      facts: 'Whiteleg shrimp are one of the most commonly farmed crustaceans in the world. They have complex behaviors including social hierarchies, memory, and pain responses. In the wild, they migrate between estuaries and the ocean, but in farms they live their entire lives in crowded tanks or ponds.'
    }
  },
  { 
    id: 'salmon', 
    name: 'Atlantic Salmon', 
    subtitle: 'Farmed Fish', 
    description: 'You swim in circles. Always circles. Through the mesh you see the open water. You cannot reach it.', 
    color: 'from-orange-600 to-red-600',
    image: '/media/2025/12/atlantic-salmon-3.jpg',
    welcomeInfo: {
      scientificName: 'Salmo salar',
      habitat: 'Native to the North Atlantic; farmed in coastal waters worldwide',
      lifespan: 'Up to 13 years in the wild; 18-24 months in farms',
      size: 'Can reach over 1 meter (3 feet) in length',
      facts: 'Atlantic salmon are anadromous fish—born in freshwater rivers, they migrate to the ocean to grow, then return to their birthplace to spawn. Wild salmon can navigate thousands of miles using Earth\'s magnetic field. Farmed salmon never experience this journey, spending their entire lives in sea cages.'
    }
  },
  { 
    id: 'mussel', 
    name: 'Blue Mussel', 
    subtitle: 'Farmed Mollusk', 
    description: 'You filter the water. You respond to threats. You may feel fear. Or you may feel nothing. No one knows.', 
    color: 'from-indigo-600 to-purple-600',
    image: '/media/2025/12/bluemussel-1.jpg',
    welcomeInfo: {
      scientificName: 'Mytilus edulis',
      habitat: 'Coastal waters of the North Atlantic, attached to rocks and substrates',
      lifespan: 'Can live up to 24 years in optimal conditions',
      size: 'Typically 5-10 cm (2-4 inches) in length',
      facts: 'Blue mussels are filter feeders that can process up to 15 liters of water per day. They have a simple nervous system but show responses to threats and environmental changes. Recent research suggests they may be capable of learning and memory, though their capacity for consciousness remains uncertain.'
    }
  }
];

    const storyData = {
      anchoveta: {
        totalChapters: 4,
        getBackgroundImage: (chapter) => {
          const images = {
            0: '/media/2025/12/anchoveta-1.jpg',
            1: '/media/2025/12/anchoveta-1.jpg',
            2: '/media/2025/12/sea-1.jpg',
            3: '/media/2025/12/anchoveta-2.jpg',
            4: '/media/2025/12/sea-1.jpg'
          };
          return images[chapter];
        },
        getText: (chapter, paths) => {
          const texts = {
            1: "Off the coast of Peru, you swim in a massive school. Millions of silver bodies move as one through the cool Pacific waters. You've been doing this for 8 months since hatching. The water is rich with plankton. You feel safe in the multitude. Suddenly, the water grows darker above you. Shadows ripple across the school. Something is wrong.",
            2: paths.includes('escape-attempt') 
              ? "You dive deeper, away from the shadow. Fifty meters down, you think you've found safety in the darker waters. But the net is already beneath you—it's a purse seine, shaped like a giant bowl. The bottom closes like a drawstring purse, trapping everything inside. Walls of mesh surround you on all sides. The school compresses as the net winches upward. Panic spreads like electricity. You're crushed against thousands of bodies. You cannot breathe properly. You cannot move."
              : "Before you can react, walls of net surround you on all sides. The boat has encircled the entire school—a purse seine net, closing from below. The school erupts in panic—millions thrashing at once. The net tightens. Bodies press against you from every direction. You try to swim but there's nowhere to go. The compression is unbearable. You cannot breathe properly. You cannot move.",
            3: paths.includes('struggle')
              ? "Your tail finds a gap—a small opening where net panels meet. You push through with all your strength, scraping against the rough twine. For a moment, you're through! Open water! But the net is still rising. Ten seconds later, you're swept up in another section. The net is enormous—escape was always an illusion. Suddenly, you break the surface. AIR. Your gills burn. You gasp, but there is nothing to breathe. You're dumped onto the metal deck with millions of others. Bodies rain down around you—a writhing, suffocating mass. You flap helplessly. Each movement is agony. Time stretches. Minutes feel like hours. You remain conscious as your organs begin to fail."
              : "You go still, conserving oxygen as the net rises. It makes no difference. You break the surface. AIR. Your gills burn. You gasp, but there is nothing to breathe. You're dumped onto the metal deck with millions of others. The sunlight is blinding. The metal is cold. You try to move, but your body is failing. Around you, millions flap in slow motion. You remain conscious. This will take time.",
            4: "Consciousness fades. Your body, along with millions of others, is scooped into a mechanical chute. You're ground into paste—bones, organs, everything. You become part of 500 tonnes of fishmeal. You never made it to a human plate. You will become feed for a salmon farm in Norway. Or perhaps chicken feed in Thailand. Or pig feed in China."
          };
          return texts[chapter] || "";
        },
        getTitle: (chapter) => {
          return ["WELCOME", "CHAPTER 1: THE SCHOOL", "CHAPTER 2: THE PURSE SEINE", "CHAPTER 3: THE DECK", "CHAPTER 4: THE END"][chapter] || "";
        },
        getBackground: (chapter) => {
          return ["from-blue-600 via-cyan-600 to-blue-700", "from-blue-600 via-cyan-600 to-blue-700", "from-gray-700 via-gray-600 to-gray-800", "from-gray-300 via-gray-400 to-gray-500", "from-red-900 via-gray-800 to-black"][chapter] || "from-black to-gray-900";
        },
        getCallout: (chapter) => {
          const callouts = {
            1: { 
              title: "How large are anchoveta schools?", 
              content: "Anchoveta swim in massive aggregations that can contain millions or even billions of individuals. These schools are so large they can be detected from space. Together, anchoveta comprise 28% of all wild-caught fish globally—approximately 450 billion fish are caught annually between 2000-2019. Their sheer abundance makes them the backbone of the global fishmeal industry." 
            },
            2: { 
              title: "What is purse seine fishing and how does it work?", 
              content: "A purse seine is a massive wall of netting that encircles an entire school of fish. The net can be over a kilometer long and 200 meters deep. Once the school is surrounded, a cable at the bottom is pulled tight like a drawstring purse, trapping everything inside. A single haul can capture 500+ tonnes of fish—approximately 50 million individual anchoveta in one net. There is no escape once the net closes." 
            },
            3: { 
              title: "How long does it take for fish to die from asphyxiation?", 
              content: "Fish removed from water die from asphyxiation, but it is not instantaneous. Research shows it can take 25-65 minutes for fish to lose consciousness, depending on the species and conditions. During this entire time, the fish remain aware and responsive to stimuli. There is no stunning, no intervention to reduce suffering. They experience the full duration of oxygen deprivation until their organs fail." 
            },
            4: { 
              title: "What is the fishmeal industry?", 
              content: "Approximately 450 billion wild fish are ground into fishmeal and fish oil each year. These fish—mostly small species like anchoveta, herring, and sardines—are not eaten by humans. Instead, they become feed for farmed fish, chickens, pigs, and pets. It takes 3-5 kg of wild fish to produce just 1 kg of farmed salmon. This creates a massive amplification of death: wild fish are killed by the hundreds of billions to raise other animals for human consumption." 
            }
          };
          return callouts[chapter];
        },
        getChoices: (chapter) => {
          const choices = {
            0: [{ text: "Begin your journey", next: 1 }],
            1: [
              { text: "Swim deeper with some others", next: 2, path: "escape-attempt" },
              { text: "Stay with the main school", next: 2, path: "stay" }
            ],
            2: [
              { text: "Try to find an opening", next: 3, path: "struggle" },
              { text: "Conserve energy", next: 3, path: "conserve" }
            ],
            3: [
              { text: "Experience the timeline", next: 4, timer: true },
              { text: "Skip ahead", next: 4, timer: false }
            ],
            4: [{ text: "See your final summary", next: 5 }]
          };
          return choices[chapter] || [];
        },
        summary: {
          born: "8 months ago",
          cause: "Asphyxiation then Industrial Reduction",
          timeToMeath: "55 minutes of conscious suffocation",
          purpose: "0.0002 kg of fishmeal",
          othersLikeYou: "450 Billion",
          othersText: "Others like you annually (2000-2019)"
        }
      },
shrimp: {
  totalChapters: 4,
  getBackgroundImage: (chapter) => {
    const images = {
      0: '/media/2025/12/whitelegshrimp-2.jpg',
      1: '/media/2025/12/whitelegshrimp-2.jpg',
      2: '/media/2025/12/whitelegshrimp-3.webp',
      3: '/media/2025/12/whitelegshrimp-2.jpg',
      4: '/media/2025/12/whitelegshrimp-1.webp'
    };
    return images[chapter];
  },
  getText: (chapter, paths) => {
    const texts = {
      1: "You hatch in a concrete tank with millions of siblings. The water is warm but crowded. You've never seen the ocean. Machinery hums constantly. Lights are always on. This is the only world you know. You compete for the feed pellets that rain down twice daily. Some of your siblings don't survive the first week.",
      2: "Before you were born, your mother was captured from the wild. She was taken to a breeding facility. There, workers cut off one of her eyestalks—a practice called ablation. This hormonal manipulation made her produce more eggs, faster. She was disoriented, stressed, immunocompromised. She died after three breeding cycles, her body exhausted. You are one of thousands of her offspring, born from her suffering.",
      3: paths.includes('stay-near-surface')
        ? "You stay near the surface where oxygen is better. For weeks, this seems wise—you're healthier than those below. But when harvest comes, surface shrimp are caught first. The net sweeps through, and you're among the first scooped up. You were trying to survive, but you only made yourself more accessible. Harvest day comes. There is no escape."
        : "You're in a massive outdoor pond with thousands of shrimp per square meter. The water is murky with waste. Disease spreads quickly. White spots appear on your shell—viral infection. Your immune system, weakened by stress, cannot fight it. But you've reached market size. Harvest day comes.",
      4: paths.includes('try-to-swim-away')
        ? "When the nets come, you swim frantically toward the far edge of the pond. For a moment, you think you've found a gap—a space where the net hasn't reached. You push through murky water, antennae searching. But the pond has walls. Concrete. There is no 'away.' The net reaches you ten seconds later. Suddenly—air. Your gills collapse. Then ice water. Hypothermic shock. The cold is everywhere. Minutes pass. You're still conscious. Then the processing line. You're still alive when the knife comes."
        : "Nets sweep through the pond. You're scooped up with thousands of others, dumped into baskets. Suddenly—air. Your gills collapse. Then you're plunged into ice water. Hypothermic shock. Your metabolism slows but you're still alive, still conscious. The cold is everywhere. Minutes pass. Ten. Twenty. Some shrimp around you have stopped moving. You haven't. Then the processing line. You're still alive when the knife comes."
    };
    return texts[chapter] || "";
  },
  getTitle: (chapter) => {
    return ["WELCOME", "CHAPTER 1: THE HATCHERY", "CHAPTER 2: YOUR MOTHER", "CHAPTER 3: THE GROW-OUT POND", "CHAPTER 4: THE HARVEST"][chapter] || "";
  },
  getBackground: (chapter) => {
    return ["from-cyan-700 via-teal-700 to-cyan-800", "from-cyan-700 via-teal-700 to-cyan-800", "from-red-900 via-red-800 to-black", "from-green-800 via-teal-800 to-gray-800", "from-blue-300 via-white to-red-600"][chapter] || "from-black to-gray-900";
  },
  getCallout: (chapter) => {
    const callouts = {
      1: { 
        title: "How many shrimp are farmed each year?", 
        content: "In 2022, approximately 630 billion farmed crustaceans were killed globally, the vast majority being shrimp and prawns. Shrimp farming is one of the largest aquaculture industries in the world, with intensive operations housing millions of individuals in relatively small spaces. The scale is almost incomprehensible—more than 1.7 billion shrimp are killed every single day." 
      },
      2: { 
        title: "What is eyestalk ablation and why is it done?", 
        content: "Eyestalk ablation is the standard practice of cutting or burning off one or both eyestalks of female shrimp to manipulate their hormones and force them to reproduce faster and more frequently. The eyestalk contains a gland that regulates reproduction; removing it causes females to mature rapidly and spawn repeatedly. This practice affects hundreds of billions of breeding females globally and causes chronic stress, disorientation, immune suppression, and often premature death. It is done purely to maximize production efficiency." 
      },
      3: { 
        title: "What are conditions like in shrimp farms?", 
        content: "Intensive shrimp farming operations can stock 100-300 shrimp per square meter, creating extremely crowded conditions. Water quality deteriorates rapidly due to waste accumulation, and disease outbreaks are common—particularly white spot syndrome virus, which can kill up to 100% of a population within days. Mortality rates during the rearing period routinely exceed 40%. Survivors are weakened by chronic stress and poor water quality." 
      },
      4: { 
        title: "How are farmed shrimp killed?", 
        content: "The most common slaughter method for shrimp is immersion in ice slurry (ice water). Research shows this can take 5-50 minutes to induce death, during which shrimp remain conscious and responsive. Many are then processed—heads removed, shells pulled off, bodies split—while still alive. Decapod crustaceans like shrimp have nociceptors (pain receptors) and demonstrate clear pain-avoidance behaviors, yet no country has welfare regulations for their slaughter." 
      }
    };
    return callouts[chapter];
  },
  getChoices: (chapter) => {
    const choices = {
      0: [{ text: "Begin your journey", next: 1 }],
      1: [{ text: "Continue your story", next: 2 }],
      2: [{ text: "Continue", next: 3 }],
      3: [
        { text: "Stay near the surface where oxygen is better", next: 4, path: "stay-near-surface" },
        { text: "Stay deeper in the pond", next: 4, path: "stay-deep" }
      ],
      4: [
        { text: "Try to swim away from the nets", next: 5, path: "try-to-swim-away" },
        { text: "Accept what comes", next: 5, path: "accept" }
      ]
    };
    return choices[chapter] || [];
  },
  summary: {
    born: "6 months ago (hatchery)",
    cause: "Hypothermic shock then live processing",
    timeToMeath: "25-50 minutes in ice water, conscious",
    purpose: "25 grams of shrimp meat",
    othersLikeYou: "630 Billion",
    othersText: "Others like you in 2022"
  }
},
salmon: {
  totalChapters: 4,
  getBackgroundImage: (chapter) => {
    const images = {
      0: '/media/2025/12/atlantic-salmon-3.jpg',
      1: '/media/2025/12/atlantic-salmon-1.jpg',
      2: '/media/2025/12/atlantic-salmon-2.webp',
      3: '/media/2025/12/atlantic-salmon-3.jpg',
      4: '/media/2025/12/atlantic-salmon-4.jpg'
    };
    return images[chapter];
  },
  getText: (chapter, paths) => {
    const texts = {
      1: "Born in a hatchery, raised in a sea cage. You swim in circles—always circles. The cage is 50 meters across. You share it with 200,000 other salmon. You bump into the net constantly. Sometimes you see the open ocean through the mesh. Wild fish swim past, free. You cannot follow. Sea lice attach to your skin, feeding on your mucus and blood.",
      2: "Pellets rain down from above. You fight for them. These pellets contain other fish. Anchoveta, herring, mackerel. Ground into meal. Over your 18-month life, you will consume feed made from approximately 450 wild fish. Small fish, caught by purse seine, suffocated on deck, ground into paste, processed into feed, eaten by you, so you can be eaten by humans. Each meal is a multiplication of death.",
      3: paths.includes('swim-against-net')
        ? "You swim hard against the net, again and again. Your instinct tells you there should be open water—somewhere. Your wild ancestors would have migrated thousands of miles. But you hit mesh. Always mesh. Your snout becomes raw from repeated impact. Other salmon watch, then try the same thing. It never works. The net has no gaps. You've reached market size."
        : "You recognize the futility. The net is everywhere. Wild salmon migrate thousands of miles—you swim in a 50-meter circle. There's nothing to fight. You've reached market size.",
      4: paths.includes('resist-the-pump')
        ? "The pump activates. You feel the suction pulling you toward the tube. You swim in the opposite direction with all your strength. For ten seconds, you hold your position. Your muscles scream. Then fatigue wins. You're pulled into the tube with hundreds of others, slammed against plastic walls. You emerge in a chamber. In some countries, there's electrical stunning. Brief shock. Consciousness fades. In others, there's no stunning—just a blade across your gills while you're conscious. Blood pours out. It takes minutes."
        : "You've reached market size. One morning, a pump activates. A powerful suction pulls you through a tube with hundreds of others. You're slammed against plastic walls. You emerge in a chamber. In some countries, there's electrical stunning before slaughter. Brief shock. Consciousness fades. In others, there's no stunning—just a blade across your gills while you're conscious. Blood pours out. It takes minutes."
    };
    return texts[chapter] || "";
  },
  getTitle: (chapter) => {
    return ["WELCOME", "CHAPTER 1: THE CAGE", "CHAPTER 2: FEEDING TIME", "CHAPTER 3: THE REALIZATION", "CHAPTER 4: THE SLAUGHTER"][chapter] || "";
  },
  getBackground: (chapter) => {
    return ["from-slate-600 via-slate-700 to-slate-800", "from-slate-600 via-slate-700 to-slate-800", "from-brown-700 via-orange-800 to-red-900", "from-slate-700 via-gray-700 to-gray-800", "from-gray-600 via-gray-700 to-gray-900"][chapter] || "from-black to-gray-900";
  },
  getCallout: (chapter) => {
    const callouts = {
      1: { 
        title: "What are conditions like in salmon sea cages?", 
        content: "Sea cages for salmon farming can hold 150,000-200,000 fish in a single enclosure. Stocking densities can exceed 25 kg of fish per cubic meter—roughly equivalent to a bathtub filled with 25 one-kilogram salmon. Fish constantly bump into nets and each other. Parasites like sea lice are endemic, feeding on fish mucus, skin, and blood. Approximately 2-3 billion farmed salmon were killed in 2022, the vast majority raised in these intensive conditions." 
      },
      2: { 
        title: "How much wild fish does it take to farm salmon?", 
        content: "It takes approximately 3-5 kg of wild-caught fish to produce 1 kg of farmed salmon. A typical 4 kg market-size salmon will have consumed feed made from roughly 450 individual wild fish—mostly small species like anchoveta, herring, and sardines. These wild fish are caught in their billions, suffocated, and ground into fishmeal. Salmon farming doesn't reduce fishing pressure; it multiplies it. About 50% of all wild-caught fish globally are rendered into fishmeal and fish oil, much of it to feed farmed fish." 
      },
      3: { 
        title: "Do farmed salmon try to escape?", 
        content: "Farmed salmon frequently bump into nets and exhibit behaviors suggesting they would migrate if able. Wild Atlantic salmon can navigate thousands of miles using Earth's magnetic field, swimming from rivers to the ocean and back. Farmed salmon retain these instincts but can never act on them. Escapes from damaged cages show that farmed salmon will immediately swim away if given the opportunity, though they often cannot survive in the wild due to their dependence on feed pellets." 
      },
      4: { 
        title: "How are farmed salmon killed and do welfare standards exist?", 
        content: "Slaughter methods for farmed salmon vary widely. Norway and Iceland require electrical stunning before slaughter, which renders fish unconscious within seconds. However, most other countries have no such requirements. In many facilities, fish are killed without stunning—often by cutting their gills while fully conscious, causing them to bleed out over several minutes. Of 19 top fishing and aquaculture nations analyzed by researchers, only a handful have any welfare regulations covering farmed fish slaughter, and enforcement is inconsistent." 
      }
    };
    return callouts[chapter];
  },
  getChoices: (chapter) => {
    const choices = {
      0: [{ text: "Begin your journey", next: 1 }],
      1: [{ text: "Continue your story", next: 2 }],
      2: [{ text: "Continue", next: 3 }],
      3: [
        { text: "Try swimming against the net repeatedly", next: 4, path: "swim-against-net" },
        { text: "Accept the confinement", next: 4, path: "accept-cage" }
      ],
      4: [
        { text: "Resist the pump suction", next: 5, path: "resist-the-pump" },
        { text: "Let it take you", next: 5, path: "accept-fate" }
      ]
    };
    return choices[chapter] || [];
  },
  summary: {
    born: "18 months ago (hatchery)",
    cause: "Electrical stunning or live gill cutting",
    timeToMeath: "Seconds if stunned, minutes if not",
    purpose: "4 kg of salmon fillet",
    othersLikeYou: "3 Billion",
    othersText: "Atlantic salmon farmed in 2022",
    multiplier: "450 wild fish consumed to create you"
  }
},
 mussel: {
  totalChapters: 4,
  getBackgroundImage: (chapter) => {
    const images = {
      0: '/media/2025/12/bluemussel-1.jpg',
      1: '/media/2025/12/bluemussel-1.jpg',
      2: '/media/2025/12/bluemussel-3.webp',
      3: '/media/2025/12/bluemussel-4.jpg',
      4: '/media/2025/12/bluemussel-1.jpg'
    };
    return images[chapter];
  },
  getText: (chapter, paths) => {
    const texts = {
      1: "You attach yourself to a rope suspended in clean ocean water. You filter feed—tiny organisms pass through you. This is peaceful. You don't move much. You don't think much. Do you think at all? You have a simple nervous system. You have a heart—it beats faster when predators approach. Researchers measured this. You respond to threats. Does that mean you feel fear?",
      2: "A starfish approaches. Your sensors detect it. Your heart rate increases—scientists measured this with electrodes. You produce extra byssal threads, anchoring yourself more firmly. This is a defensive behavior. The starfish moves on. Your heart rate returns to normal. Did you just experience fear? Or was that merely an automated response? No one knows. But the behavior happened.",
      3: paths.includes('produce-more-threads')
        ? "You sense disturbance in the water. You produce more byssal threads—stronger, thicker. You anchor yourself as firmly as possible. But hands pull the rope from the water anyway. The threads snap. All that extra anchoring made no difference. You're torn away, dumped into a bucket with thousands of others. Then: transport. Hours in a truck. Then: cleaning. Brushing, sorting, rinsing. Are you stressed? You have no way to express it. No face to show pain. No voice to scream. Finally: the pot."
        : "Hands pull the rope from the water. You're torn from your anchor—the byssal threads you spent months producing, ripped away. You're dumped into a bucket with thousands of others. Then: transport. Hours in a truck. Then: cleaning. Brushing, sorting, rinsing. Are you stressed? You have no way to express it. No face to show pain. No voice to scream. Finally: the pot.",
      4: paths.includes('close-shell-tight')
        ? "As the water heats, you sense danger. You close your shell as tight as your muscles allow. For a moment, this keeps the heat out. But the water is boiling. The heat penetrates. Your muscles spasm involuntarily—the shell opens despite your effort. If you're sentient, this is agony beyond description. If you're not, you feel nothing. But we don't know which it is. We've done this to you anyway. To 700 billion of you, in 2022 alone."
        : "Boiling water. If you're sentient, this is agony beyond description. Every nerve, if you have nerves that can feel pain, firing at once. Your shell opens from the heat—an involuntary muscular response. Or is it you, trying to escape? If you're not sentient, you feel nothing. Just chemistry—proteins denaturing, cellular structures breaking down. No experience. No suffering. But we don't know which it is. And we've done this to you anyway. To 700 billion of you, in 2022 alone."
    };
    return texts[chapter] || "";
  },
  getTitle: (chapter) => {
    return ["WELCOME", "CHAPTER 1: THE ROPE", "CHAPTER 2: THE PREDATOR", "CHAPTER 3: THE HARVEST", "CHAPTER 4: THE POT"][chapter] || "";
  },
  getBackground: (chapter) => {
    return ["from-blue-800 via-indigo-800 to-blue-900", "from-blue-800 via-indigo-800 to-blue-900", "from-purple-800 via-indigo-900 to-black", "from-gray-600 via-gray-700 to-gray-900", "from-orange-600 via-red-600 to-red-900"][chapter] || "from-black to-gray-900";
  },
  getCallout: (chapter) => {
    const callouts = {
      1: { 
        title: "Can mussels feel pain or experience suffering?", 
        content: "The question of bivalve sentience—whether creatures like mussels can feel pain or suffer—remains unresolved. They have simple nervous systems without centralized brains, but they do have ganglia (nerve clusters) and demonstrate responses to harmful stimuli. They show escape behaviors, predator responses, and even possible learning. A 2022 study found mussels can learn to recognize and fear specific parasites. However, we lack definitive evidence of subjective experience. Approximately 700 billion molluscs were killed for food in 2022, and we still don't know if they suffered." 
      },
      2: { 
        title: "What evidence exists for awareness in bivalves?", 
        content: "While we cannot definitively prove consciousness in mussels, several lines of evidence suggest some form of awareness. Queen scallops show increased heart rate and activity when exposed to predator cues—a physiological stress response. Mussels produce more byssal threads (anchor fibers) in the presence of predators, suggesting threat detection. Some bivalves can learn to associate certain stimuli with danger. These behaviors indicate more than simple reflexes—they suggest some capacity to perceive, assess, and respond to their environment. But whether this constitutes subjective suffering remains unknown." 
      },
      3: { 
        title: "How are mussels and other bivalves killed?", 
        content: "Mussels and other bivalves are typically sold alive and killed by the consumer. The standard method is boiling them alive. There are no welfare requirements for their slaughter in any country. No stunning. No consideration for potential suffering. If they are capable of experiencing pain, this is among the cruelest killing methods imaginable—every nerve ending exposed to extreme heat simultaneously. If they are not capable of experiencing pain, then no harm is done. But we proceed with certainty about something we fundamentally do not understand." 
      },
      4: { 
        title: "Should we apply the precautionary principle to bivalves?", 
        content: "The precautionary principle suggests that when an action might cause severe harm and we lack scientific consensus, we should err on the side of caution. We kill 700 billion molluscs annually, boiling most of them alive. Evidence of their sentience is ambiguous but not absent. They respond to threats, show physiological stress reactions, and may be capable of learning. Given the astronomical numbers involved and the severity of potential suffering, should we continue killing them in ways that would be unthinkable if applied to creatures whose sentience we are more certain about?" 
      }
    };
    return callouts[chapter];
  },
  getChoices: (chapter) => {
    const choices = {
      0: [{ text: "Begin your journey", next: 1 }],
      1: [{ text: "Continue", next: 2 }],
      2: [{ text: "Continue", next: 3 }],
      3: [
        { text: "Produce more byssal threads to anchor tighter", next: 4, path: "produce-more-threads" },
        { text: "Remain as you are", next: 4, path: "remain" }
      ],
      4: [
        { text: "Try to keep your shell closed tight", next: 5, path: "close-shell-tight" },
        { text: "Experience what happens", next: 5, path: "experience" }
      ]
    };
    return choices[chapter] || [];
  },
  summary: {
    born: "1 year ago",
    cause: "Boiled alive",
    timeToMeath: "Unknown - do you experience time?",
    purpose: "10 grams of mussel meat",
    othersLikeYou: "700 Billion",
    othersText: "Molluscs killed in 2022",
    question: "We don't know if you suffered. Should we have taken that risk?"
  }
}
    };

    useEffect(() => {
      if (selectedSpecies && currentChapter >= 0 && currentChapter <= storyData[selectedSpecies].totalChapters) {
        setShowChoice(true);
      }
    }, [currentChapter, selectedSpecies]);

    useEffect(() => {
      if (showTimer && asphyxiationTime > 0 && !timerSkipped) {
        const timer = setTimeout(() => {
          setAsphyxiationTime(asphyxiationTime - 1);
        }, 1000);
        return () => clearTimeout(timer);
      } else if (showTimer && asphyxiationTime === 0) {
        setShowTimer(false);
        setTimerSkipped(false);
        setCurrentChapter(4);
        setShowChoice(true);
      } else if (timerSkipped) {
        setShowTimer(false);
        setCurrentChapter(4);
        setShowChoice(true);
        setTimerSkipped(false);
      }
    }, [asphyxiationTime, showTimer, timerSkipped]);

    const handleChoice = (nextChapter, path) => {
      const container = document.getElementById('fish-story-container');
      if (container) {
        container.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      
      if (path === true) {
        setShowTimer(true);
        setTimerSkipped(false);
        setShowChoice(false);
        return;
      } else if (path !== false && path !== undefined) {
        setUserPath([...userPath, path]);
      }
      
      setShowChoice(false);
      setShowCallout(false);
      setShowTimer(false);
      setCurrentChapter(nextChapter);
    };

    const handleSkipTimer = () => {
      const container = document.getElementById('fish-story-container');
      if (container) {
        container.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      setTimerSkipped(true);
    };

    const resetStory = () => {
      const container = document.getElementById('fish-story-container');
      if (container) {
        container.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      setSelectedSpecies(null);
      setCurrentChapter(0);
      setShowChoice(false);
      setUserPath([]);
      setShowCallout(false);
      setAsphyxiationTime(55);
      setShowTimer(false);
      setTimerSkipped(false);
    };

    const formatTime = (seconds) => {
      const mins = Math.floor(seconds / 60);
      const secs = seconds % 60;
      return mins + ':' + (secs < 10 ? '0' : '') + secs;
    };

    if (!selectedSpecies) {
      return (
        <div className="min-h-screen bg-gradient-to-b from-black via-gray-900 to-black text-white animate-gradient" style={{padding: '4rem 2rem'}}>
          <div className="max-w-4xl mx-auto space-y-12">
            <div className="text-center space-y-6">
              <h1 className="text-7xl font-black uppercase tracking-tight drop-shadow-2xl impact-font text-white">
                A TRILLION WAYS TO DIE
              </h1>
              <p className="text-2xl text-gray-300 font-bold">
                Choose whose life you will experience
              </p>
            </div>

            <div className="grid grid-cols-2 gap-6">
              {speciesOptions.map((species) => (
                <button
                  key={species.id}
                  onClick={() => {
                    const container = document.getElementById('fish-story-container');
                    if (container) {
                      container.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }
                    setSelectedSpecies(species.id);
                    setCurrentChapter(0);
                  }}
                  style={{
                    backgroundImage: species.image ? `url(${species.image})` : 'none',
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    minHeight: '16rem'
                  }}
                  className="relative overflow-hidden bg-gray-900 p-8 rounded-lg border-2 border-white/20 hover:border-white hover:shadow-xl transition-all duration-300 transform hover:scale-110 text-left group"
                >
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/80 to-black/60 group-hover:from-black/95 group-hover:via-black/75 transition-all duration-300"></div>
                  
                  <div className={`absolute inset-0 bg-gradient-to-br ${species.color} opacity-20 group-hover:opacity-40 transition-opacity duration-300`}></div>
                  
                  <div className="relative z-10 flex flex-col justify-end h-full">
                    <h3 className="text-3xl font-black mb-3 uppercase impact-font text-white group-hover:text-cyan-300 transition-colors duration-300">
                      {species.name}
                    </h3>
                    <p className="text-sm font-bold text-gray-400 mb-4 uppercase tracking-wider">
                      {species.subtitle}
                    </p>
                    <p className="text-base text-gray-200 leading-relaxed italic">
                      {species.description}
                    </p>
                  </div>
                </button>
              ))}
            </div>

            <div className="text-center text-sm text-gray-400 bg-black/60 p-6 rounded-lg backdrop-blur border border-gray-700">
              <p className="font-semibold text-gray-300 mb-2">All stories based on peer-reviewed research</p>
              <p className="text-xs">Mood, A. & Brooke, P. (2024). Animal Welfare, 33, e6, 1-19.</p>
            </div>
          </div>
        </div>
      );
    }

    const currentStory = storyData[selectedSpecies];
    const totalChapters = currentStory.totalChapters;
    const progress = (currentChapter / (totalChapters + 1)) * 100;
    const selectedSpeciesInfo = speciesOptions.find(s => s.id === selectedSpecies);

    // Welcome screen (chapter 0)
    if (currentChapter === 0) {
      return (
        <div 
          className="min-h-screen bg-gradient-to-b from-black via-gray-900 to-black text-white relative overflow-hidden"
          style={{padding: '4rem 2rem'}}
        >
          <div 
            className="absolute inset-0 animate-zoom"
            style={{
              backgroundImage: currentStory.getBackgroundImage(0) ? `url(${currentStory.getBackgroundImage(0)})` : 'none',
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }}
          ></div>
          <div className="absolute inset-0 bg-black/70"></div>

          <div className="relative z-10 max-w-3xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-5xl font-black tracking-wider uppercase drop-shadow-lg impact-font text-white mb-4" style={{textShadow: '2px 2px 4px rgba(0,0,0,0.8)'}}>
                YOU ARE: {selectedSpeciesInfo.name.toUpperCase()}
              </h2>
              <p className="text-xl text-gray-300 font-semibold italic">{selectedSpeciesInfo.welcomeInfo.scientificName}</p>
            </div>

            <div className="bg-black/60 backdrop-blur-md p-10 rounded-lg border-2 border-white/30 shadow-2xl space-y-6 mb-8">
              <div>
                <h3 className="text-lg font-black text-cyan-300 mb-2 uppercase tracking-wide">Habitat</h3>
                <p className="text-gray-200 leading-relaxed">{selectedSpeciesInfo.welcomeInfo.habitat}</p>
              </div>
              
              <div>
                <h3 className="text-lg font-black text-cyan-300 mb-2 uppercase tracking-wide">Lifespan</h3>
                <p className="text-gray-200 leading-relaxed">{selectedSpeciesInfo.welcomeInfo.lifespan}</p>
              </div>
              
              <div>
                <h3 className="text-lg font-black text-cyan-300 mb-2 uppercase tracking-wide">Size</h3>
                <p className="text-gray-200 leading-relaxed">{selectedSpeciesInfo.welcomeInfo.size}</p>
              </div>
              
              <div className="border-t border-gray-600 pt-6">
                <h3 className="text-lg font-black text-cyan-300 mb-3 uppercase tracking-wide">About This Species</h3>
                <p className="text-gray-200 leading-relaxed text-lg">{selectedSpeciesInfo.welcomeInfo.facts}</p>
              </div>
            </div>

            <div className="bg-gradient-to-r from-red-900/40 to-orange-900/40 border-2 border-red-500/50 rounded-lg p-6 mb-8 backdrop-blur-md">
              <p className="text-white text-center text-lg font-semibold leading-relaxed">
                This interactive story will take you through the lived experience of this animal—from their perspective. Some choices will be offered. Most will make no difference. This is based on peer-reviewed research into commercial fishing and aquaculture practices.
              </p>
            </div>

            {showChoice && (
              <div className="space-y-4">
                {currentStory.getChoices(0).map((choice, i) => (
                  <button
                    key={i}
                    onClick={() => handleChoice(choice.next, choice.path)}
                    className="w-full bg-gradient-to-r from-cyan-600/20 to-blue-600/20 hover:from-cyan-500/40 hover:to-blue-500/40 border-2 border-cyan-500/50 hover:border-cyan-400 text-white py-5 px-8 rounded-lg text-xl font-black uppercase tracking-wide transition transform hover:scale-105 backdrop-blur-sm shadow-lg impact-font"
                  >
                    {choice.text}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      );
    }

    if (currentChapter === totalChapters + 1) {
      const summary = currentStory.summary;
      return (
        <div className="min-h-screen bg-gradient-to-b from-black via-gray-900 to-black text-white" style={{padding: '4rem 2rem'}}>
          <div className="fixed top-0 left-0 right-0 h-2 bg-gray-800 z-50">
            <div className="h-full bg-red-500 transition-all duration-500" style={{ width: '100%' }}></div>
          </div>

          <div className="max-w-3xl mx-auto">
            <div className="text-center border-t-4 border-b-4 border-red-600 py-12 bg-black/60 backdrop-blur rounded-lg shadow-2xl">
              <h1 className="text-5xl font-black mb-12 tracking-tight uppercase text-red-500 impact-font">
                YOUR LIFE SUMMARY
              </h1>
              
              <div className="space-y-6 text-left px-8">
                <div className="flex justify-between border-b border-gray-700 pb-3 text-lg">
                  <span className="text-gray-400 font-semibold">Born:</span>
                  <span className="font-bold">{summary.born}</span>
                </div>
                
                <div className="flex justify-between border-b border-gray-700 pb-3 text-lg">
                  <span className="text-gray-400 font-semibold">Died:</span>
                  <span className="font-bold">Today</span>
                </div>
                
                <div className="flex justify-between border-b border-gray-700 pb-3 text-lg">
                  <span className="text-gray-400 font-semibold">Cause of Death:</span>
                  <span className="font-bold">{summary.cause}</span>
                </div>
                
                <div className="flex justify-between border-b border-gray-700 pb-3 text-lg">
                  <span className="text-gray-400 font-semibold">Time to Death:</span>
                  <span className="font-bold">{summary.timeToMeath}</span>
                </div>
                
                <div className="flex justify-between border-b border-gray-700 pb-3 text-lg">
                  <span className="text-gray-400 font-semibold">Your Purpose:</span>
                  <span className="font-bold">{summary.purpose}</span>
                </div>
                
                {summary.multiplier && (
                  <div className="flex justify-between border-b border-gray-700 pb-3 text-lg">
                    <span className="text-gray-400 font-semibold">Wild Fish Consumed:</span>
                    <span className="font-bold text-red-400">{summary.multiplier}</span>
                  </div>
                )}
                
                {summary.question && (
                  <div className="p-6 bg-purple-900/30 border-2 border-purple-600 rounded-lg mt-6">
                    <p className="text-lg font-bold text-purple-300">{summary.question}</p>
                  </div>
                )}
                
                <div className="mt-12 p-8 bg-gradient-to-br from-red-900/40 to-red-950/60 border-2 border-red-600 rounded-lg shadow-xl">
                  <div className="text-center mb-6">
                    <div className="text-6xl font-black text-red-400 mb-2 impact-font">
                      {summary.othersLikeYou}
                    </div>
                    <div className="text-sm text-gray-300 mt-3 font-semibold uppercase tracking-wide">
                      {summary.othersText}
                    </div>
                  </div>
                  
                  <div className="text-base text-center text-gray-300 mt-6 leading-relaxed font-semibold">
                    You were number {fishId.toLocaleString()}.
                  </div>
                </div>
                
                <div className="mt-12 space-y-4">
                  <button 
                    onClick={resetStory}
                    className="w-full bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white py-4 px-8 rounded-lg text-xl font-black uppercase tracking-wide transition transform hover:scale-105 shadow-lg impact-font"
                  >
                    Try Another Life
                  </button>
                  
                  <div className="text-center text-sm text-gray-400 mt-8 bg-black/40 p-6 rounded-lg">
                    <p className="mb-3 font-semibold text-gray-300">This story is based on peer-reviewed research</p>
                    <p className="text-xs leading-relaxed">Mood, A. & Brooke, P. (2024). Animal Welfare, 33, e6, 1-19.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      );
    }

    const text = currentStory.getText(currentChapter, userPath);
    const title = currentStory.getTitle(currentChapter);
    const background = currentStory.getBackground(currentChapter);
    const backgroundImage = currentStory.getBackgroundImage ? currentStory.getBackgroundImage(currentChapter) : null;
    const callout = currentStory.getCallout(currentChapter);
    const choices = currentStory.getChoices(currentChapter);

    return (
      <div 
        className={`min-h-screen bg-gradient-to-b ${background} text-white relative overflow-hidden transition-all duration-1000 animate-gradient`}
        style={{
          padding: '4rem 2rem'
        }}
      >
        <div 
          className="absolute inset-0 animate-zoom"
          style={{
            backgroundImage: backgroundImage ? `url(${backgroundImage})` : 'none',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        ></div>
        <div className="absolute inset-0 bg-black/60"></div>
        
        <div className="fixed top-0 left-0 right-0 h-2 bg-gray-900 z-50">
          <div 
            className="h-full bg-gradient-to-r from-cyan-500 via-blue-500 to-red-500 transition-all duration-500" 
            style={{ width: `${progress}%` }}
          ></div>
        </div>

        <div className="absolute inset-0 opacity-30 pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-3 h-3 bg-white rounded-full animate-float"></div>
          <div className="absolute top-1/3 right-1/3 w-2 h-2 bg-white rounded-full animate-float-delay-1"></div>
          <div className="absolute bottom-1/4 left-1/2 w-3 h-3 bg-white rounded-full animate-float-delay-2"></div>
          <div className="absolute top-1/2 right-1/4 w-2 h-2 bg-white rounded-full animate-float-delay-3"></div>
          <div className="absolute top-2/3 left-1/3 w-2 h-2 bg-white rounded-full animate-float"></div>
          <div className="absolute bottom-1/3 right-1/2 w-3 h-3 bg-white rounded-full animate-float-delay-1"></div>
        </div>

        <div className="relative z-10 max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-5xl font-black tracking-wider uppercase drop-shadow-lg impact-font text-white" style={{textShadow: '2px 2px 4px rgba(0,0,0,0.8)'}}>
              {title}
            </h2>
          </div>

          {showTimer && (
            <div className="text-center space-y-6 mb-12 animate-pulse-slow bg-black/60 backdrop-blur-md p-8 rounded-lg border-2 border-red-500/50 shadow-2xl">
              <div className="text-7xl font-black text-red-400 drop-shadow-lg impact-font">
                {formatTime(asphyxiationTime)}
              </div>
              <p className="text-lg text-gray-200 font-semibold">Time remaining until unconsciousness</p>
              <button
                onClick={handleSkipTimer}
                className="mt-4 bg-gray-800/90 hover:bg-gray-700 border-2 border-gray-600 hover:border-gray-500 text-white py-3 px-8 rounded-lg text-lg font-black uppercase tracking-wide transition transform hover:scale-105 backdrop-blur shadow-lg impact-font"
              >
                Skip Ahead
              </button>
            </div>
          )}

          <div className="bg-black/40 backdrop-blur-md p-10 rounded-lg border-2 border-white/20 shadow-2xl animate-fadeIn mb-8">
            <p className="text-2xl leading-relaxed font-medium text-gray-100">
              {text}
            </p>
          </div>

          {callout && showChoice && !showTimer && (
            <div className="mb-8 p-6 bg-black/60 border-2 border-white rounded-lg backdrop-blur-md shadow-2xl">
              <button 
                onClick={() => setShowCallout(!showCallout)}
                className="w-full flex items-center justify-between text-left group"
              >
                <h3 className="text-xl font-black flex items-center gap-3 uppercase tracking-wide group-hover:text-cyan-300 transition impact-font text-cyan-200" style={{textShadow: '1px 1px 2px rgba(0,0,0,0.8)'}}>
                  <AlertCircle className="w-6 h-6" />
                  {callout.title}
                </h3>
                <span className="text-sm text-gray-300 font-bold uppercase tracking-wide">
                  {showCallout ? 'Hide' : 'Show'}
                </span>
              </button>
              
              {showCallout && (
                <p className="mt-6 text-base text-gray-200 leading-relaxed font-medium border-t border-gray-700 pt-4">
                  {callout.content}
                </p>
              )}
            </div>
          )}

          {showChoice && !showTimer && (
            <div className="space-y-4 mb-12">
              {choices.map((choice, i) => (
                <button
                  key={i}
                  onClick={() => handleChoice(choice.next, choice.path || choice.timer)}
                  className="w-full bg-gradient-to-r from-cyan-600/20 to-blue-600/20 hover:from-cyan-500/40 hover:to-blue-500/40 border-2 border-cyan-500/50 hover:border-cyan-400 text-white py-5 px-8 rounded-lg text-xl font-black uppercase tracking-wide transition transform hover:scale-105 backdrop-blur-sm shadow-lg impact-font"
                >
                  {choice.text}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  ReactDOM.render(<FishStory />, document.getElementById('fish-story-container'));
