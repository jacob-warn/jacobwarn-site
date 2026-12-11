/* 'A trillion ways to die' - the words of the interactive story.
   Edit the story here; src/scripts/fish-story.js plays it and the page is src/pages/a-trillion-ways-to-die.astro.

   Each species has a welcome screen, chapters and a summary.
   - A chapter's `text` is what everyone reads. `variants` swap it for a different text when the reader
     made a particular choice in the chapter before (keyed by that choice's `path`).
   - A choice with `timer: true` shows the countdown before moving on.
   - Every `fact` should list its `sources`. */

export type Source = { label: string; url: string };
export type Chapter = {
  title: string;
  image: string;
  text: string;
  variants?: Record<string, string>;
  fact: { question: string; answer: string; sources: Source[] };
  choices: { label: string; path?: string; timer?: boolean }[];
};
export type Species = {
  id: string; name: string; kind: string; teaser: string; image: string; latin: string;
  about: [string, string][]; facts: string; chapters: Chapter[];
  summary: { rows: [string, string][]; count: string; countLabel: string; question?: string };
};

export const STORY_INTRO = "This interactive story will take you through the lived experience of this animal - from their perspective. Some choices will be offered. Most will make no difference. This is based on peer-reviewed research into commercial fishing and aquaculture practices.";

export const TIMER = { seconds: 55, caption: 'Time remaining until unconsciousness', skip: 'Skip ahead' };

export const CREDIT = 'All stories based on peer-reviewed research. Mood, A. & Brooke, P. (2024). Animal Welfare, 33, e6, 1-19.';

// The buttons and headings around the story.
export const UI = {
  pickTitle: 'Choose whose life you will experience',
  pickLede: '',
  begin: 'Begin your journey',
  ask: '',
  summaryTitle: 'Your life summary',
  again: 'Try another life',
  after: '',
};

const species: Species[] = [
  {
    "id": "anchoveta",
    "name": "Anchoveta",
    "kind": "Peruvian Anchovy",
    "teaser": "You are silver and small. You have swum these waters for eight months, never alone, always surrounded by millions like you.",
    "image": "/media/2025/12/anchoveta-1.jpg",
    "latin": "Engraulis ringens",
    "about": [
      [
        "Habitat",
        "Eastern Pacific Ocean, primarily off the coast of Peru and Chile"
      ],
      [
        "Lifespan",
        "Typically 2-3 years in the wild"
      ],
      [
        "Size",
        "Up to 20 cm (8 inches) in length"
      ]
    ],
    "facts": "Anchoveta are small schooling fish that form the foundation of one of the world's largest fisheries. They feed on plankton and are themselves food for larger fish, marine mammals, and seabirds. Their populations can number in the trillions, making them one of the most abundant fish species on Earth.",
    "chapters": [
      {
        "title": "The school",
        "image": "/media/2025/12/anchoveta-1.jpg",
        "text": "Off the coast of Peru, you swim in a massive school. Millions of silver bodies move as one through the cool Pacific waters. You've been doing this for 8 months since hatching. The water is rich with plankton. You feel safe in the multitude. Suddenly, the water grows darker above you. Shadows ripple across the school. Something is wrong.",
        "fact": {
          "question": "How large are anchoveta schools?",
          "answer": "Anchoveta swim in massive aggregations that can contain millions or even billions of individuals. These schools are so large they can be detected from space. Together, anchoveta comprise 28% of all wild-caught fish globally - approximately 450 billion fish are caught annually between 2000-2019. Their sheer abundance makes them the backbone of the global fishmeal industry.",
          "sources": []
        },
        "choices": [
          {
            "label": "Swim deeper with some others",
            "path": "escape-attempt"
          },
          {
            "label": "Stay with the main school",
            "path": "stay"
          }
        ]
      },
      {
        "title": "The purse seine",
        "image": "/media/2025/12/sea-1.jpg",
        "text": "Before you can react, walls of net surround you on all sides. The boat has encircled the entire school - a purse seine net, closing from below. The school erupts in panic - millions thrashing at once. The net tightens. Bodies press against you from every direction. You try to swim but there's nowhere to go. The compression is unbearable. You cannot breathe properly. You cannot move.",
        "variants": {
          "escape-attempt": "You dive deeper, away from the shadow. Fifty metres down, you think you've found safety in the darker waters. But the net is already beneath you - it's a purse seine, shaped like a giant bowl. The bottom closes like a drawstring purse, trapping everything inside. Walls of mesh surround you on all sides. The school compresses as the net winches upward. Panic spreads like electricity. You're crushed against thousands of bodies. You cannot breathe properly. You cannot move."
        },
        "fact": {
          "question": "What is purse seine fishing and how does it work?",
          "answer": "A purse seine is a massive wall of netting that encircles an entire school of fish. The net can be over a kilometer long and 200 metres deep. Once the school is surrounded, a cable at the bottom is pulled tight like a drawstring purse, trapping everything inside. A single haul can capture 500+ tonnes of fish - approximately 50 million individual anchoveta in one net. There is no escape once the net closes.",
          "sources": []
        },
        "choices": [
          {
            "label": "Try to find an opening",
            "path": "struggle"
          },
          {
            "label": "Conserve energy",
            "path": "conserve"
          }
        ]
      },
      {
        "title": "The deck",
        "image": "/media/2025/12/anchoveta-2.jpg",
        "text": "You go still, conserving oxygen as the net rises. It makes no difference. You break the surface. AIR. Your gills burn. You gasp, but there is nothing to breathe. You're dumped onto the metal deck with millions of others. The sunlight is blinding. The metal is cold. You try to move, but your body is failing. Around you, millions flap in slow motion. You remain conscious. This will take time.",
        "variants": {
          "struggle": "Your tail finds a gap - a small opening where net panels meet. You push through with all your strength, scraping against the rough twine. For a moment, you're through! Open water! But the net is still rising. Ten seconds later, you're swept up in another section. The net is enormous - escape was always an illusion. Suddenly, you break the surface. AIR. Your gills burn. You gasp, but there is nothing to breathe. You're dumped onto the metal deck with millions of others. Bodies rain down around you - a writhing, suffocating mass. You flap helplessly. Each movement is agony. Time stretches. Minutes feel like hours. You remain conscious as your organs begin to fail."
        },
        "fact": {
          "question": "How long does it take for fish to die from asphyxiation?",
          "answer": "Fish removed from water die from asphyxiation, but it is not instantaneous. Research shows it can take 25-65 minutes for fish to lose consciousness, depending on the species and conditions. During this entire time, the fish remain aware and responsive to stimuli. There is no stunning, no intervention to reduce suffering. They experience the full duration of oxygen deprivation until their organs fail.",
          "sources": []
        },
        "choices": [
          {
            "label": "Experience the timeline",
            "timer": true
          },
          {
            "label": "Skip ahead"
          }
        ]
      },
      {
        "title": "The end",
        "image": "/media/2025/12/sea-1.jpg",
        "text": "Consciousness fades. Your body, along with millions of others, is scooped into a mechanical chute. You're ground into paste - bones, organs, everything. You become part of 500 tonnes of fishmeal. You never made it to a human plate. You will become feed for a salmon farm in Norway. Or perhaps chicken feed in Thailand. Or pig feed in China.",
        "fact": {
          "question": "What is the fishmeal industry?",
          "answer": "Approximately 450 billion wild fish are ground into fishmeal and fish oil each year. These fish - mostly small species like anchoveta, herring, and sardines - are not eaten by humans. Instead, they become feed for farmed fish, chickens, pigs, and pets. It takes 3-5 kg of wild fish to produce just 1 kg of farmed salmon. This creates a massive amplification of death: wild fish are killed by the hundreds of billions to raise other animals for human consumption.",
          "sources": []
        },
        "choices": [
          {
            "label": "See your final summary"
          }
        ]
      }
    ],
    "summary": {
      "rows": [
        [
          "Born",
          "8 months ago"
        ],
        [
          "Died",
          "Today"
        ],
        [
          "Cause of death",
          "Asphyxiation then Industrial Reduction"
        ],
        [
          "Time to death",
          "55 minutes of conscious suffocation"
        ],
        [
          "Your purpose",
          "0.0002 kg of fishmeal"
        ]
      ],
      "count": "450 Billion",
      "countLabel": "Others like you annually (2000-2019)"
    }
  },
  {
    "id": "shrimp",
    "name": "Whiteleg Shrimp",
    "kind": "Farmed Crustacean",
    "teaser": "You were born in concrete. The ocean is a memory you never had. This tank is the only world you know.",
    "image": "/media/2025/12/whitelegshrimp-2.jpg",
    "latin": "Litopenaeus vannamei",
    "about": [
      [
        "Habitat",
        "Originally native to the Pacific coast of Central and South America, now farmed globally"
      ],
      [
        "Lifespan",
        "Up to 2 years in the wild; 4-6 months in farms"
      ],
      [
        "Size",
        "Can grow up to 23 cm (9 inches) in length"
      ]
    ],
    "facts": "Whiteleg shrimp are one of the most commonly farmed crustaceans in the world. They have complex behaviours including social hierarchies, memory, and pain responses. In the wild, they migrate between estuaries and the ocean, but in farms they live their entire lives in crowded tanks or ponds.",
    "chapters": [
      {
        "title": "The hatchery",
        "image": "/media/2025/12/whitelegshrimp-2.jpg",
        "text": "You hatch in a concrete tank with millions of siblings. The water is warm but crowded. You've never seen the ocean. Machinery hums constantly. Lights are always on. This is the only world you know. You compete for the feed pellets that rain down twice daily. Some of your siblings don't survive the first week.",
        "fact": {
          "question": "How many shrimp are farmed each year?",
          "answer": "In 2022, approximately 630 billion farmed crustaceans were killed globally, the vast majority being shrimp and prawns. Shrimp farming is one of the largest aquaculture industries in the world, with intensive operations housing millions of individuals in relatively small spaces. The scale is almost incomprehensible - more than 1.7 billion shrimp are killed every single day.",
          "sources": []
        },
        "choices": [
          {
            "label": "Continue your story"
          }
        ]
      },
      {
        "title": "Your mother",
        "image": "/media/2025/12/whitelegshrimp-3.webp",
        "text": "Before you were born, your mother was captured from the wild. She was taken to a breeding facility. There, workers cut off one of her eyestalks - a practice called ablation. This hormonal manipulation made her produce more eggs, faster. She was disoriented, stressed, immunocompromised. She died after three breeding cycles, her body exhausted. You are one of thousands of her offspring, born from her suffering.",
        "fact": {
          "question": "What is eyestalk ablation and why is it done?",
          "answer": "Eyestalk ablation is the standard practice of cutting or burning off one or both eyestalks of female shrimp to manipulate their hormones and force them to reproduce faster and more frequently. The eyestalk contains a gland that regulates reproduction; removing it causes females to mature rapidly and spawn repeatedly. This practice affects hundreds of billions of breeding females globally and causes chronic stress, disorientation, immune suppression, and often premature death. It is done purely to maximise production efficiency.",
          "sources": []
        },
        "choices": [
          {
            "label": "Stay near the surface where oxygen is better",
            "path": "stay-near-surface"
          },
          {
            "label": "Stay deeper in the pond",
            "path": "stay-deep"
          }
        ]
      },
      {
        "title": "The grow-out pond",
        "image": "/media/2025/12/whitelegshrimp-2.jpg",
        "text": "You're in a massive outdoor pond with thousands of shrimp per square metre. The water is murky with waste. Disease spreads quickly. White spots appear on your shell - viral infection. Your immune system, weakened by stress, cannot fight it. But you've reached market size. Harvest day comes.",
        "variants": {
          "stay-near-surface": "You stay near the surface where oxygen is better. For weeks, this seems wise - you're healthier than those below. But when harvest comes, surface shrimp are caught first. The net sweeps through, and you're among the first scooped up. You were trying to survive, but you only made yourself more accessible. Harvest day comes. There is no escape."
        },
        "fact": {
          "question": "What are conditions like in shrimp farms?",
          "answer": "Intensive shrimp farming operations can stock 100-300 shrimp per square metre, creating extremely crowded conditions. Water quality deteriorates rapidly due to waste accumulation, and disease outbreaks are common - particularly white spot syndrome virus, which can kill up to 100% of a population within days. Mortality rates during the rearing period routinely exceed 40%. Survivors are weakened by chronic stress and poor water quality.",
          "sources": []
        },
        "choices": [
          {
            "label": "Try to swim away from the nets",
            "path": "try-to-swim-away"
          },
          {
            "label": "Accept what comes",
            "path": "accept"
          }
        ]
      },
      {
        "title": "The harvest",
        "image": "/media/2025/12/whitelegshrimp-1.webp",
        "text": "Nets sweep through the pond. You're scooped up with thousands of others, dumped into baskets. Suddenly - air. Your gills collapse. Then you're plunged into ice water. Hypothermic shock. Your metabolism slows but you're still alive, still conscious. The cold is everywhere. Minutes pass. Ten. Twenty. Some shrimp around you have stopped moving. You haven't. Then the processing line. You're still alive when the knife comes.",
        "variants": {
          "try-to-swim-away": "When the nets come, you swim frantically toward the far edge of the pond. For a moment, you think you've found a gap - a space where the net hasn't reached. You push through murky water, antennae searching. But the pond has walls. Concrete. There is no 'away.' The net reaches you ten seconds later. Suddenly - air. Your gills collapse. Then ice water. Hypothermic shock. The cold is everywhere. Minutes pass. You're still conscious. Then the processing line. You're still alive when the knife comes."
        },
        "fact": {
          "question": "How are farmed shrimp killed?",
          "answer": "The most common slaughter method for shrimp is immersion in ice slurry (ice water). Research shows this can take 5-50 minutes to induce death, during which shrimp remain conscious and responsive. Many are then processed - heads removed, shells pulled off, bodies split - while still alive. Decapod crustaceans like shrimp have nociceptors (pain receptors) and demonstrate clear pain-avoidance behaviours, yet no country has welfare regulations for their slaughter.",
          "sources": []
        },
        "choices": [
          {
            "label": "See your final summary"
          }
        ]
      }
    ],
    "summary": {
      "rows": [
        [
          "Born",
          "6 months ago (hatchery)"
        ],
        [
          "Died",
          "Today"
        ],
        [
          "Cause of death",
          "Hypothermic shock then live processing"
        ],
        [
          "Time to death",
          "25-50 minutes in ice water, conscious"
        ],
        [
          "Your purpose",
          "25 grams of shrimp meat"
        ]
      ],
      "count": "630 Billion",
      "countLabel": "Others like you in 2022"
    }
  },
  {
    "id": "salmon",
    "name": "Atlantic Salmon",
    "kind": "Farmed Fish",
    "teaser": "You swim in circles. Always circles. Through the mesh you see the open water. You cannot reach it.",
    "image": "/media/2025/12/atlantic-salmon-3.jpg",
    "latin": "Salmo salar",
    "about": [
      [
        "Habitat",
        "Native to the North Atlantic; farmed in coastal waters worldwide"
      ],
      [
        "Lifespan",
        "Up to 13 years in the wild; 18-24 months in farms"
      ],
      [
        "Size",
        "Can reach over 1 metre (3 feet) in length"
      ]
    ],
    "facts": "Atlantic salmon are anadromous fish - born in freshwater rivers, they migrate to the ocean to grow, then return to their birthplace to spawn. Wild salmon can navigate thousands of miles using Earth's magnetic field. Farmed salmon never experience this journey, spending their entire lives in sea cages.",
    "chapters": [
      {
        "title": "The cage",
        "image": "/media/2025/12/atlantic-salmon-1.jpg",
        "text": "Born in a hatchery, raised in a sea cage. You swim in circles - always circles. The cage is 50 metres across. You share it with 200,000 other salmon. You bump into the net constantly. Sometimes you see the open ocean through the mesh. Wild fish swim past, free. You cannot follow. Sea lice attach to your skin, feeding on your mucus and blood.",
        "fact": {
          "question": "What are conditions like in salmon sea cages?",
          "answer": "Sea cages for salmon farming can hold 150,000-200,000 fish in a single enclosure. Stocking densities can exceed 25 kg of fish per cubic metre - roughly equivalent to a bathtub filled with 25 one-kilogram salmon. Fish constantly bump into nets and each other. Parasites like sea lice are endemic, feeding on fish mucus, skin, and blood. Approximately 2-3 billion farmed salmon were killed in 2022, the vast majority raised in these intensive conditions.",
          "sources": []
        },
        "choices": [
          {
            "label": "Continue your story"
          }
        ]
      },
      {
        "title": "Feeding time",
        "image": "/media/2025/12/atlantic-salmon-2.webp",
        "text": "Pellets rain down from above. You fight for them. These pellets contain other fish. Anchoveta, herring, mackerel. Ground into meal. Over your 18-month life, you will consume feed made from approximately 450 wild fish. Small fish, caught by purse seine, suffocated on deck, ground into paste, processed into feed, eaten by you, so you can be eaten by humans. Each meal is a multiplication of death.",
        "fact": {
          "question": "How much wild fish does it take to farm salmon?",
          "answer": "It takes approximately 3-5 kg of wild-caught fish to produce 1 kg of farmed salmon. A typical 4 kg market-size salmon will have consumed feed made from roughly 450 individual wild fish - mostly small species like anchoveta, herring, and sardines. These wild fish are caught in their billions, suffocated, and ground into fishmeal. Salmon farming doesn't reduce fishing pressure; it multiplies it. About 50% of all wild-caught fish globally are rendered into fishmeal and fish oil, much of it to feed farmed fish.",
          "sources": []
        },
        "choices": [
          {
            "label": "Try swimming against the net repeatedly",
            "path": "swim-against-net"
          },
          {
            "label": "Accept the confinement",
            "path": "accept-cage"
          }
        ]
      },
      {
        "title": "The realisation",
        "image": "/media/2025/12/atlantic-salmon-3.jpg",
        "text": "You recognise the futility. The net is everywhere. Wild salmon migrate thousands of miles - you swim in a 50-metre circle. There's nothing to fight. You've reached market size.",
        "variants": {
          "swim-against-net": "You swim hard against the net, again and again. Your instinct tells you there should be open water - somewhere. Your wild ancestors would have migrated thousands of miles. But you hit mesh. Always mesh. Your snout becomes raw from repeated impact. Other salmon watch, then try the same thing. It never works. The net has no gaps. You've reached market size."
        },
        "fact": {
          "question": "Do farmed salmon try to escape?",
          "answer": "Farmed salmon frequently bump into nets and exhibit behaviours suggesting they would migrate if able. Wild Atlantic salmon can navigate thousands of miles using Earth's magnetic field, swimming from rivers to the ocean and back. Farmed salmon retain these instincts but can never act on them. Escapes from damaged cages show that farmed salmon will immediately swim away if given the opportunity, though they often cannot survive in the wild due to their dependence on feed pellets.",
          "sources": []
        },
        "choices": [
          {
            "label": "Resist the pump suction",
            "path": "resist-the-pump"
          },
          {
            "label": "Let it take you",
            "path": "accept-fate"
          }
        ]
      },
      {
        "title": "The slaughter",
        "image": "/media/2025/12/atlantic-salmon-4.jpg",
        "text": "You've reached market size. One morning, a pump activates. A powerful suction pulls you through a tube with hundreds of others. You're slammed against plastic walls. You emerge in a chamber. In some countries, there's electrical stunning before slaughter. Brief shock. Consciousness fades. In others, there's no stunning - just a blade across your gills while you're conscious. Blood pours out. It takes minutes.",
        "variants": {
          "resist-the-pump": "The pump activates. You feel the suction pulling you toward the tube. You swim in the opposite direction with all your strength. For ten seconds, you hold your position. Your muscles scream. Then fatigue wins. You're pulled into the tube with hundreds of others, slammed against plastic walls. You emerge in a chamber. In some countries, there's electrical stunning. Brief shock. Consciousness fades. In others, there's no stunning - just a blade across your gills while you're conscious. Blood pours out. It takes minutes."
        },
        "fact": {
          "question": "How are farmed salmon killed and do welfare standards exist?",
          "answer": "Slaughter methods for farmed salmon vary widely. Norway and Iceland require electrical stunning before slaughter, which renders fish unconscious within seconds. However, most other countries have no such requirements. In many facilities, fish are killed without stunning - often by cutting their gills while fully conscious, causing them to bleed out over several minutes. Of 19 top fishing and aquaculture nations analysed by researchers, only a handful have any welfare regulations covering farmed fish slaughter, and enforcement is inconsistent.",
          "sources": []
        },
        "choices": [
          {
            "label": "See your final summary"
          }
        ]
      }
    ],
    "summary": {
      "rows": [
        [
          "Born",
          "18 months ago (hatchery)"
        ],
        [
          "Died",
          "Today"
        ],
        [
          "Cause of death",
          "Electrical stunning or live gill cutting"
        ],
        [
          "Time to death",
          "Seconds if stunned, minutes if not"
        ],
        [
          "Your purpose",
          "4 kg of salmon fillet"
        ],
        [
          "Wild fish consumed",
          "450 wild fish consumed to create you"
        ]
      ],
      "count": "3 Billion",
      "countLabel": "Atlantic salmon farmed in 2022"
    }
  },
  {
    "id": "mussel",
    "name": "Blue Mussel",
    "kind": "Farmed Mollusc",
    "teaser": "You filter the water. You respond to threats. You may feel fear. Or you may feel nothing. No one knows.",
    "image": "/media/2025/12/bluemussel-1.jpg",
    "latin": "Mytilus edulis",
    "about": [
      [
        "Habitat",
        "Coastal waters of the North Atlantic, attached to rocks and substrates"
      ],
      [
        "Lifespan",
        "Can live up to 24 years in optimal conditions"
      ],
      [
        "Size",
        "Typically 5-10 cm (2-4 inches) in length"
      ]
    ],
    "facts": "Blue mussels are filter feeders that can process up to 15 litres of water per day. They have a simple nervous system but show responses to threats and environmental changes. Recent research suggests they may be capable of learning and memory, though their capacity for consciousness remains uncertain.",
    "chapters": [
      {
        "title": "The rope",
        "image": "/media/2025/12/bluemussel-1.jpg",
        "text": "You attach yourself to a rope suspended in clean ocean water. You filter feed - tiny organisms pass through you. This is peaceful. You don't move much. You don't think much. Do you think at all? You have a simple nervous system. You have a heart - it beats faster when predators approach. Researchers measured this. You respond to threats. Does that mean you feel fear?",
        "fact": {
          "question": "Can mussels feel pain or experience suffering?",
          "answer": "The question of bivalve sentience - whether creatures like mussels can feel pain or suffer - remains unresolved. They have simple nervous systems without centralized brains, but they do have ganglia (nerve clusters) and demonstrate responses to harmful stimuli. They show escape behaviours, predator responses, and even possible learning. A 2022 study found mussels can learn to recognise and fear specific parasites. However, we lack definitive evidence of subjective experience. Approximately 700 billion molluscs were killed for food in 2022, and we still don't know if they suffered.",
          "sources": []
        },
        "choices": [
          {
            "label": "Continue"
          }
        ]
      },
      {
        "title": "The predator",
        "image": "/media/2025/12/bluemussel-3.webp",
        "text": "A starfish approaches. Your sensors detect it. Your heart rate increases - scientists measured this with electrodes. You produce extra byssal threads, anchoring yourself more firmly. This is a defensive behaviour. The starfish moves on. Your heart rate returns to normal. Did you just experience fear? Or was that merely an automated response? No one knows. But the behaviour happened.",
        "fact": {
          "question": "What evidence exists for awareness in bivalves?",
          "answer": "While we cannot definitively prove consciousness in mussels, several lines of evidence suggest some form of awareness. Queen scallops show increased heart rate and activity when exposed to predator cues - a physiological stress response. Mussels produce more byssal threads (anchor fibres) in the presence of predators, suggesting threat detection. Some bivalves can learn to associate certain stimuli with danger. These behaviours indicate more than simple reflexes - they suggest some capacity to perceive, assess, and respond to their environment. But whether this constitutes subjective suffering remains unknown.",
          "sources": []
        },
        "choices": [
          {
            "label": "Produce more byssal threads to anchor tighter",
            "path": "produce-more-threads"
          },
          {
            "label": "Remain as you are",
            "path": "remain"
          }
        ]
      },
      {
        "title": "The harvest",
        "image": "/media/2025/12/bluemussel-4.jpg",
        "text": "Hands pull the rope from the water. You're torn from your anchor - the byssal threads you spent months producing, ripped away. You're dumped into a bucket with thousands of others. Then: transport. Hours in a truck. Then: cleaning. Brushing, sorting, rinsing. Are you stressed? You have no way to express it. No face to show pain. No voice to scream. Finally: the pot.",
        "variants": {
          "produce-more-threads": "You sense disturbance in the water. You produce more byssal threads - stronger, thicker. You anchor yourself as firmly as possible. But hands pull the rope from the water anyway. The threads snap. All that extra anchoring made no difference. You're torn away, dumped into a bucket with thousands of others. Then: transport. Hours in a truck. Then: cleaning. Brushing, sorting, rinsing. Are you stressed? You have no way to express it. No face to show pain. No voice to scream. Finally: the pot."
        },
        "fact": {
          "question": "How are mussels and other bivalves killed?",
          "answer": "Mussels and other bivalves are typically sold alive and killed by the consumer. The standard method is boiling them alive. There are no welfare requirements for their slaughter in any country. No stunning. No consideration for potential suffering. If they are capable of experiencing pain, this is among the cruelest killing methods imaginable - every nerve ending exposed to extreme heat simultaneously. If they are not capable of experiencing pain, then no harm is done. But we proceed with certainty about something we fundamentally do not understand.",
          "sources": []
        },
        "choices": [
          {
            "label": "Try to keep your shell closed tight",
            "path": "close-shell-tight"
          },
          {
            "label": "Experience what happens",
            "path": "experience"
          }
        ]
      },
      {
        "title": "The pot",
        "image": "/media/2025/12/bluemussel-1.jpg",
        "text": "Boiling water. If you're sentient, this is agony beyond description. Every nerve, if you have nerves that can feel pain, firing at once. Your shell opens from the heat - an involuntary muscular response. Or is it you, trying to escape? If you're not sentient, you feel nothing. Just chemistry - proteins denaturing, cellular structures breaking down. No experience. No suffering. But we don't know which it is. And we've done this to you anyway. To 700 billion of you, in 2022 alone.",
        "variants": {
          "close-shell-tight": "As the water heats, you sense danger. You close your shell as tight as your muscles allow. For a moment, this keeps the heat out. But the water is boiling. The heat penetrates. Your muscles spasm involuntarily - the shell opens despite your effort. If you're sentient, this is agony beyond description. If you're not, you feel nothing. But we don't know which it is. We've done this to you anyway. To 700 billion of you, in 2022 alone."
        },
        "fact": {
          "question": "Should we apply the precautionary principle to bivalves?",
          "answer": "The precautionary principle suggests that when an action might cause severe harm and we lack scientific consensus, we should err on the side of caution. We kill 700 billion molluscs annually, boiling most of them alive. Evidence of their sentience is ambiguous but not absent. They respond to threats, show physiological stress reactions, and may be capable of learning. Given the astronomical numbers involved and the severity of potential suffering, should we continue killing them in ways that would be unthinkable if applied to creatures whose sentience we are more certain about?",
          "sources": []
        },
        "choices": [
          {
            "label": "See your final summary"
          }
        ]
      }
    ],
    "summary": {
      "rows": [
        [
          "Born",
          "1 year ago"
        ],
        [
          "Died",
          "Today"
        ],
        [
          "Cause of death",
          "Boiled alive"
        ],
        [
          "Time to death",
          "Unknown - do you experience time?"
        ],
        [
          "Your purpose",
          "10 grams of mussel meat"
        ]
      ],
      "count": "700 Billion",
      "countLabel": "Molluscs killed in 2022",
      "question": "We don't know if you suffered. Should we have taken that risk?"
    }
  }
];

export default species;
