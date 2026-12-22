window.RECOMP_DATA = {
  defaultSettings: {
    startDate: new Date().toISOString().slice(0, 10),
    caloriesTarget: 2050,
    proteinTarget: 135,
    carbsTarget: 235,
    fatsTarget: 60,
    waterTargetLiters: 3.0,
    stepsTarget: 7500,
    tonightLightMode: true // 2 sets per exercise for Day 1 / Week 1 ramp-in
  },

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
        '1–2 light warm-up sets on Dumbbell Bench Press'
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
          alt: 'Chest Press Machine',
          sets: 3,
          repRange: '8–10',
          restSec: 120,
          cue: 'Keep elbows ~45° from torso (not flared wide). Lower smoothly for 2 seconds.'
        },
        {
          id: 'cable-row',
          name: 'Seated Cable Row (Neutral Grip)',
          alt: 'Chest-Supported Row Machine',
          sets: 3,
          repRange: '10–12',
          restSec: 90,
          cue: 'Chest tall, pull handle to lower ribs, squeeze shoulder blades together.'
        },
        {
          id: 'db-ohp',
          name: 'Seated Dumbbell Shoulder Press',
          alt: 'Shoulder Press Machine',
          sets: 3,
          repRange: '8–10',
          restSec: 90,
          cue: 'Set bench one notch below upright. Keep ribs tucked so lower back stays flat.'
        },
        {
          id: 'lat-pulldown',
          name: 'Lat Pulldown',
          alt: 'Assisted Pull-Up Machine',
          sets: 3,
          repRange: '10–12',
          restSec: 90,
          cue: 'Grip slightly wider than shoulders. Drive elbows down toward your pockets.'
        },
        {
          id: 'db-curl',
          name: 'Dumbbell Bicep Curls',
          alt: 'Cable EZ-Bar Curls',
          sets: 3,
          repRange: '10–12',
          restSec: 60,
          cue: 'Pin elbows to sides; control the lowering phase without swinging.'
        },
        {
          id: 'tricep-pushdown',
          name: 'Cable Tricep Pushdowns',
          alt: 'Rope Pushdowns',
          sets: 3,
          repRange: '10–12',
          restSec: 60,
          cue: 'Keep elbows locked by ribs and extend smoothly to full lockout.'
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
          alt: 'Hack Squat Machine',
          sets: 3,
          repRange: '8–10',
          restSec: 120,
          footSafe: true,
          cue: 'Hold dumbbell tight to chest, keep entire foot flat, sit between knees.'
        },
        {
          id: 'db-rdl',
          name: 'Dumbbell Romanian Deadlift (RDL)',
          alt: 'Barbell RDL',
          sets: 3,
          repRange: '10–12',
          restSec: 120,
          footSafe: true,
          cue: 'Soft knees, push hips straight back until hamstring stretch, keep back flat.'
        },
        {
          id: 'leg-press',
          name: 'Leg Press Machine',
          alt: 'Pendulum / Hack Squat',
          sets: 3,
          repRange: '10–12',
          restSec: 90,
          footSafe: true,
          cue: 'Feet shoulder-width mid-sled. Stop before lower back peels off the pad.'
        },
        {
          id: 'leg-curl-a',
          name: 'Seated or Lying Leg Curl',
          alt: 'Swiss Ball Hamstring Curl',
          sets: 3,
          repRange: '10–12',
          restSec: 75,
          footSafe: true,
          cue: 'Controlled 2–3 second lowering phase; zero heel strain.'
        },
        {
          id: 'seated-calf',
          name: 'Seated Calf Raise (Optional / Light)',
          alt: 'Skip if heel feels tender',
          sets: 2,
          repRange: '12–15',
          restSec: 60,
          footSafe: true,
          cue: 'Slow 3-second lower. Skip immediately if plantar fasciitis pain > 2/10.'
        },
        {
          id: 'dead-bug',
          name: 'Dead Bugs (or Forearm Plank)',
          alt: '30–45 sec Plank',
          sets: 3,
          repRange: '8/side',
          restSec: 60,
          cue: 'Press lower back gently into mat; exhale as opposite arm and leg extend.'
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
          alt: 'Incline Chest Press Machine',
          sets: 3,
          repRange: '8–10',
          restSec: 120,
          cue: 'Builds upper chest for a broader frame. Lower with control to upper chest.'
        },
        {
          id: 'chest-supported-row',
          name: 'Chest-Supported Row Machine',
          alt: 'One-Arm Dumbbell Row',
          sets: 3,
          repRange: '10–12',
          restSec: 90,
          cue: 'Zero lower-back strain. Pause 1 second at peak squeeze.'
        },
        {
          id: 'assisted-pullup',
          name: 'Assisted Pull-Up Machine',
          alt: 'Neutral-Grip Lat Pulldown',
          sets: 3,
          repRange: '8–10',
          restSec: 90,
          cue: 'Full stretch at the bottom, drive chest toward the bar.'
        },
        {
          id: 'lateral-raise',
          name: 'Dumbbell Lateral Raises',
          alt: 'Cable Lateral Raise',
          sets: 3,
          repRange: '12–15',
          restSec: 60,
          cue: 'Use light weight! Raise slightly forward of your hips up to shoulder height.'
        },
        {
          id: 'face-pull',
          name: 'Cable Face Pulls (Rope)',
          alt: 'Rear Delt Pec Deck',
          sets: 3,
          repRange: '15',
          restSec: 60,
          cue: 'Pull rope toward forehead with thumbs pointing back. Essential for desk posture.'
        },
        {
          id: 'arms-superset',
          name: 'Hammer Curls + Overhead Tricep Ext.',
          alt: '2 sets each alternating',
          sets: 2,
          repRange: '12 each',
          restSec: 60,
          cue: 'Alternate back-to-back to save time while finishing arms cleanly.'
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
          alt: '45° Back Extension',
          sets: 3,
          repRange: '8–10',
          restSec: 120,
          footSafe: true,
          cue: 'Keep weight close to thighs/shins; hinge hips back and squeeze glutes to stand.'
        },
        {
          id: 'hack-squat',
          name: 'Hack Squat or Leg Press',
          alt: 'Goblet Squat',
          sets: 3,
          repRange: '10–12',
          restSec: 120,
          footSafe: true,
          cue: 'Replaces lunges/split squats so your back toes never jam or aggravate your foot.'
        },
        {
          id: 'leg-extension',
          name: 'Leg Extension Machine',
          alt: 'Step-Up (Low Box, pain-free)',
          sets: 3,
          repRange: '12–15',
          restSec: 75,
          footSafe: true,
          cue: 'Pause half a second at the top; lower smoothly without slamming the stack.'
        },
        {
          id: 'leg-curl-b',
          name: 'Lying or Seated Leg Curl',
          alt: 'Cable Pull-Through',
          sets: 3,
          repRange: '10–12',
          restSec: 75,
          footSafe: true,
          cue: 'Keep hips pressed down against the pad throughout every rep.'
        },
        {
          id: 'hip-thrust',
          name: 'Hip Thrust Machine (or DB Bridge)',
          alt: 'Cable Glute Kickback',
          sets: 3,
          repRange: '10–12',
          restSec: 90,
          footSafe: true,
          cue: 'Chin tucked, ribs down, full glute lockout at the top without arching lower back.'
        },
        {
          id: 'pallof-press',
          name: 'Cable Pallof Press (or Knee Raises)',
          alt: 'Cable Woodchoppers',
          sets: 3,
          repRange: '10–12',
          restSec: 60,
          cue: 'Stand sideways to cable, press straight out, resist twisting.'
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
          alt: 'Elliptical if 100% pain-free',
          sets: 1,
          repRange: '30–40 min',
          restSec: 60,
          footSafe: true,
          cue: 'Log minutes under Reps and average resistance/watts under Weight.'
        },
        {
          id: 'bird-dog',
          name: 'Slow Bird-Dogs',
          alt: 'Forearm Plank',
          sets: 3,
          repRange: '8/side',
          restSec: 45,
          cue: 'Keep hips level; pause 2 seconds with arm and leg extended.'
        },
        {
          id: 'desk-mobility',
          name: 'Desk-Posture & Foot Care Flow',
          alt: 'Thoracic + Hip Flexor + Gentle Calf Stretch',
          sets: 1,
          repRange: '10 min',
          restSec: 30,
          footSafe: true,
          cue: 'Gentle wall calf stretch + light frozen water bottle roll under arch (no hard mashing).'
        }
      ]
    }
  ],

  defaultStaples: [
    { id: 'whey', name: 'Whey / Plant Shake (1 scoop)', calories: 120, protein: 25, carbs: 3, fats: 1 },
    { id: 'eggs', name: '2 Whole Eggs + 3 Whites', calories: 200, protein: 28, carbs: 2, fats: 10 },
    { id: 'chicken', name: 'Grilled / Tandoori Chicken (150g)', calories: 250, protein: 45, carbs: 2, fats: 6 },
    { id: 'yogurt', name: 'Greek Yogurt / Skyr (200g)', calories: 130, protein: 19, carbs: 8, fats: 2 },
    { id: 'soya', name: 'Soya Chunks (50g dry)', calories: 170, protein: 26, carbs: 16, fats: 1 },
    { id: 'tofu', name: 'Firm Tofu (150g)', calories: 160, protein: 18, carbs: 4, fats: 8 },
    { id: 'paneer', name: 'Low-Fat Paneer (100g)', calories: 180, protein: 18, carbs: 4, fats: 10 },
    { id: 'dal-rice', name: 'Dal + Rice / 2 Rotis (1 bowl)', calories: 380, protein: 12, carbs: 66, fats: 6 },
    { id: 'banana', name: 'Banana (Pre-Workout)', calories: 105, protein: 1, carbs: 27, fats: 0 },
    { id: 'oats', name: 'Oats (50g dry) + Milk', calories: 260, protein: 11, carbs: 40, fats: 6 }
  ],

  dailyHabits: [
    { id: 'water', title: 'Hydration (2.5–3L)', sub: 'Steady water through desk hours + gym' },
    { id: 'steps', title: 'Daily Steps (7–8k or 15m Bike)', sub: 'Swap walking for cycling if foot feels sore' },
    { id: 'foot', title: '3-Min Foot & Calf Care', sub: 'Gentle wall calf stretch + light arch roll' },
    { id: 'caffeine', title: 'No Caffeine After 3 PM', sub: 'Protects evening workout sleep quality' },
    { id: 'sleep', title: 'Sleep Target (7.5+ hrs)', sub: 'Key recovery lever for fat loss & muscle' }
  ]
};
