window.RECOMP_DATA = {
  staplesVersion: 2,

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

  workoutWrapAround: {
    pre: [
      '60–90 min before: light carb + protein snack (e.g., banana + whey shake, or hung curd + fruit)',
      'Skip caffeine / pre-workout after 2–3 PM so evening lifting does not hurt sleep',
      'Wear supportive, cushioned sneakers (plantar fasciitis protection) and bring 1L water'
    ],
    post: [
      '2–3 min cool-down: gentle wall calf stretch + light chest/shoulder stretch',
      'Eat a 35–45g protein Indian dinner within 1–2 hours (paneer/soya/tofu bhurji, dal + curd, or tikka chicken/eggs)',
      'Log your session below so next week auto-fills your previous weights'
    ]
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

  // Indian-first high-protein staples (Veg core + gentle Indian-style Egg & Chicken options)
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
    { id: 'egg-bhurji', name: 'Masala Egg Bhurji (2 eggs + 3 whites)', calories: 225, protein: 28, carbs: 4, fats: 11, tag: 'Egg' },
    { id: 'tandoori-chicken', name: 'Tandoori / Tikka Chicken (150g)', calories: 250, protein: 45, carbs: 3, fats: 6, tag: 'Chicken' }
  ],

  // Ready-made full-day Indian meal plans (~2,000–2,100 kcal & 130–140g protein)
  indianMealTemplates: [
    {
      id: 'pure-veg-day',
      title: '100% Vegetarian Indian Day',
      summary: '~2,025 kcal • 133g Protein',
      badge: 'Pure Veg',
      meals: [
        { slot: 'Breakfast', item: '2 Moong Dal Chillas + 200g Greek Yogurt / Hung Curd + 1/2 scoop whey in cold coffee/smoothie', cal: 480, pro: 49 },
        { slot: 'Lunch', item: 'Soya Chunks Pulao or Curry (50g dry soya) + 1.5 katori Dal/Rajma + Cucumber Raita + 1 Phulka', cal: 585, pro: 42 },
        { slot: 'Pre-Workout (Evening)', item: '1 Banana + 1 scoop Whey/Plant Shake in water', cal: 225, pro: 26 },
        { slot: 'Post-Workout Dinner', item: 'Low-Fat Paneer or Tofu Bhurji (120–150g) + Sabzi + 2 Phulkas + Sprouts/Salad', cal: 590, pro: 30 },
        { slot: 'Optional Buffer', item: 'Cooking oil/tadka (~1.5 tbsp across the day)', cal: 145, pro: 0 }
      ]
    },
    {
      id: 'veg-plus-egg-chicken',
      title: 'Veg + Gradual Egg / Chicken Day',
      summary: '~2,045 kcal • 139g Protein',
      badge: 'Veg + Easy Non-Veg',
      meals: [
        { slot: 'Breakfast', item: 'Masala Egg Bhurji (2 whole + 3 whites — Indian spices, onion, tomato) + 2 Toasts or 2 Phulkas', cal: 415, pro: 34 },
        { slot: 'Lunch', item: 'Home Veg Meal: 1.5 katori Dal/Chole + Sabzi + 1 cup Rice or 2 Phulkas + 200g Hung Curd', cal: 570, pro: 36 },
        { slot: 'Pre-Workout (Evening)', item: '1 Banana + 1 scoop Whey/Plant Shake', cal: 225, pro: 26 },
        { slot: 'Post-Workout Dinner', item: 'Tandoori / Air-Fried Tikka Chicken (150g — or swap for Soya/Paneer Tikka on veg days) + Mint Chutney + 2 Phulkas + Salad', cal: 690, pro: 43 },
        { slot: 'Optional Buffer', item: 'Cooking oil/tadka (~1.5 tbsp across the day)', cal: 145, pro: 0 }
      ]
    }
  ],

  dailyHabits: [
    { id: 'water', title: 'Hydration (2.5–3L)', sub: 'Steady water through desk hours + gym' },
    { id: 'steps', title: 'Daily Steps (7–8k or 15m Bike)', sub: 'Swap walking for cycling if foot feels sore' },
    { id: 'foot', title: '3-Min Foot & Calf Care', sub: 'Gentle wall calf stretch + light arch roll' },
    { id: 'caffeine', title: 'No Caffeine After 3 PM', sub: 'Protects evening workout sleep quality' },
    { id: 'sleep', title: 'Sleep Target (7.5+ hrs)', sub: 'Key recovery lever for fat loss & muscle' }
  ]
};
