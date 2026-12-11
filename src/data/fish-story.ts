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

// 55 seconds, each standing for a minute: roughly how long the story's anchoveta stays conscious on deck.
export const TIMER = { seconds: 55, caption: 'Time remaining until unconsciousness. Each second here stands for a minute on deck.', skip: 'Skip ahead' };

export const CREDIT = 'Based on peer-reviewed research and the counts at Fishcount. Sources are under each fact.';

// The buttons and headings around the story.
export const UI = {
  pickTitle: 'Choose whose life you will experience',
  pickLede: '',
  begin: 'Begin your journey',
  ask: '',
  summaryTitle: 'Your life summary',
  again: 'Try another life',
  after: `<h3>So, what now?</h3>
<p>I won't pretend a story changes much on its own. But perhaps it changes something.</p>
<ul>
<li>Leave fish, shrimp and mussels off your plate. <a href="https://www.vegansociety.com/">The Vegan Society</a> has plenty of help to get started.</li>
<li>Back the people working on this: <a href="https://fishcount.org.uk/">Fishcount</a> (who did the counting), the <a href="https://www.shrimpwelfareproject.org/">Shrimp Welfare Project</a> and the <a href="https://ali.fish/">Aquatic Life Institute</a>.</li>
<li>Share this with one person who'll take it seriously.</li>
</ul>`,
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
          "answer": "Anchoveta swim in vast schools of millions of fish. Together, they make up about 28% of all wild-caught fish - roughly 450 billion animals a year, on average, between 2000 and 2019. No other species comes close. Their sheer abundance makes them the backbone of the global fishmeal industry.",
          "sources": [
            {
              "label": "Mood & Brooke 2024, Animal Welfare",
              "url": "https://www.cambridge.org/core/journals/animal-welfare/article/estimating-global-numbers-of-fishes-caught-from-the-wild-annually-from-2000-to-2019/83F1B933E8691F3A552636620E8C7A01"
            }
          ]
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
          "answer": "A purse seine is a massive wall of netting that encircles an entire school of fish. The net can be over a kilometre long and 200 metres deep. Once the school is surrounded, a cable at the bottom is pulled tight like a drawstring purse, trapping everything inside. A single haul can capture 500+ tonnes of fish - tens of millions of anchoveta in one net. There is no escape once the net closes.",
          "sources": [
            {
              "label": "Mood & Brooke 2024, Animal Welfare",
              "url": "https://www.cambridge.org/core/journals/animal-welfare/article/estimating-global-numbers-of-fishes-caught-from-the-wild-annually-from-2000-to-2019/83F1B933E8691F3A552636620E8C7A01"
            }
          ]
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
          "answer": "Fish taken out of water slowly suffocate, and it is not quick. A 2025 study found rainbow trout take between 2 and 22 minutes to lose consciousness in air. For other species, and in cold conditions, it can take hours. Wild-caught fish are almost never stunned: they are left to suffocate, or are gutted or frozen while still alive.",
          "sources": [
            {
              "label": "Schuck-Paim et al. 2025, Scientific Reports",
              "url": "https://www.eurekalert.org/news-releases/1086561"
            },
            {
              "label": "Humane stunning of wild-caught fish, Animal Welfare 2023",
              "url": "https://www.cambridge.org/core/services/aop-cambridge-core/content/view/4CFE90827091C0C54F7CB5A6C04EF6B2/S0962728623000301a.pdf"
            }
          ]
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
          "answer": "Almost every anchoveta caught is ground into fishmeal and fish oil rather than eaten by people. Along with other small fish like herring and sardines, they become feed for farmed fish, chickens, pigs and pets. Salmon farms are big customers. In Norway, the wild fish needed for each kilo of farmed salmon fell from about 4.4 kg in 1990 to 0.7 kg in 2013, as plant crops replaced some of the fishmeal. But salmon farming still relies on it, and the wild fish are still killed by the hundreds of billions to raise other animals.",
          "sources": [
            {
              "label": "FAO GLOBEFISH",
              "url": "https://www.fao.org/in-action/globefish/species-analysis/fishmeal-and-fish-oil/en"
            },
            {
              "label": "The Fish Site: feed in Norwegian salmon farming",
              "url": "https://thefishsite.com/articles/utilisation-of-feed-resources-in-norwegian-atlantic-salmon-production"
            }
          ]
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
          "Suffocation, then grinding into fishmeal"
        ],
        [
          "Time to death",
          "Minutes to hours of conscious suffocation"
        ],
        [
          "Your purpose",
          "A few grams of fishmeal"
        ]
      ],
      "count": "450 billion",
      "countLabel": "Anchoveta caught every year (average, 2000-2019)"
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
          "answer": "In 2022, an estimated 630 billion farmed crustaceans were killed worldwide (somewhere between 310 and 950 billion), the vast majority of them shrimp and prawns. That is more than 1.7 billion every single day. Shrimp farming is one of the largest aquaculture industries in the world, with intensive farms keeping huge numbers of animals in small spaces.",
          "sources": [
            {
              "label": "Fishcount: farmed decapod crustaceans",
              "url": "https://fishcount.org.uk/fish-count-estimates-2/numbers-of-farmed-decapod-crustaceans"
            }
          ]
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
        "text": "Before you were born, your mother lived in a breeding facility, like most whiteleg shrimp mothers now. There, workers cut off one of her eyestalks - a practice called ablation. This hormonal manipulation made her produce more eggs, faster. She was disoriented, stressed, immunocompromised. She died after three breeding cycles, her body exhausted. You are one of thousands of her offspring, born from her suffering.",
        "fact": {
          "question": "What is eyestalk ablation and why is it done?",
          "answer": "Eyestalk ablation means cutting, crushing or burning off one or both eyestalks of female shrimp. The eyestalk holds a gland that controls breeding; removing it makes females mature faster and spawn again and again. It is still standard practice in much of the industry. It causes stress, disorientation and a weakened immune system, and it is done purely to maximise production. A 2021 review for the UK government found decapods like shrimp are sentient and recommended against it. Campaigners such as the Shrimp Welfare Project are working to end it.",
          "sources": [
            {
              "label": "LSE review of decapod and cephalopod sentience, 2021",
              "url": "https://www.lse.ac.uk/business/consulting/reports/review-of-the-evidence-of-sentiences-in-cephalopod-molluscs-and-decapod-crustaceans"
            },
            {
              "label": "Shrimp Welfare Project",
              "url": "https://www.shrimpwelfareproject.org/"
            }
          ]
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
        "text": "You're in a massive outdoor pond with hundreds of shrimp per square metre. The water is murky with waste. Disease spreads quickly. White spots appear on your shell - viral infection. Your immune system, weakened by stress, cannot fight it. But you've reached market size. Harvest day comes.",
        "variants": {
          "stay-near-surface": "You stay near the surface where oxygen is better. For weeks, this seems wise - you're healthier than those below. But when harvest comes, surface shrimp are caught first. The net sweeps through, and you're among the first scooped up. You were trying to survive, but you only made yourself more accessible. Harvest day comes. There is no escape."
        },
        "fact": {
          "question": "What are conditions like in shrimp farms?",
          "answer": "Intensive shrimp farms can stock 100-300 shrimp per square metre, and some go higher. Water quality gets worse as waste builds up, and disease spreads fast - white spot syndrome virus can wipe out a whole pond within days. Many shrimp die before they ever reach harvest. Those that survive live with chronic stress and poor water.",
          "sources": [
            {
              "label": "Shrimp Welfare Project",
              "url": "https://www.shrimpwelfareproject.org/"
            }
          ]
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
        "text": "Nets sweep through the pond. You're scooped up with thousands of others, dumped into baskets. Suddenly - air. Your gills collapse. Then you're plunged into ice water. Hypothermic shock. Your metabolism slows but you're still alive, still conscious. The cold is everywhere. Minutes pass. Some shrimp around you have stopped moving. You haven't. Then the processing line. You're still alive when the knife comes.",
        "variants": {
          "try-to-swim-away": "When the nets come, you swim frantically toward the far edge of the pond. For a moment, you think you've found a gap - a space where the net hasn't reached. You push through murky water, antennae searching. But the pond has walls. Concrete. There is no 'away.' The net reaches you ten seconds later. Suddenly - air. Your gills collapse. Then ice water. Hypothermic shock. The cold is everywhere. Minutes pass. You're still conscious. Then the processing line. You're still alive when the knife comes."
        },
        "fact": {
          "question": "How are farmed shrimp killed?",
          "answer": "Most farmed shrimp are killed by being left to suffocate in air or by being plunged into ice slurry. Nobody knows exactly how long they stay aware - the research is thin - but welfare scientists consider both methods likely to be inhumane, and some shrimp are processed while still alive. Decapods like shrimp have pain receptors and show clear pain-avoidance behaviour. A few places now protect them: Switzerland has required crustaceans to be stunned before they are killed since 2018, the UK recognised decapods as sentient in law in 2022, and Norway, Austria, New Zealand and some Australian states also offer protection. Almost everywhere else, there is none.",
          "sources": [
            {
              "label": "Shrimp Welfare Project",
              "url": "https://www.shrimpwelfareproject.org/"
            },
            {
              "label": "Swissinfo: Switzerland bans crustacean cruelty",
              "url": "https://www.swissinfo.ch/eng/business/animal-welfare_switzerland-bans-crustacean-cruelty/43814438"
            },
            {
              "label": "RSPCA Australia",
              "url": "https://www.rspca.org.au/latest-news/blog/why-welfare-crustaceans-matters-too/"
            },
            {
              "label": "LSE review of decapod and cephalopod sentience, 2021",
              "url": "https://www.lse.ac.uk/business/consulting/reports/review-of-the-evidence-of-sentiences-in-cephalopod-molluscs-and-decapod-crustaceans"
            }
          ]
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
          "Minutes in ice water, quite possibly conscious"
        ],
        [
          "Your purpose",
          "25 grams of shrimp meat"
        ]
      ],
      "count": "630 billion",
      "countLabel": "Farmed crustaceans killed in 2022"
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
          "answer": "A single sea cage can hold 150,000-200,000 salmon, and Norway allows up to 25 kg of fish per cubic metre of water. Fish constantly bump into the nets and each other. Sea lice are a constant problem, feeding on the salmon's mucus, skin and blood, and the treatments to remove them - hot water, high-pressure washing - injure and kill many fish too. Around 530 million Atlantic salmon were farmed and killed in 2022.",
          "sources": [
            {
              "label": "Rethink Priorities: mapping salmon welfare",
              "url": "https://rethinkpriorities.org/research-area/mapping-salmon-welfare-1/"
            },
            {
              "label": "Norwegian Veterinary Institute, Fish Health Report 2023",
              "url": "https://www.vetinst.no/en/news/fish-health-report-for-2023"
            }
          ]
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
        "text": "Pellets rain down from above. You fight for them. These pellets contain other fish. Anchoveta, herring, mackerel. Ground into meal. Over your 18-month life, you will eat feed made from many wild fish. Small fish, caught by purse seine, suffocated on deck, ground into paste, processed into feed, eaten by you, so you can be eaten by humans. Each meal is a multiplication of death.",
        "fact": {
          "question": "How much wild fish does it take to farm salmon?",
          "answer": "Salmon are carnivores, so their feed has always included fishmeal and fish oil made from small wild fish like anchoveta, herring and sardines. In Norway, the wild fish needed for each kilo of farmed salmon fell from about 4.4 kg in 1990 to 0.7 kg in 2013, as plant crops replaced much of it. But that still adds up to billions of wild fish, caught, suffocated and ground up to feed farmed ones. Salmon farming doesn't take the pressure off the oceans; it adds to it.",
          "sources": [
            {
              "label": "The Fish Site: feed in Norwegian salmon farming",
              "url": "https://thefishsite.com/articles/utilisation-of-feed-resources-in-norwegian-atlantic-salmon-production"
            },
            {
              "label": "FAO GLOBEFISH",
              "url": "https://www.fao.org/in-action/globefish/species-analysis/fishmeal-and-fish-oil/en"
            }
          ]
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
          "answer": "Farmed salmon often bump into nets and behave in ways that suggest they would migrate if they could. Wild Atlantic salmon travel thousands of miles between rivers and the ocean, finding their way partly by Earth's magnetic field. Many farmed salmon never reach market size at all. In 2023, 62.8 million salmon in Norwegian sea cages died before slaughter - one in six, a record - from disease, lice, wounds and the lice treatments themselves.",
          "sources": [
            {
              "label": "Norwegian Veterinary Institute, Fish Health Report 2023",
              "url": "https://www.vetinst.no/en/news/fish-health-report-for-2023"
            },
            {
              "label": "Rethink Priorities: mapping salmon welfare",
              "url": "https://rethinkpriorities.org/research-area/mapping-salmon-welfare-1/"
            }
          ]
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
        "text": "You've reached market size. One morning, a pump activates. A powerful suction pulls you through a tube with hundreds of others. You're slammed against plastic walls. You emerge in a chamber. A blow to the head, or an electric shock. Usually it works, and consciousness fades. Sometimes it doesn't. Then a blade goes across your gills while you're still aware. Blood pours out. It takes minutes.",
        "variants": {
          "resist-the-pump": "The pump activates. You feel the suction pulling you toward the tube. You swim in the opposite direction with all your strength. For ten seconds, you hold your position. Your muscles scream. Then fatigue wins. You're pulled into the tube with hundreds of others, slammed against plastic walls. You emerge in a chamber. A blow to the head, or an electric shock. Usually it works, and consciousness fades. Sometimes it doesn't. Then a blade goes across your gills while you're still aware. Blood pours out. It takes minutes."
        },
        "fact": {
          "question": "How are farmed salmon killed and do welfare standards exist?",
          "answer": "Most farmed salmon are stunned before they are killed, with a blow to the head or an electric current, and Norway requires it by law. Done well, a stun knocks a fish unconscious in under a second. But it doesn't always work: fish that are too big or too small for the machine, or that are mis-hit, can be bled out while still conscious, which takes minutes. In the UK, stunning is industry practice rather than a legal requirement. And the long, crowded journey to slaughter - starved for days, pumped, crowded - happens whatever the method.",
          "sources": [
            {
              "label": "Rethink Priorities: mapping salmon welfare",
              "url": "https://rethinkpriorities.org/research-area/mapping-salmon-welfare-1/"
            },
            {
              "label": "Scottish Government: welfare at the time of killing",
              "url": "https://www.gov.scot/publications/scottish-government-guidance-welfare-time-killing-salmon-farming/pages/2/"
            }
          ]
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
          "Stunning, then gill cutting"
        ],
        [
          "Time to death",
          "Seconds if the stun works, minutes if not"
        ],
        [
          "Your purpose",
          "A couple of kilos of salmon fillet"
        ]
      ],
      "count": "530 million",
      "countLabel": "Atlantic salmon farmed and killed in 2022"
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
    "facts": "Blue mussels are filter feeders that can each filter several litres of water an hour. They have a simple nervous system but show responses to threats and environmental changes. Recent research suggests they may be capable of learning and memory, though their capacity for consciousness remains uncertain.",
    "chapters": [
      {
        "title": "The rope",
        "image": "/media/2025/12/bluemussel-1.jpg",
        "text": "You attach yourself to a rope suspended in clean ocean water. You filter feed - tiny organisms pass through you. This is peaceful. You don't move much. You don't think much. Do you think at all? You have a simple nervous system. You have a heart - it beats faster when predators approach. Researchers measured this. You respond to threats. Does that mean you feel fear?",
        "fact": {
          "question": "Can mussels feel pain or experience suffering?",
          "answer": "Whether creatures like mussels can feel pain or suffer is still unresolved. They have no centralised brain, but they do have nerve clusters (ganglia) and they respond to harmful things: they close up, anchor themselves harder and react to predators. That isn't proof of experience, and it isn't proof of its absence either. Around 700 billion farmed molluscs were killed for food in 2022 (somewhere between 390 billion and a trillion), and we still don't know whether they suffered.",
          "sources": [
            {
              "label": "Fishcount: farmed molluscs",
              "url": "https://fishcount.org.uk/fish-count-estimates-2/numbers-of-farmed-molluscs"
            }
          ]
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
        "text": "A starfish approaches. Your sensors detect it. Your heart rate increases. You produce extra byssal threads, anchoring yourself more firmly. This is a defensive behaviour. The starfish moves on. Your heart rate returns to normal. Did you just experience fear? Or was that merely an automated response? No one knows. But the behaviour happened.",
        "fact": {
          "question": "What evidence exists for awareness in bivalves?",
          "answer": "We can't prove consciousness in mussels, but there are hints of more than simple reflex. Mussels produce more byssal threads (the fibres they anchor with) when predators are near, which means they detect a threat and do something about it. Some bivalves change their heart rate and activity when they sense a predator. Whether any of this comes with feeling, nobody knows.",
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
          "answer": "Mussels and other bivalves are typically sold alive and killed by the consumer. The standard method is boiling them alive. Almost nowhere has any welfare rules for how they are killed. No stunning. No consideration for potential suffering. If they are capable of experiencing pain, this is among the cruelest killing methods imaginable - every nerve ending exposed to extreme heat simultaneously. If they are not capable of experiencing pain, then no harm is done. But we proceed with certainty about something we fundamentally do not understand.",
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
        "text": "Boiling water. If you're sentient, this is agony beyond description. Every nerve, if you have nerves that can feel pain, firing at once. Your shell opens from the heat - an involuntary muscular response. Or is it you, trying to escape? If you're not sentient, you feel nothing. Just chemistry - proteins denaturing, cellular structures breaking down. No experience. No suffering. But we don't know which it is. And we've done this to you anyway. To hundreds of billions of molluscs, in 2022 alone.",
        "variants": {
          "close-shell-tight": "As the water heats, you sense danger. You close your shell as tight as your muscles allow. For a moment, this keeps the heat out. But the water is boiling. The heat penetrates. Your muscles spasm involuntarily - the shell opens despite your effort. If you're sentient, this is agony beyond description. If you're not, you feel nothing. But we don't know which it is. We've done this to you anyway. To hundreds of billions of molluscs, in 2022 alone."
        },
        "fact": {
          "question": "Should we apply the precautionary principle to bivalves?",
          "answer": "The precautionary principle suggests that when an action might cause severe harm and we lack scientific consensus, we should err on the side of caution. We kill hundreds of billions of molluscs every year, many of them boiled alive. Evidence of their sentience is ambiguous but not absent. They respond to threats, show physiological stress reactions, and may be capable of learning. Given the astronomical numbers involved and the severity of potential suffering, should we continue killing them in ways that would be unthinkable if applied to creatures whose sentience we are more certain about?",
          "sources": [
            {
              "label": "Fishcount: farmed molluscs",
              "url": "https://fishcount.org.uk/fish-count-estimates-2/numbers-of-farmed-molluscs"
            }
          ]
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
      "count": "700 billion",
      "countLabel": "Farmed molluscs killed in 2022",
      "question": "We don't know if you suffered. Should we have taken that risk?"
    }
  }
];

export default species;
