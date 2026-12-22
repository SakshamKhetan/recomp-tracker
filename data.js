window.RECOMP_DATA = {
  appVersion: '6.0',
  staplesVersion: 3,

  defaultSettings: {
    startDate: new Date().toISOString().slice(0, 10),
    caloriesTarget: 2050,
    proteinTarget: 135,
    carbsTarget: 235,
    fatsTarget: 60,
    waterTargetMl: 3000,
    stepsTarget: 7500,
    tonightLightMode: true
  },

  workoutWrapAround: {
    pre: [
      '60–90 min before: light carb + protein snack (e.g., banana + whey shake, or hung curd + fruit)',
      'Skip caffeine / pre-workout after 2–3 PM so evening lifting does not hurt sleep',
      'Wear supportive, cushioned sneakers (plantar fasciitis protection) and bring 1L water'
    ],
    post: [
      '2–3 min cool-down: gentle wall calf stretch + light chest/shoulder stretch',
      'Eat a 35–45g protein Indian dinner within 1–2 hours (paneer/soya/tofu bhurji, dal + curd, or tikka chicken/eggs)',
      'Tap Finish & Save Workout below so next week auto-fills your previous weights'
    ]
  },

  beginnerFaq: [
    {
      q: 'Why Incline Walk / StairMaster vs. Running for fat loss?',
      a: 'Research shows incline walking (10–12% incline, 3.0 mph) and StairMaster burn ~25–40% more calories/min than easy cycling with far less joint stress and lower leg-recovery interference than running. If your plantar fasciitis feels tender (3+/5), RecompOS automatically switches you to Rowing or Bike for zero foot impact.'
    },
    {
      q: 'Why were exercises like Seated Leg Curl, Cable Lateral Raise, and Overhead Tricep Extension chosen?',
      a: 'Recent hypertrophy studies (2021–2024) show training muscles at long/stretched lengths produces 30–40% more growth: Seated Leg Curl beats Lying Leg Curl, Overhead Cable Tricep Extension beats Pushdowns for the long head, Incline DB Curls stretch the biceps, and Wrist-Height Cable Lateral Raises keep tension at the bottom.'
    },
    {
      q: 'How do I pick my weight on Day 1?',
      a: 'Start with the "Start:" hint on each exercise. If you could easily do 5+ more reps at the end of Set 1, bump up slightly for Set 2. If your form shakes before rep 8, drop down one step.'
    },
    {
      q: 'What if I am super sore tomorrow (DOMS)?',
      a: 'Dull muscle soreness 24–48 hours after Week 1 is normal (DOMS) and fades dramatically by Week 2–3. Sharp joint or heel pain is NOT normal—stop or swap immediately.'
    }
  ],

  // Research-optimized Upper/Lower + Stamina split (stretch-mediated hypertrophy + foot-smart fat burn)
  // weightMode: 'per_hand' | 'total' | 'bodyweight' | 'assisted' | 'cardio'
  workouts: [
    {
      id: 'upper-a',
      shortName: 'Upper A',
      title: 'Day 1 — Upper Body A',
      subtitle: 'Push/Pull Foundations + High-Burn Zone 2 Cardio',
      duration: '~65 min',
      warmup: [
        '5 min easy incline walk (3% grade) or stationary bike',
        '10 forward + 10 backward arm circles',
        '15 band pull-aparts or light cable face pulls',
        '10 wall slides / thoracic rotations per side',
        '1–2 light warm-up sets on Exercise 1'
      ],
      cardioFinisher: {
        name: 'Incline Walk (10% @ 3.0 mph) or StairMaster (Lvl 5–6)',
        footSafeAlt: 'Rowing Machine or Stationary Bike (Zero Heel Impact)',
        durationMin: 15,
        cue: 'Highest fat-burn-to-fatigue ratio (~10–12 kcal/min, no leaning on rails!). Swap to Rower/Bike anytime your heel feels >2/10.'
      },
      exercises: [
        {
          id: 'db-bench',
          name: 'Dumbbell Bench Press',
          sets: 3,
          repRange: '8–10',
          restSec: 120,
          weightMode: 'per_hand',
          startWeight: '15–20 lb each hand',
          science: 'Deep bottom pec stretch + independent shoulder path beats flat barbell for hypertrophy.',
          demoQuery: 'dumbbell bench press proper form beginner',
          cue: 'Elbows ~45° from torso; lower until dumbbells reach deep chest stretch (2-sec lower).',
          swap: {
            id: 'chest-press-machine',
            name: 'Converging Chest Press Machine',
            repRange: '8–10',
            restSec: 120,
            weightMode: 'total',
            startWeight: '40–60 lb stack',
            science: 'High stability lets you push close to failure safely without stabilizer fatigue.',
            demoQuery: 'seated chest press machine proper form',
            cue: 'Adjust seat so handles align with mid-chest. Full stretch at the back without shrugging.'
          }
        },
        {
          id: 'cable-row',
          name: 'Seated Cable Row (Wide/Neutral)',
          sets: 3,
          repRange: '10–12',
          restSec: 90,
          weightMode: 'total',
          startWeight: '45–60 lb stack',
          science: 'Allows full scapular protraction stretch at the front + strong mid-back thickness.',
          demoQuery: 'seated cable row proper form beginner',
          cue: 'Let shoulders glide slightly forward for a full stretch, then pull cleanly to lower ribs.',
          swap: {
            id: 'machine-row-a',
            name: 'Chest-Supported Row Machine',
            repRange: '10–12',
            restSec: 90,
            weightMode: 'total',
            startWeight: '40–55 lb stack',
            science: 'Eliminates lower-back fatigue so upper back gets 100% of the stimulus.',
            demoQuery: 'chest supported row machine form',
            cue: 'Keep chest planted on pad and drive elbows back toward hips.'
          }
        },
        {
          id: 'db-ohp',
          name: 'Seated Dumbbell Shoulder Press',
          sets: 3,
          repRange: '8–10',
          restSec: 90,
          weightMode: 'per_hand',
          startWeight: '12.5–15 lb each hand',
          science: 'High anterior-delt tension with back support for stability and zero lower-back sway.',
          demoQuery: 'seated dumbbell shoulder press proper form',
          cue: 'Bench one notch below upright, elbows slightly forward (scapular plane), full controlled lower.',
          swap: {
            id: 'shoulder-press-machine',
            name: 'Shoulder Press Machine',
            repRange: '8–10',
            restSec: 90,
            weightMode: 'total',
            startWeight: '30–45 lb stack',
            science: 'Fixed path maximizes front-delt tension safely for beginners.',
            demoQuery: 'machine shoulder press proper form',
            cue: 'Align handles near ear height; press smoothly without shrugging.'
          }
        },
        {
          id: 'lat-pulldown',
          name: 'Lat Pulldown (Neutral / Medium Grip)',
          sets: 3,
          repRange: '10–12',
          restSec: 90,
          weightMode: 'total',
          startWeight: '50–65 lb stack',
          science: 'Shoulder-width / neutral grip aligns fibers directly with the lats for maximal stretch.',
          demoQuery: 'lat pulldown proper form beginner',
          cue: 'Full overhead stretch at the top; drive elbows straight down toward your pockets.',
          swap: {
            id: 'assisted-pullup-a',
            name: 'Assisted Pull-Up Machine',
            repRange: '8–10',
            restSec: 90,
            weightMode: 'assisted',
            startWeight: '60–80 lb counterweight',
            science: 'Top-tier vertical pull that scales cleanly toward unassisted pull-ups.',
            demoQuery: 'assisted pull up machine proper form',
            cue: 'More counterweight = easier. Progress by lowering assist weight over time.'
          }
        },
        {
          id: 'incline-db-curl',
          name: 'Incline Dumbbell Curls (45° Bench)',
          sets: 3,
          repRange: '10–12',
          restSec: 60,
          weightMode: 'per_hand',
          startWeight: '10–12.5 lb each hand',
          science: 'Stretch-mediated hypertrophy: arms behind torso stretch the biceps long head under load.',
          demoQuery: 'incline dumbbell bicep curl proper form',
          cue: 'Lie back on a 45° incline bench, let arms hang straight down behind ribs, curl without swinging elbows forward.',
          swap: {
            id: 'db-curl',
            name: 'Standing Dumbbell / Bayesian Cable Curl',
            repRange: '10–12',
            restSec: 60,
            weightMode: 'per_hand',
            startWeight: '10–15 lb each hand',
            science: 'Bayesian cable curl (facing away from low pulley) gives an even deeper bottom stretch.',
            demoQuery: 'bayesian cable curl proper form',
            cue: 'Pin elbows slightly behind torso; smooth 2-sec lowering phase.'
          }
        },
        {
          id: 'overhead-tricep',
          name: 'Overhead Cable Tricep Extension',
          sets: 3,
          repRange: '10–12',
          restSec: 60,
          weightMode: 'total',
          startWeight: '20–30 lb stack',
          science: 'Maeo et al. (2023): ~40% more long-head tricep growth than pushdowns via deep overhead stretch.',
          demoQuery: 'overhead cable rope tricep extension proper form',
          cue: 'Face away from cable, elbows pointed forward/up, let rope stretch deep behind head before extending.',
          swap: {
            id: 'tricep-pushdown',
            name: 'Cable Tricep Rope Pushdowns',
            repRange: '10–12',
            restSec: 60,
            weightMode: 'total',
            startWeight: '25–35 lb stack',
            science: 'Great lateral/medial head tricep builder with zero shoulder mobility demand.',
            demoQuery: 'cable tricep rope pushdown proper form',
            cue: 'Lock elbows to ribs and extend smoothly to full lockout.'
          }
        }
      ]
    },
    {
      id: 'lower-a',
      shortName: 'Lower A',
      title: 'Day 2 — Lower Body A',
      subtitle: 'Quad, Hamstring Stretch & Weighted Core (Foot-Safe)',
      duration: '~60 min',
      warmup: [
        '5 min easy stationary bike or rower',
        '10 bodyweight glute bridges',
        '10 hip hinges (hands on hips, flat back)',
        '8–10 slow bodyweight squats (supportive sneakers on)',
        '30 sec gentle calf stretch per side (stay pain-free)'
      ],
      cardioFinisher: null,
      exercises: [
        {
          id: 'hack-squat-main',
          name: 'Hack Squat Machine (or Goblet Squat)',
          sets: 3,
          repRange: '8–10',
          restSec: 120,
          weightMode: 'total',
          footSafe: true,
          startWeight: '70–90 lb total (or 25 lb Goblet)',
          science: 'Maximum knee-flexion quad stretch with back support + lower foot stress than free-barbell squats.',
          demoQuery: 'hack squat machine proper form beginner',
          cue: 'Place feet mid-to-low on sled, heels flat, lower as deep as knees & hips stay comfortable.',
          swap: {
            id: 'goblet-squat',
            name: 'Goblet Squat (Dumbbell)',
            repRange: '8–10',
            restSec: 120,
            weightMode: 'total',
            footSafe: true,
            standingFootLoad: true,
            startWeight: '20–30 lb single DB',
            science: 'Teaches upright squat mechanics and core bracing naturally for beginners.',
            demoQuery: 'goblet squat proper form beginner',
            cue: 'Hold dumbbell tight to chest, keep whole foot flat, sit between knees.'
          }
        },
        {
          id: 'db-rdl',
          name: 'Dumbbell Romanian Deadlift (RDL)',
          sets: 3,
          repRange: '8–10',
          restSec: 120,
          weightMode: 'per_hand',
          footSafe: true,
          startWeight: '15–25 lb each hand',
          science: 'Gold-standard posterior-chain hinge: trains glutes and hamstrings maximally in the stretched position.',
          demoQuery: 'dumbbell romanian deadlift proper form beginner',
          cue: 'Soft knees, push hips straight back like closing a car door, stop as soon as hips stop moving back.',
          swap: {
            id: 'back-extension-a',
            name: '45° Back / Hip Extension',
            repRange: '10–12',
            restSec: 90,
            weightMode: 'bodyweight',
            footSafe: true,
            startWeight: 'Bodyweight',
            science: 'Zero grip fatigue and very gentle on the feet while hitting glutes & hamstrings.',
            demoQuery: '45 degree back extension glutes hamstrings form',
            cue: 'Hinge at the hips (not lower back), squeeze glutes to rise to neutral.'
          }
        },
        {
          id: 'leg-extension',
          name: 'Leg Extension Machine',
          sets: 3,
          repRange: '10–12',
          restSec: 75,
          weightMode: 'total',
          footSafe: true,
          startWeight: '50–70 lb stack',
          science: 'Pedrosa et al. (2023): uniquely grows the rectus femoris quad muscle, which squats barely stimulate.',
          demoQuery: 'leg extension machine proper form',
          cue: 'Seat slightly reclined for extra stretch, align knee with pivot, 1-sec pause at top, 2-sec lower.',
          swap: {
            id: 'leg-press',
            name: 'Leg Press Machine',
            repRange: '10–12',
            restSec: 90,
            weightMode: 'total',
            footSafe: true,
            startWeight: '90–110 lb total',
            science: 'High-stability compound quad & glute builder with zero spinal loading.',
            demoQuery: 'leg press machine proper form beginner',
            cue: 'Feet shoulder-width mid-sled. Don’t let lower back peel off the pad.'
          }
        },
        {
          id: 'seated-leg-curl',
          name: 'Seated Leg Curl Machine',
          sets: 3,
          repRange: '10–12',
          restSec: 75,
          weightMode: 'total',
          footSafe: true,
          startWeight: '50–65 lb stack',
          science: 'Maeo et al. (2021): ~40% greater hamstring hypertrophy than lying leg curls due to hip-flexed stretch.',
          demoQuery: 'seated leg curl machine proper form',
          cue: 'Lock lap pad tight over thighs, lean slightly forward to deepen hamstring stretch, smooth 2-sec return.',
          swap: {
            id: 'lying-leg-curl',
            name: 'Lying Leg Curl Machine',
            repRange: '10–12',
            restSec: 75,
            weightMode: 'total',
            footSafe: true,
            startWeight: '45–60 lb stack',
            science: 'Great fallback if seated curl is occupied.',
            demoQuery: 'lying leg curl machine proper form',
            cue: 'Keep hips pressed flat against the pad on every rep.'
          }
        },
        {
          id: 'leg-press-calf',
          name: 'Straight-Knee Calf Raise (Leg Press / Standing)',
          sets: 2,
          repRange: '12–15',
          restSec: 60,
          weightMode: 'total',
          footSafe: true,
          autoSkipWhenFootSore: true,
          startWeight: '40–60 lb light',
          science: 'Kinoshita et al. (2023): straight-knee calf raises drive ~2× more gastrocnemius growth than seated raises.',
          demoQuery: 'leg press calf raise proper form',
          cue: 'Pause 1 sec in gentle stretch at bottom. Auto-skipped whenever Foot Check-In is 3+/5.',
          swap: {
            id: 'tibialis-stretch',
            name: 'Gentle Seated Ankle Mobility (Zero Load)',
            repRange: '12',
            restSec: 45,
            weightMode: 'bodyweight',
            footSafe: true,
            startWeight: 'Bodyweight',
            science: 'Maintains ankle dorsiflexion safely when plantar fascia is irritated.',
            demoQuery: 'plantar fasciitis gentle calf stretch mobility',
            cue: 'Slow ankle circles and gentle towel stretch—zero sharp pain.'
          }
        },
        {
          id: 'cable-crunch',
          name: 'Kneeling Cable Crunch (or Dead Bugs)',
          sets: 3,
          repRange: '12–15',
          restSec: 60,
          weightMode: 'total',
          startWeight: '30–45 lb stack',
          science: 'Allows measurable progressive overload for ab hypertrophy (unlike static planks which plateau).',
          demoQuery: 'kneeling cable rope crunch proper form',
          cue: 'Hold rope by ears, keep hips still, round ribcage down toward pelvis (don’t just bow at hips).',
          swap: {
            id: 'dead-bug',
            name: 'Dead Bugs / 45s Forearm Plank',
            repRange: '10',
            restSec: 60,
            weightMode: 'bodyweight',
            hasHoldTimerSec: 45,
            startWeight: 'Bodyweight',
            science: 'Builds deep core anti-extension stability—great for desk-worker lower backs.',
            demoQuery: 'dead bug core exercise proper form',
            cue: 'Press lower back gently into mat; exhale as opposite arm and leg extend.'
          }
        }
      ]
    },
    {
      id: 'upper-b',
      shortName: 'Upper B',
      title: 'Day 3 — Upper Body B',
      subtitle: 'Upper Chest, V-Taper Delts, Posture & Fat-Burn Cardio',
      duration: '~65 min',
      warmup: [
        '5 min easy rowing machine or incline walk',
        '10 thoracic spine rotations per side',
        '15 band pull-aparts or light face pulls',
        '10 shoulder dislocates / wall slides',
        '1–2 light warm-up sets on Incline DB Press'
      ],
      cardioFinisher: {
        name: 'StairMaster (Lvl 5–7) or Rowing Machine (Zone 2)',
        footSafeAlt: 'Rowing Machine or Stationary Bike (Zero Heel Impact)',
        durationMin: 15,
        cue: 'StairMaster burns ~10–12 kcal/min; Rowing matches it with zero foot impact + upper-back posture benefits.'
      },
      exercises: [
        {
          id: 'incline-db-press',
          name: 'Incline Dumbbell Press (30°)',
          sets: 3,
          repRange: '8–10',
          restSec: 120,
          weightMode: 'per_hand',
          startWeight: '15–20 lb each hand',
          science: 'Chaves et al. (2020): 30° incline maximizes upper (clavicular) chest growth for an athletic frame.',
          demoQuery: 'incline dumbbell bench press proper form',
          cue: '30° bench angle (not too steep!). Deep stretch at bottom, smooth press up.',
          swap: {
            id: 'pec-deck-fly',
            name: 'Pec Deck / Machine Chest Fly',
            repRange: '10–12',
            restSec: 90,
            weightMode: 'total',
            startWeight: '45–60 lb stack',
            science: 'Pure horizontal adduction isolates pecs in the stretched position with high stability.',
            demoQuery: 'pec deck chest fly machine proper form',
            cue: 'Keep slight bend in elbows, pause 1 sec in deep stretch.'
          }
        },
        {
          id: 'chest-supported-row',
          name: 'Chest-Supported Row Machine',
          sets: 3,
          repRange: '10–12',
          restSec: 90,
          weightMode: 'total',
          startWeight: '40–55 lb stack',
          science: 'Top EMG/hypertrophy upper-back movement: chest support eliminates momentum and lower-back fatigue.',
          demoQuery: 'chest supported row machine proper form',
          cue: 'Pause 1 second at peak squeeze; let shoulder blades stretch fully forward on return.',
          swap: {
            id: 'one-arm-db-row',
            name: 'One-Arm Dumbbell Row',
            repRange: '10–12',
            restSec: 90,
            weightMode: 'per_hand',
            startWeight: '20–25 lb each hand',
            science: 'Unilateral pulling fixes left-right strength imbalances.',
            demoQuery: 'one arm dumbbell row proper form',
            cue: 'Brace hand on bench, pull dumbbell toward your hip pocket.'
          }
        },
        {
          id: 'assisted-pullup',
          name: 'Assisted Pull-Up Machine',
          sets: 3,
          repRange: '8–10',
          restSec: 90,
          weightMode: 'assisted',
          startWeight: '60–80 lb counterweight',
          science: 'Full-ROM vertical pull builds V-taper lats and scales smoothly toward bodyweight pull-ups.',
          demoQuery: 'assisted pull up machine proper form',
          cue: 'Full stretch at bottom, drive chest toward bar. Lower assist weight = stronger!',
          swap: {
            id: 'neutral-lat-pulldown',
            name: 'Neutral-Grip Lat Pulldown',
            repRange: '10–12',
            restSec: 90,
            weightMode: 'total',
            startWeight: '50–65 lb stack',
            science: 'Matches pull-up biomechanics cleanly when assisted machine is taken.',
            demoQuery: 'close neutral grip lat pulldown form',
            cue: 'Palms facing each other; pull handle cleanly to upper chest.'
          }
        },
        {
          id: 'cable-lateral-raise',
          name: 'Cable Lateral Raise (Wrist Height)',
          sets: 3,
          repRange: '12–15',
          restSec: 60,
          weightMode: 'total',
          startWeight: '5–10 lb stack',
          science: 'Setting pulley at wrist/hip height loads side delts in the stretched bottom position—superior to dumbbells.',
          demoQuery: 'single arm cable lateral raise wrist height form',
          cue: 'Stand sideways to pulley at wrist height, sweep arm out slightly in front of body to shoulder level.',
          swap: {
            id: 'lateral-raise',
            name: 'Dumbbell Lateral Raises',
            repRange: '12–15',
            restSec: 60,
            weightMode: 'per_hand',
            startWeight: '7.5–10 lb each (light!)',
            science: 'Classic side-delt builder—great swap when cables are busy.',
            demoQuery: 'dumbbell lateral raise proper form beginner',
            cue: 'Lead gently with elbows slightly forward of hips; avoid shrugging traps.'
          }
        },
        {
          id: 'face-pull',
          name: 'Cable Face Pulls (Rope)',
          sets: 3,
          repRange: '15',
          restSec: 60,
          weightMode: 'total',
          startWeight: '20–30 lb stack',
          science: 'Trains rear delts + external rotators—proven to counteract software-engineer rounded desk posture.',
          demoQuery: 'cable face pull proper form posture',
          cue: 'Pull rope toward forehead with thumbs pointing back; hold 1 sec at external rotation.',
          swap: {
            id: 'rear-delt-pec-deck',
            name: 'Rear Delt Pec Deck Machine',
            repRange: '15',
            restSec: 60,
            weightMode: 'total',
            startWeight: '30–45 lb stack',
            science: 'High-stability rear-delt isolation.',
            demoQuery: 'rear delt fly machine proper form',
            cue: 'Sweep arms wide without shrugging traps; squeeze rear shoulders.'
          }
        },
        {
          id: 'arms-superset',
          name: 'Hammer Curls + Rope Pushdowns',
          sets: 2,
          repRange: '12',
          restSec: 60,
          weightMode: 'per_hand',
          startWeight: '10–15 lb DBs / 25 lb cable',
          science: 'Hammer curls target brachialis + forearms for arm thickness; rope pushdowns finish lateral tricep head.',
          demoQuery: 'dumbbell hammer curl and cable tricep pushdown',
          cue: 'Alternate back-to-back to save time while finishing arms cleanly.',
          swap: {
            id: 'preacher-curl-pushdown',
            name: 'Preacher Curl Machine + Pushdown',
            repRange: '12',
            restSec: 60,
            weightMode: 'total',
            startWeight: '30 lb stack',
            science: 'Preacher curls load the stretched bottom range of the biceps safely.',
            demoQuery: 'machine preacher curl proper form',
            cue: 'Control the bottom stretch—never bounce.'
          }
        }
      ]
    },
    {
      id: 'lower-b',
      shortName: 'Lower B',
      title: 'Day 4 — Lower Body B',
      subtitle: 'Glute, Hamstring & Core Hypertrophy (Foot-Safe)',
      duration: '~60 min',
      warmup: [
        '5 min easy stationary bike or rower',
        '10 glute bridges + 10 bird-dogs',
        '10 bodyweight hip hinges',
        '30 sec gentle hip-flexor stretch per side',
        '1–2 light warm-up sets on RDL'
      ],
      cardioFinisher: null,
      exercises: [
        {
          id: 'rdl-b',
          name: 'Dumbbell or Barbell RDL',
          sets: 3,
          repRange: '8–10',
          restSec: 120,
          weightMode: 'per_hand',
          footSafe: true,
          startWeight: '20–25 lb each hand',
          science: 'Primary hip-hinge mass builder for glutes, hamstrings, and erector spinae.',
          demoQuery: 'romanian deadlift proper form beginner',
          cue: 'Keep weight close to thighs/shins; hinge hips back and squeeze glutes to stand.',
          swap: {
            id: 'cable-pullthrough',
            name: 'Cable Pull-Through',
            repRange: '10–12',
            restSec: 90,
            weightMode: 'total',
            footSafe: true,
            startWeight: '35–50 lb stack',
            science: 'Zero spinal compression hip hinge.',
            demoQuery: 'cable pull through proper form',
            cue: 'Face away from low pulley, hinge hips back, drive hips through.'
          }
        },
        {
          id: 'leg-press-b',
          name: 'Leg Press (Deep Controlled ROM)',
          sets: 3,
          repRange: '10–12',
          restSec: 120,
          weightMode: 'total',
          footSafe: true,
          startWeight: '90–120 lb total',
          science: 'High-load quad & glute growth with full stability and zero plantar-fascia toe jamming.',
          demoQuery: 'leg press machine proper form beginner',
          cue: 'Lower sled deep while keeping lower back glued to pad; press through mid-foot.',
          swap: {
            id: 'hack-squat-b',
            name: 'Hack Squat Machine',
            repRange: '10–12',
            restSec: 120,
            weightMode: 'total',
            footSafe: true,
            startWeight: '70–100 lb total',
            science: 'Deep knee-flexion quad focus.',
            demoQuery: 'hack squat machine proper form',
            cue: 'Keep heels planted flat and descend smoothly.'
          }
        },
        {
          id: 'hip-thrust',
          name: 'Hip Thrust Machine (or DB Bridge)',
          sets: 3,
          repRange: '10–12',
          restSec: 90,
          weightMode: 'total',
          footSafe: true,
          startWeight: '45–70 lb (or 25 lb DB)',
          science: 'Plotkin et al. (2023): highest gluteus maximus activation at full hip lockout; undoes desk-sitting tight hips.',
          demoQuery: 'hip thrust machine proper form beginner',
          cue: 'Chin tucked, ribs down, full glute squeeze for 1 sec at top without arching lower back.',
          swap: {
            id: 'db-glute-bridge',
            name: 'Floor Dumbbell Glute Bridge',
            repRange: '12–15',
            restSec: 75,
            weightMode: 'total',
            footSafe: true,
            startWeight: '20–30 lb DB',
            science: 'Simple, setup-free glute builder.',
            demoQuery: 'dumbbell glute bridge proper form',
            cue: 'Rest DB on hips on a mat, drive through heels, squeeze glutes at top.'
          }
        },
        {
          id: 'seated-leg-curl-b',
          name: 'Seated Leg Curl Machine',
          sets: 3,
          repRange: '10–12',
          restSec: 75,
          weightMode: 'total',
          footSafe: true,
          startWeight: '50–65 lb stack',
          science: 'Pairs with RDL to hit all 4 hamstring heads across both hip-extension and knee-flexion.',
          demoQuery: 'seated leg curl machine proper form',
          cue: 'Control the 2–3 second straightening phase.',
          swap: {
            id: 'leg-curl-b',
            name: 'Lying Leg Curl Machine',
            repRange: '10–12',
            restSec: 75,
            weightMode: 'total',
            footSafe: true,
            startWeight: '45–60 lb stack',
            science: 'Great alternative if seated curl is taken.',
            demoQuery: 'lying leg curl machine proper form',
            cue: 'Keep hips pressed down against pad.'
          }
        },
        {
          id: 'leg-extension-b',
          name: 'Leg Extension Machine',
          sets: 3,
          repRange: '12–15',
          restSec: 75,
          weightMode: 'total',
          footSafe: true,
          startWeight: '50–70 lb stack',
          science: 'Completes twice-weekly rectus femoris stimulus with zero joint fatigue.',
          demoQuery: 'leg extension machine proper form',
          cue: 'Pause briefly at top; lower smoothly without slamming the stack.',
          swap: {
            id: 'wall-sit',
            name: 'Supported Wall Sit (Timed)',
            repRange: '40',
            restSec: 75,
            weightMode: 'bodyweight',
            footSafe: true,
            hasHoldTimerSec: 40,
            startWeight: 'Bodyweight (seconds)',
            science: 'Isometric quad endurance.',
            demoQuery: 'wall sit proper form',
            cue: 'Back flat on wall, thighs parallel, breathe steadily.'
          }
        },
        {
          id: 'captains-chair-knee',
          name: "Captain's Chair Knee Raises (or Pallof Press)",
          sets: 3,
          repRange: '10–15',
          restSec: 60,
          weightMode: 'bodyweight',
          startWeight: 'Bodyweight',
          science: 'Posterior pelvic tilt under load strongly recruits lower rectus abdominis.',
          demoQuery: 'captains chair knee raises proper form abs',
          cue: 'Curl your pelvis slightly upward at the top rather than just swinging legs.',
          swap: {
            id: 'pallof-press',
            name: 'Cable Pallof Press',
            repRange: '10–12',
            restSec: 60,
            weightMode: 'total',
            startWeight: '15–25 lb stack',
            science: 'Anti-rotation oblique & spine stability.',
            demoQuery: 'cable pallof press proper form',
            cue: 'Stand sideways to cable, press straight out, resist twisting.'
          }
        }
      ]
    },
    {
      id: 'stamina-day',
      shortName: 'Day 5 Cardio',
      title: 'Optional Day 5 — Fat Burn, Stamina & Mobility',
      subtitle: 'High-Burn Low-Impact Conditioning + Core + Foot Care',
      duration: '~45–50 min',
      warmup: [
        '5 min easy incline walk (3% grade) or easy spin on bike',
        '30 sec doorway chest stretch + 30 sec hip-flexor stretch per side'
      ],
      cardioFinisher: {
        name: 'Incline Walk (10–12% @ 3.0 mph) or StairMaster (Lvl 5–7)',
        footSafeAlt: 'Rowing Machine or Stationary Bike (Zero Heel Impact)',
        durationMin: 35,
        cue: 'Zone 2 fat-oxidation pace (~125–145 bpm HR). Weeks 5+: finish with 4×(1 min brisk / 2 min easy) for VO2 max!'
      },
      exercises: [
        {
          id: 'zone2-main',
          name: 'Incline Walk / StairMaster Endurance Block',
          sets: 1,
          repRange: '35',
          restSec: 60,
          weightMode: 'cardio',
          footSafe: true,
          standingFootLoad: true,
          startWeight: '10–12% incline @ 3.0 mph (or Stair Lvl 5)',
          science: 'Maximizes fat-oxidation calorie burn (~350–420 kcal in 35 min) with far lower plantar-fascia impact than running.',
          demoQuery: '12 3 30 incline treadmill walk proper form no holding rails',
          cue: 'Don’t lean heavily on handrails! Swap immediately to Rowing/Bike if heel feels >2/10.',
          swap: {
            id: 'rower-bike-zone2',
            name: 'Rowing Machine or Stationary Bike (Zero-Impact)',
            repRange: '35',
            restSec: 60,
            weightMode: 'cardio',
            footSafe: true,
            startWeight: 'Damper 4–5 / Level 5–7',
            science: 'Zero ground impact for plantar fasciitis while training full-body VO2 max and posture.',
            demoQuery: 'rowing machine proper form beginner',
            cue: 'Drive with legs first, then lean slightly back, then pull to lower ribs.'
          }
        },
        {
          id: 'bird-dog',
          name: 'Slow Bird-Dogs (or Forearm Plank)',
          sets: 3,
          repRange: '8–10',
          restSec: 45,
          weightMode: 'bodyweight',
          startWeight: 'Bodyweight (reps/side)',
          science: 'McGill Big 3 spine-sparing core endurance exercise for desk workers.',
          demoQuery: 'bird dog core exercise proper form',
          cue: 'Keep hips level; pause 2 seconds with arm and leg extended.',
          swap: {
            id: 'plank-d5',
            name: 'Forearm Plank (Timed)',
            repRange: '45',
            restSec: 45,
            weightMode: 'bodyweight',
            hasHoldTimerSec: 45,
            startWeight: 'Bodyweight (seconds)',
            science: 'Isometric anterior core bracing.',
            demoQuery: 'forearm plank proper form',
            cue: 'Brace abs tightly and breathe steadily.'
          }
        },
        {
          id: 'desk-mobility',
          name: 'Desk-Posture & Plantar Fasciitis Care Flow',
          sets: 1,
          repRange: '10',
          restSec: 30,
          weightMode: 'bodyweight',
          footSafe: true,
          startWeight: '10 minutes',
          science: 'Rathleff-style gentle calf flexibility + hip-flexor opening keeps shoulders and feet pain-free.',
          demoQuery: 'desk worker posture mobility routine 10 min',
          cue: 'Gentle wall calf stretch + light frozen water bottle roll under arch (no hard mashing).',
          swap: {
            id: 'thoracic-stretch',
            name: 'Open-Book Thoracic + Hip Flexor Stretch',
            repRange: '10',
            restSec: 30,
            weightMode: 'bodyweight',
            footSafe: true,
            startWeight: '10 minutes',
            science: 'Restores thoracic extension lost from sitting at a desk.',
            demoQuery: 'open book thoracic rotation stretch',
            cue: 'Slow deep breaths—releases tight upper back & hips.'
          }
        }
      ]
    }
  ],

  defaultStaples: [
    { id: 'whey', name: 'Whey / Plant Protein (1 scoop)', calories: 120, protein: 25, carbs: 3, fats: 1, tag: 'Veg' },
    { id: 'moong-chilla', name: 'Moong Dal Chilla (2) + Curd', calories: 290, protein: 18, carbs: 40, fats: 6, tag: 'Veg' },
    { id: 'besan-paneer-chilla', name: 'Besan Chilla (2) + Paneer Stuffing', calories: 340, protein: 21, carbs: 34, fats: 12, tag: 'Veg' },
    { id: 'soya-bhurji', name: 'Soya Chunks Bhurji / Curry (50g dry)', calories: 220, protein: 26, carbs: 18, fats: 4, tag: 'Veg' },
    { id: 'paneer-bhurji', name: 'Low-Fat Paneer Bhurji / Tikka (100g)', calories: 210, protein: 19, carbs: 6, fats: 11, tag: 'Veg' },
    { id: 'tofu-bhurji', name: 'Masala Tofu Bhurji (150g)', calories: 195, protein: 18, carbs: 6, fats: 10, tag: 'Veg' },
    { id: 'hung-curd', name: 'Greek Yogurt / Hung Curd Raita (200g)', calories: 130, protein: 19, carbs: 8, fats: 2, tag: 'Veg' },
    { id: 'dal-bowl', name: 'Tadka Dal / Rajma / Chole (1.5 katori)', calories: 240, protein: 13, carbs: 38, fats: 4, tag: 'Veg' },
    { id: 'phulkas', name: '2 Whole-Wheat Phulkas (light ghee)', calories: 190, protein: 6, carbs: 36, fats: 3, tag: 'Veg' },
    { id: 'rice-cup', name: 'Steamed Rice (1 cup cooked)', calories: 200, protein: 4, carbs: 44, fats: 0, tag: 'Veg' },
    { id: 'sprouts-chaat', name: 'Sprouts / Roasted Chana Chaat (1 bowl)', calories: 180, protein: 12, carbs: 28, fats: 2, tag: 'Veg' },
    { id: 'banana', name: 'Banana (Pre-Workout)', calories: 105, protein: 1, carbs: 27, fats: 0, tag: 'Veg' },
    { id: 'oil-ghee', name: 'Cooking Oil / Ghee (1 tbsp)', calories: 120, protein: 0, carbs: 0, fats: 14, tag: 'Veg' },
    { id: 'chai-coffee', name: 'Chai / Milk Coffee (1 cup, light sugar)', calories: 90, protein: 3, carbs: 12, fats: 3, tag: 'Veg' },
    { id: 'egg-bhurji', name: 'Masala Egg Bhurji (2 eggs + 3 whites)', calories: 225, protein: 28, carbs: 4, fats: 11, tag: 'Egg' },
    { id: 'tandoori-chicken', name: 'Tandoori / Tikka Chicken (150g)', calories: 250, protein: 45, carbs: 3, fats: 6, tag: 'Chicken' }
  ],

  // Built-in offline fallback nutrition lookup (Indian + everyday foods, per 1 standard serving)
  offlineFoodDb: [
    { keys: ['paneer bhurji'], unit: '1 cup (~180g)', calories: 330, protein: 22, carbs: 8, fats: 23 },
    { keys: ['paneer tikka'], unit: '150g (~6 pcs)', calories: 320, protein: 24, carbs: 9, fats: 21 },
    { keys: ['palak paneer', 'matar paneer', 'shahi paneer'], unit: '1 cup (~200g)', calories: 340, protein: 16, carbs: 14, fats: 24 },
    { keys: ['paneer'], unit: '100g', calories: 265, protein: 18, carbs: 4, fats: 20 },
    { keys: ['tofu bhurji', 'tofu'], unit: '1 cup (~150g)', calories: 195, protein: 18, carbs: 6, fats: 10 },
    { keys: ['soya chunks', 'soya bhurji', 'soya'], unit: '1 cup cooked (~50g dry)', calories: 220, protein: 26, carbs: 18, fats: 4 },
    { keys: ['roti', 'phulka', 'chapati'], unit: '1 medium roti', calories: 95, protein: 3, carbs: 18, fats: 1 },
    { keys: ['paratha', 'aloo paratha'], unit: '1 stuffed paratha', calories: 260, protein: 6, carbs: 38, fats: 9 },
    { keys: ['naan', 'butter naan'], unit: '1 naan', calories: 290, protein: 8, carbs: 48, fats: 7 },
    { keys: ['dal makhani'], unit: '1 cup (~200g)', calories: 290, protein: 12, carbs: 32, fats: 12 },
    { keys: ['dal', 'tadka dal', 'moong dal', 'toor dal'], unit: '1 cup / katori', calories: 180, protein: 10, carbs: 28, fats: 3 },
    { keys: ['rajma'], unit: '1 cup', calories: 215, protein: 12, carbs: 34, fats: 3 },
    { keys: ['chole', 'chana masala'], unit: '1 cup', calories: 240, protein: 11, carbs: 36, fats: 6 },
    { keys: ['rice', 'chawal', 'jeera rice'], unit: '1 cup cooked', calories: 205, protein: 4, carbs: 45, fats: 1 },
    { keys: ['khichdi'], unit: '1 cup', calories: 210, protein: 8, carbs: 35, fats: 4 },
    { keys: ['poha'], unit: '1 bowl (~200g)', calories: 250, protein: 5, carbs: 44, fats: 6 },
    { keys: ['upma'], unit: '1 bowl (~200g)', calories: 240, protein: 6, carbs: 38, fats: 7 },
    { keys: ['idli'], unit: '1 medium idli', calories: 60, protein: 2, carbs: 12, fats: 0 },
    { keys: ['dosa', 'masala dosa'], unit: '1 dosa', calories: 240, protein: 5, carbs: 38, fats: 7 },
    { keys: ['moong dal chilla', 'chilla', 'besan chilla'], unit: '1 chilla', calories: 125, protein: 7, carbs: 18, fats: 3 },
    { keys: ['sambar'], unit: '1 cup', calories: 130, protein: 5, carbs: 20, fats: 3 },
    { keys: ['dahi', 'curd', 'raita'], unit: '1 cup (~200g)', calories: 130, protein: 8, carbs: 10, fats: 6 },
    { keys: ['greek yogurt', 'hung curd', 'skyr'], unit: '1 cup (~200g)', calories: 130, protein: 19, carbs: 8, fats: 2 },
    { keys: ['egg bhurji', 'omelette'], unit: '2 eggs', calories: 190, protein: 13, carbs: 2, fats: 14 },
    { keys: ['egg white'], unit: '1 egg white', calories: 17, protein: 4, carbs: 0, fats: 0 },
    { keys: ['egg', 'boiled egg'], unit: '1 whole egg', calories: 72, protein: 6, carbs: 0, fats: 5 },
    { keys: ['tandoori chicken', 'chicken tikka', 'grilled chicken', 'chicken breast'], unit: '150g cooked', calories: 250, protein: 45, carbs: 3, fats: 6 },
    { keys: ['chicken curry', 'butter chicken'], unit: '1 cup (~220g)', calories: 340, protein: 28, carbs: 10, fats: 21 },
    { keys: ['biryani'], unit: '1 cup (~220g)', calories: 330, protein: 14, carbs: 42, fats: 12 },
    { keys: ['sabzi', 'bhindi', 'aloo gobi', 'mixed veg'], unit: '1 cup', calories: 140, protein: 3, carbs: 16, fats: 7 },
    { keys: ['whey', 'protein shake'], unit: '1 scoop', calories: 120, protein: 25, carbs: 3, fats: 1 },
    { keys: ['oats', 'oatmeal'], unit: '1 cup cooked (50g dry)', calories: 190, protein: 7, carbs: 33, fats: 3 },
    { keys: ['milk'], unit: '1 cup (240ml)', calories: 120, protein: 8, carbs: 12, fats: 5 },
    { keys: ['banana'], unit: '1 medium banana', calories: 105, protein: 1, carbs: 27, fats: 0 },
    { keys: ['peanut butter'], unit: '1 tbsp', calories: 95, protein: 4, carbs: 3, fats: 8 },
    { keys: ['ghee', 'oil'], unit: '1 tbsp', calories: 120, protein: 0, carbs: 0, fats: 14 },
    { keys: ['chai', 'tea', 'coffee'], unit: '1 cup', calories: 90, protein: 3, carbs: 12, fats: 3 }
  ],

  indianMealTemplates: [
    {
      id: 'pure-veg-day',
      title: '100% Vegetarian Indian Day',
      summary: '~2,025 kcal • 133g Protein',
      badge: 'Pure Veg',
      meals: [
        { slot: 'Breakfast', name: 'Moong Dal Chillas (2) + Hung Curd + ½ Whey', item: '2 Moong Dal Chillas + 200g Hung Curd + ½ scoop whey smoothie', cal: 480, pro: 49, carbs: 50, fats: 9 },
        { slot: 'Lunch', name: 'Soya Chunks Curry + Dal + Raita + 1 Phulka', item: 'Soya Chunks (50g dry) + 1.5 katori Dal/Rajma + Raita + 1 Phulka', cal: 585, pro: 42, carbs: 75, fats: 10 },
        { slot: 'Pre-Workout', name: 'Banana + Whey Shake (Pre-Workout)', item: '1 Banana + 1 scoop Whey/Plant Shake in water', cal: 225, pro: 26, carbs: 30, fats: 1 },
        { slot: 'Dinner', name: 'Paneer/Tofu Bhurji + Sabzi + 2 Phulkas', item: 'Low-Fat Paneer or Tofu Bhurji (120–150g) + Sabzi + 2 Phulkas + Salad', cal: 590, pro: 30, carbs: 64, fats: 20 }
      ]
    },
    {
      id: 'veg-plus-egg-chicken',
      title: 'Veg + Gradual Egg / Chicken Day',
      summary: '~2,045 kcal • 139g Protein',
      badge: 'Veg + Easy Non-Veg',
      meals: [
        { slot: 'Breakfast', name: 'Masala Egg Bhurji + 2 Phulkas/Toast', item: 'Masala Egg Bhurji (2 whole + 3 whites, Indian spices) + 2 Phulkas/Toasts', cal: 415, pro: 34, carbs: 40, fats: 14 },
        { slot: 'Lunch', name: 'Home Dal + Rice/Phulkas + 200g Hung Curd', item: '1.5 katori Dal/Chole + Sabzi + 1 cup Rice or 2 Phulkas + 200g Hung Curd', cal: 570, pro: 36, carbs: 86, fats: 8 },
        { slot: 'Pre-Workout', name: 'Banana + Whey Shake (Pre-Workout)', item: '1 Banana + 1 scoop Whey/Plant Shake', cal: 225, pro: 26, carbs: 30, fats: 1 },
        { slot: 'Dinner', name: 'Tandoori Chicken Tikka + 2 Phulkas + Salad', item: 'Tandoori / Air-Fried Tikka Chicken (150g) + Mint Chutney + 2 Phulkas + Salad', cal: 690, pro: 43, carbs: 60, fats: 18 }
      ]
    }
  ],

  dailyHabits: [
    { id: 'steps', title: 'Daily Steps (7–8k or 15m Bike)', sub: 'Swap walking for cycling if foot feels sore' },
    { id: 'foot', title: '3-Min Foot & Calf Care', sub: 'Gentle wall calf stretch + light arch roll' },
    { id: 'caffeine', title: 'No Caffeine After 3 PM', sub: 'Protects evening workout sleep quality' },
    { id: 'sleep', title: 'Sleep Target (7.5+ hrs)', sub: 'Key recovery lever for fat loss & muscle' }
  ]
};
