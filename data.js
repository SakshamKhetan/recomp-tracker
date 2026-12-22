window.RECOMP_DATA = {
  appVersion: '5.0',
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
      q: 'How do I pick my weight on Day 1?',
      a: 'Start with the "Start:" hint on each exercise. If you could easily do 5+ more reps at the end of Set 1, bump up slightly for Set 2. If your form shakes or slows way down before rep 8, drop down one step.'
    },
    {
      q: 'What if I am super sore tomorrow (DOMS)?',
      a: 'Dull, tight muscle soreness 24–48 hours after Week 1 is normal (DOMS) and shrinks dramatically by Week 2–3. Light movement and protein help it fade. Sharp joint/heel pain is NOT normal—stop or swap immediately.'
    },
    {
      q: 'How should I breathe while lifting?',
      a: 'Inhale gently as you lower the weight (eccentric), exhale steadily as you push or pull the weight up (effort). Never hold your breath until dizzy.'
    },
    {
      q: 'Dumbbell weight: per hand or total?',
      a: 'Always enter the number printed on ONE dumbbell when the column says "lb/ea" (we calculate total volume automatically!). For machines/barbells ("lbs"), enter total weight.'
    }
  ],

  // weightMode: 'per_hand' | 'total' | 'bodyweight' | 'assisted' | 'cardio'
  workouts: [
    {
      id: 'upper-a',
      shortName: 'Upper A',
      title: 'Day 1 — Upper Body A',
      subtitle: 'Push & Pull Foundations + Zone 2 Bike',
      duration: '~65 min',
      warmup: [
        '5 min easy stationary bike (light sweat, zero fatigue)',
        '10 forward + 10 backward arm circles',
        '15 band pull-aparts or light cable face pulls',
        '10 wall slides / thoracic rotations per side',
        '1–2 light warm-up sets on Exercise 1'
      ],
      cardioFinisher: {
        name: 'Zone 2 Stationary Bike',
        durationMin: 12,
        cue: 'Conversational pace (~125–145 bpm HR). Zero foot impact.'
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
          demoQuery: 'dumbbell bench press proper form beginner',
          cue: 'Keep elbows ~45° from torso (not flared wide). Lower smoothly for 2 seconds.',
          swap: {
            id: 'chest-press-machine',
            name: 'Chest Press Machine',
            repRange: '8–10',
            restSec: 120,
            weightMode: 'total',
            startWeight: '40–60 lb stack',
            demoQuery: 'seated chest press machine proper form',
            cue: 'Adjust seat so handles align with mid-chest. Push smoothly without shrugging shoulders.'
          }
        },
        {
          id: 'cable-row',
          name: 'Seated Cable Row (Neutral Grip)',
          sets: 3,
          repRange: '10–12',
          restSec: 90,
          weightMode: 'total',
          startWeight: '45–60 lb stack',
          demoQuery: 'seated cable row proper form beginner',
          cue: 'Chest tall, pull handle to lower ribs, squeeze shoulder blades together.',
          swap: {
            id: 'machine-row-a',
            name: 'Chest-Supported Row Machine',
            repRange: '10–12',
            restSec: 90,
            weightMode: 'total',
            startWeight: '40–55 lb stack',
            demoQuery: 'chest supported row machine form',
            cue: 'Keep chest planted on pad and pull elbows back toward hips.'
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
          demoQuery: 'seated dumbbell shoulder press proper form',
          cue: 'Set bench one notch below upright. Keep ribs tucked so lower back stays flat.',
          swap: {
            id: 'shoulder-press-machine',
            name: 'Shoulder Press Machine',
            repRange: '8–10',
            restSec: 90,
            weightMode: 'total',
            startWeight: '30–45 lb stack',
            demoQuery: 'machine shoulder press proper form',
            cue: 'Align handles near ear height; press smoothly without locking elbows harshly.'
          }
        },
        {
          id: 'lat-pulldown',
          name: 'Lat Pulldown',
          sets: 3,
          repRange: '10–12',
          restSec: 90,
          weightMode: 'total',
          startWeight: '50–65 lb stack',
          demoQuery: 'lat pulldown proper form beginner',
          cue: 'Grip slightly wider than shoulders. Drive elbows down toward your pockets.',
          swap: {
            id: 'assisted-pullup-a',
            name: 'Assisted Pull-Up Machine',
            repRange: '8–10',
            restSec: 90,
            weightMode: 'assisted',
            startWeight: '60–80 lb counterweight',
            demoQuery: 'assisted pull up machine proper form',
            cue: 'More counterweight = easier. Progress by lowering assist weight over time.'
          }
        },
        {
          id: 'db-curl',
          name: 'Dumbbell Bicep Curls',
          sets: 3,
          repRange: '10–12',
          restSec: 60,
          weightMode: 'per_hand',
          startWeight: '10–15 lb each hand',
          demoQuery: 'dumbbell bicep curl proper form',
          cue: 'Pin elbows to sides; control the lowering phase without swinging.',
          swap: {
            id: 'cable-curl',
            name: 'Cable EZ-Bar Curls',
            repRange: '10–12',
            restSec: 60,
            weightMode: 'total',
            startWeight: '25–35 lb stack',
            demoQuery: 'cable bicep curl proper form',
            cue: 'Keep constant tension and elbows tucked beside ribs.'
          }
        },
        {
          id: 'tricep-pushdown',
          name: 'Cable Tricep Pushdowns',
          sets: 3,
          repRange: '10–12',
          restSec: 60,
          weightMode: 'total',
          startWeight: '25–35 lb stack',
          demoQuery: 'cable tricep rope pushdown proper form',
          cue: 'Keep elbows locked by ribs and extend smoothly to full lockout.',
          swap: {
            id: 'tricep-dip-machine',
            name: 'Tricep Dip / Pressdown Machine',
            repRange: '10–12',
            restSec: 60,
            weightMode: 'total',
            startWeight: '40–60 lb stack',
            demoQuery: 'seated tricep dip machine proper form',
            cue: 'Keep shoulders down away from ears and push smoothly.'
          }
        }
      ]
    },
    {
      id: 'lower-a',
      shortName: 'Lower A',
      title: 'Day 2 — Lower Body A',
      subtitle: 'Quad & Core Focus (Foot-Safe)',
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
          id: 'goblet-squat',
          name: 'Goblet Squat',
          sets: 3,
          repRange: '8–10',
          restSec: 120,
          weightMode: 'total',
          footSafe: true,
          standingFootLoad: true,
          startWeight: '20–30 lb single DB',
          demoQuery: 'goblet squat proper form beginner',
          cue: 'Hold one dumbbell tight to chest, keep entire foot flat, sit between knees.',
          swap: {
            id: 'hack-squat-a',
            name: 'Hack Squat / Leg Press (Foot-Gentle)',
            repRange: '8–10',
            restSec: 120,
            weightMode: 'total',
            footSafe: true,
            startWeight: '70–90 lb total',
            demoQuery: 'hack squat machine proper form beginner',
            cue: 'Great swap when heel feels tender—keep whole foot flat against sled.'
          }
        },
        {
          id: 'db-rdl',
          name: 'Dumbbell Romanian Deadlift (RDL)',
          sets: 3,
          repRange: '10–12',
          restSec: 120,
          weightMode: 'per_hand',
          footSafe: true,
          startWeight: '15–25 lb each hand',
          demoQuery: 'dumbbell romanian deadlift proper form beginner',
          cue: 'Soft knees, push hips straight back until hamstring stretch, keep back flat.',
          swap: {
            id: 'back-extension-a',
            name: '45° Back / Hip Extension',
            repRange: '10–12',
            restSec: 90,
            weightMode: 'bodyweight',
            footSafe: true,
            startWeight: 'Bodyweight',
            demoQuery: '45 degree back extension glutes hamstrings form',
            cue: 'Hinge at the hips (not lower back), squeeze glutes to rise to neutral.'
          }
        },
        {
          id: 'leg-press',
          name: 'Leg Press Machine',
          sets: 3,
          repRange: '10–12',
          restSec: 90,
          weightMode: 'total',
          footSafe: true,
          startWeight: '90–110 lb total',
          demoQuery: 'leg press machine proper form beginner',
          cue: 'Feet shoulder-width mid-sled. Stop before lower back peels off the pad.',
          swap: {
            id: 'leg-ext-swap-a',
            name: 'Leg Extension Machine',
            repRange: '12–15',
            restSec: 75,
            weightMode: 'total',
            footSafe: true,
            startWeight: '50–70 lb stack',
            demoQuery: 'leg extension machine proper form',
            cue: 'Align knee with machine pivot; smooth pause at top.'
          }
        },
        {
          id: 'leg-curl-a',
          name: 'Seated or Lying Leg Curl',
          sets: 3,
          repRange: '10–12',
          restSec: 75,
          weightMode: 'total',
          footSafe: true,
          startWeight: '50–65 lb stack',
          demoQuery: 'seated leg curl machine proper form',
          cue: 'Controlled 2–3 second lowering phase; zero heel strain.',
          swap: {
            id: 'swiss-ball-curl',
            name: 'Lying Leg Curl Machine',
            repRange: '10–12',
            restSec: 75,
            weightMode: 'total',
            footSafe: true,
            startWeight: '45–60 lb stack',
            demoQuery: 'lying leg curl machine proper form',
            cue: 'Keep hips pressed flat against the pad on every rep.'
          }
        },
        {
          id: 'seated-calf',
          name: 'Seated Calf Raise (Optional / Light)',
          sets: 2,
          repRange: '12–15',
          restSec: 60,
          weightMode: 'total',
          footSafe: true,
          autoSkipWhenFootSore: true,
          startWeight: '25–35 lb light',
          demoQuery: 'seated calf raise proper form',
          cue: 'Slow 3-second lower. Auto-skipped whenever your Foot Check-In is 3+/5.',
          swap: {
            id: 'tibialis-stretch',
            name: 'Gentle Seated Ankle Mobility (Zero Load)',
            repRange: '12',
            restSec: 45,
            weightMode: 'bodyweight',
            footSafe: true,
            startWeight: 'Bodyweight',
            demoQuery: 'plantar fasciitis gentle calf stretch mobility',
            cue: 'Slow ankle circles and gentle towel stretch—zero sharp pain.'
          }
        },
        {
          id: 'dead-bug',
          name: 'Dead Bugs (or 45s Forearm Plank)',
          sets: 3,
          repRange: '8–10',
          restSec: 60,
          weightMode: 'bodyweight',
          hasHoldTimerSec: 45,
          startWeight: 'Bodyweight (reps/side)',
          demoQuery: 'dead bug core exercise proper form',
          cue: 'Press lower back gently into mat; exhale as opposite arm and leg extend.',
          swap: {
            id: 'forearm-plank',
            name: 'Forearm Plank (Timed)',
            repRange: '45',
            restSec: 60,
            weightMode: 'bodyweight',
            hasHoldTimerSec: 45,
            startWeight: 'Bodyweight (seconds)',
            demoQuery: 'forearm plank proper form beginner',
            cue: 'Squeeze glutes and brace abs; keep straight line from shoulders to heels.'
          }
        }
      ]
    },
    {
      id: 'upper-b',
      shortName: 'Upper B',
      title: 'Day 3 — Upper Body B',
      subtitle: 'Back, Shoulders & Desk-Posture + Zone 2 Row/Bike',
      duration: '~65 min',
      warmup: [
        '5 min easy rowing machine or stationary bike',
        '10 thoracic spine rotations per side',
        '15 band pull-aparts or light face pulls',
        '10 shoulder dislocates / wall slides',
        '1–2 light warm-up sets on Incline DB Press'
      ],
      cardioFinisher: {
        name: 'Zone 2 Rower or Bike',
        durationMin: 12,
        cue: 'Smooth, steady rhythm (~125–145 bpm). Great posture + stamina builder.'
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
          demoQuery: 'incline dumbbell bench press proper form',
          cue: 'Builds upper chest for a broader frame. Lower with control to upper chest.',
          swap: {
            id: 'incline-chest-machine',
            name: 'Incline Chest Press Machine',
            repRange: '8–10',
            restSec: 120,
            weightMode: 'total',
            startWeight: '40–55 lb stack',
            demoQuery: 'incline chest press machine proper form',
            cue: 'Plant feet flat, retract shoulder blades, push smoothly.'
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
          demoQuery: 'chest supported row machine proper form',
          cue: 'Zero lower-back strain. Pause 1 second at peak squeeze.',
          swap: {
            id: 'one-arm-db-row',
            name: 'One-Arm Dumbbell Row',
            repRange: '10–12',
            restSec: 90,
            weightMode: 'per_hand',
            startWeight: '20–25 lb each hand',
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
          demoQuery: 'assisted pull up machine proper form',
          cue: 'Full stretch at bottom, drive chest toward bar. Lower assist weight = stronger!',
          swap: {
            id: 'neutral-lat-pulldown',
            name: 'Neutral-Grip Lat Pulldown',
            repRange: '10–12',
            restSec: 90,
            weightMode: 'total',
            startWeight: '50–65 lb stack',
            demoQuery: 'close neutral grip lat pulldown form',
            cue: 'Palms facing each other; pull handle cleanly to upper chest.'
          }
        },
        {
          id: 'lateral-raise',
          name: 'Dumbbell Lateral Raises',
          sets: 3,
          repRange: '12–15',
          restSec: 60,
          weightMode: 'per_hand',
          startWeight: '7.5–10 lb each (light!)',
          demoQuery: 'dumbbell lateral raise proper form beginner',
          cue: 'Use light weight! Raise slightly forward of your hips up to shoulder height.',
          swap: {
            id: 'cable-lateral-raise',
            name: 'Cable Lateral Raise',
            repRange: '12–15',
            restSec: 60,
            weightMode: 'total',
            startWeight: '5–10 lb stack',
            demoQuery: 'single arm cable lateral raise form',
            cue: 'Set pulley to wrist height; smooth arc out to shoulder level.'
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
          demoQuery: 'cable face pull proper form posture',
          cue: 'Pull rope toward forehead with thumbs pointing back. Essential for desk posture.',
          swap: {
            id: 'rear-delt-pec-deck',
            name: 'Rear Delt Pec Deck Machine',
            repRange: '15',
            restSec: 60,
            weightMode: 'total',
            startWeight: '30–45 lb stack',
            demoQuery: 'rear delt fly machine proper form',
            cue: 'Sweep arms wide without shrugging traps; squeeze rear shoulders.'
          }
        },
        {
          id: 'arms-superset',
          name: 'Hammer Curls + Overhead Tricep Ext.',
          sets: 2,
          repRange: '12',
          restSec: 60,
          weightMode: 'per_hand',
          startWeight: '10–15 lb DBs / 25 lb cable',
          demoQuery: 'dumbbell hammer curl and cable overhead tricep extension',
          cue: 'Alternate back-to-back to save time while finishing arms cleanly.',
          swap: {
            id: 'preacher-curl-pushdown',
            name: 'Machine Curl + Cable Pushdown',
            repRange: '12',
            restSec: 60,
            weightMode: 'total',
            startWeight: '30 lb stack',
            demoQuery: 'machine bicep curl proper form',
            cue: 'Great when dumbbell rack is crowded.'
          }
        }
      ]
    },
    {
      id: 'lower-b',
      shortName: 'Lower B',
      title: 'Day 4 — Lower Body B',
      subtitle: 'Glute, Hamstring & Core Focus (Foot-Safe)',
      duration: '~60 min',
      warmup: [
        '5 min easy stationary bike',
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
            demoQuery: 'cable pull through proper form',
            cue: 'Face away from low pulley, hinge hips back, drive hips through.'
          }
        },
        {
          id: 'hack-squat',
          name: 'Hack Squat or Leg Press',
          sets: 3,
          repRange: '10–12',
          restSec: 120,
          weightMode: 'total',
          footSafe: true,
          startWeight: '70–100 lb total',
          demoQuery: 'hack squat machine proper form beginner',
          cue: 'Replaces lunges/split squats so your back toes never jam or aggravate your foot.',
          swap: {
            id: 'goblet-squat-b',
            name: 'Goblet Squat',
            repRange: '10–12',
            restSec: 120,
            weightMode: 'total',
            footSafe: true,
            standingFootLoad: true,
            startWeight: '20–30 lb single DB',
            demoQuery: 'goblet squat proper form',
            cue: 'Chest tall, heels grounded, smooth depth.'
          }
        },
        {
          id: 'leg-extension',
          name: 'Leg Extension Machine',
          sets: 3,
          repRange: '12–15',
          restSec: 75,
          weightMode: 'total',
          footSafe: true,
          startWeight: '50–70 lb stack',
          demoQuery: 'leg extension machine proper form',
          cue: 'Pause half a second at the top; lower smoothly without slamming the stack.',
          swap: {
            id: 'wall-sit',
            name: 'Supported Wall Sit (Timed)',
            repRange: '40',
            restSec: 75,
            weightMode: 'bodyweight',
            footSafe: true,
            hasHoldTimerSec: 40,
            startWeight: 'Bodyweight (seconds)',
            demoQuery: 'wall sit proper form',
            cue: 'Back flat on wall, thighs parallel, breathe steadily.'
          }
        },
        {
          id: 'leg-curl-b',
          name: 'Lying or Seated Leg Curl',
          sets: 3,
          repRange: '10–12',
          restSec: 75,
          weightMode: 'total',
          footSafe: true,
          startWeight: '50–65 lb stack',
          demoQuery: 'lying leg curl machine proper form',
          cue: 'Keep hips pressed down against the pad throughout every rep.',
          swap: {
            id: 'seated-curl-b',
            name: 'Seated Leg Curl Machine',
            repRange: '10–12',
            restSec: 75,
            weightMode: 'total',
            footSafe: true,
            startWeight: '50–65 lb stack',
            demoQuery: 'seated leg curl proper form',
            cue: 'Lock lap pad snugly over thighs; slow 2-sec return.'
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
          demoQuery: 'hip thrust machine proper form beginner',
          cue: 'Chin tucked, ribs down, full glute lockout at the top without arching lower back.',
          swap: {
            id: 'db-glute-bridge',
            name: 'Floor Dumbbell Glute Bridge',
            repRange: '12–15',
            restSec: 75,
            weightMode: 'total',
            footSafe: true,
            startWeight: '20–30 lb DB',
            demoQuery: 'dumbbell glute bridge proper form',
            cue: 'Rest DB on hips on a mat, drive through heels, squeeze glutes at top.'
          }
        },
        {
          id: 'pallof-press',
          name: 'Cable Pallof Press (or Knee Raises)',
          sets: 3,
          repRange: '10–12',
          restSec: 60,
          weightMode: 'total',
          startWeight: '15–25 lb stack',
          demoQuery: 'cable pallof press proper form',
          cue: 'Stand sideways to cable, press straight out, resist twisting.',
          swap: {
            id: 'captains-chair-knee',
            name: "Captain's Chair Knee Raises",
            repRange: '10–12',
            restSec: 60,
            weightMode: 'bodyweight',
            startWeight: 'Bodyweight',
            demoQuery: 'captains chair knee raises proper form',
            cue: 'Curl pelvis up gently rather than just swinging legs.'
          }
        }
      ]
    },
    {
      id: 'stamina-day',
      shortName: 'Day 5 Cardio',
      title: 'Optional Day 5 — Stamina & Mobility',
      subtitle: 'Low-Impact Endurance + Core + Foot/Desk Care',
      duration: '~45–50 min',
      warmup: [
        '5 min very easy spin on stationary bike to warm joints',
        '30 sec doorway chest stretch + 30 sec hip-flexor stretch per side'
      ],
      cardioFinisher: {
        name: 'Zone 2 Bike / Rower / Elliptical',
        durationMin: 35,
        cue: 'Keep HR ~125–145 bpm. Weeks 5+: finish with 4×(1 min brisk / 2 min easy).'
      },
      exercises: [
        {
          id: 'zone2-main',
          name: 'Zone 2 Endurance Block (Bike / Rower)',
          sets: 1,
          repRange: '35',
          restSec: 60,
          weightMode: 'cardio',
          footSafe: true,
          startWeight: 'Level 4–6 (conversational)',
          demoQuery: 'rowing machine proper form beginner',
          cue: 'Use the interactive Cardio Timer below! Log resistance level and minutes.',
          swap: {
            id: 'elliptical-zone2',
            name: 'Elliptical Zone 2 (Pain-Free Only)',
            repRange: '35',
            restSec: 60,
            weightMode: 'cardio',
            footSafe: true,
            startWeight: 'Level 5–7',
            demoQuery: 'zone 2 cardio heart rate guide',
            cue: 'Switch back to stationary bike if your heel feels any pressure.'
          }
        },
        {
          id: 'bird-dog',
          name: 'Slow Bird-Dogs',
          sets: 3,
          repRange: '8–10',
          restSec: 45,
          weightMode: 'bodyweight',
          startWeight: 'Bodyweight (reps/side)',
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
            demoQuery: 'forearm plank proper form',
            cue: 'Brace abs tightly and breathe steadily.'
          }
        },
        {
          id: 'desk-mobility',
          name: 'Desk-Posture & Foot Care Flow',
          sets: 1,
          repRange: '10',
          restSec: 30,
          weightMode: 'bodyweight',
          footSafe: true,
          startWeight: '10 minutes',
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
            demoQuery: 'open book thoracic rotation stretch',
            cue: 'Slow deep breaths—releases tight software-engineer upper back & hips.'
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
