// ============================================================================
//  ISLA AND THE SPRINKLETON SCRIBBLES: THE STORY (game 6, all original)
//  Isla is home in Scottsdale. Something rattles in her closet: Mischa
//  Moonbat, a pint-sized purple bat in enormous sneakers who calls herself
//  the most fearsome villain in seven worlds. Mischa's Notebook of Grudges
//  fell in the Wishing Fountain of Sprinkleton, and every grudge she ever
//  wrote came to life as a grumpy ink Scribbler. Now the Scribblers are
//  draining the colour out of the whole candy-pastel world, right before the
//  Rainbow Jubilee. It is absolutely, completely, one hundred percent not
//  Mischa's fault. (It is entirely Mischa's fault.)
//  Lines that start with "!" are story beats: one word, spelled right there.
// ============================================================================
window.STORY = (function () {
  var NAMES = {
    isla: "Isla", mischa: "Mischa Moonbat", biscuit: "Biscuit", puff: "Puff", ferdinand: "Ferdinand", snooze: "Snooze", twinkle: "Twinkle", glimmer: "Glimmer",
    mom: "Mom", dad: "Dad", narrator: "", grudge: "The Grand Grudge", mayor: "Mayor Marmalade", pepper: "Pepper the Mail Hamster", coach: "Coach Clover",
    doc: "Dr. Hootenanny", nutmeg: "Nutmeg", waffles: "Waffles", tulip: "Tulip", bramble: "Bramble", scribbler: "A Scribbler",
  };
  var COLORS = { mischa: "#c8a8ff", biscuit: "#ffb8c8", puff: "#7ae0c0", snooze: "#ffb0d0", twinkle: "#ffd84a", glimmer: "#ffa8d8", ferdinand: "#8ac85a" };
  var CHEERS = {
    mischa: ["Ha! Obviously.", "That's going in my notebook. The NICE notebook.", "Not bad, Spelly!", "I taught her that. Probably.", "Fearsome spelling!"],
    biscuit: ["Sweet!", "Fresh from the oven!", "Purr-fect!", "Sugar-tastic!"],
    puff: ["Woof-hoo!", "Fluff-tastic!", "Up, up, UP!", "Good speller! Best speller!"],
    snooze: ["Mm. Nice.", "Zzz... yay.", "That was so good I almost woke up.", "Five stars. Zzz."],
    twinkle: ["Spelled with care, beyond compare!", "Shining bright, you got it right!"],
    glimmer: ["Letter by letter, better and better!", "Twinkle, sparkle, nicely done!"],
  };
  var CLUES = {};
  var QUEST_INTRO = [["isla", "See the gold mark over somebody's head? That means they need a hand."], ["mischa", "Helping people. Ugh. Fine. But I'm not ENJOYING it."]];
  var POOLS = {};

  // ------------------------------------------------------------------ townsfolk (original critters)
  var MOM = { hair: "wavy", hairColor: "#5a3a22", top: "#c84a6a", eyes: "#4a6a3a", scale: 1.2 }, DAD = { hair: "messy", hairColor: "#4a3020", top: "#3a6a9a", glasses: "#2a2a2a", eyes: "#4a3a2a", scale: 1.25 };
  var FERDINAND = "ferdinand";
  var MAYOR = { fur: "#fff8f0", ear: "sheep", wool: "#ffffff", earColor: "#f0d0c0", outfit: { kind: "vest", color: "#7a5ad8", color2: "#ffd84a" }, hat: "crown", scale: 1.15, mouth: "smile" };
  var PEPPER = { fur: "#f4c890", light: "#fff4e4", ear: "mouse", inner: "#ffb8c8", outfit: { kind: "overalls", color: "#5ab8ff" }, hat: "cap", hatColor: "#ff5a6a", holds: "letter", scale: 0.85 };
  var COACH = { fur: "#c8a070", light: "#f4e4c8", ear: "bear", outfit: { kind: "sweater", color: "#6ad88a", color2: "#ffffff" }, hat: "cap", hatColor: "#ffd84a", scale: 1.25, mouth: "wide" };
  var DOC = { fur: "#b89a7a", light: "#f4e8d8", ear: "cat", earTips: "#8a6a4a", outfit: { kind: "apron", color: "#ffffff", color2: "#5ab8ff", pattern: "dots" }, scale: 1.1, eyeS: 1.3 };
  var NUTMEG = { fur: "#d8a070", light: "#fff0e0", ear: "bunny", inner: "#ffc8d8", outfit: { kind: "dress", color: "#ffd84a", color2: "#ffffff" }, hat: "bow", hatColor: "#ff7ab0", holds: "basket" };
  var WAFFLES = { fur: "#ffe8a0", light: "#ffffff", ear: "duck", outfit: { kind: "scarf", color: "#5ab8ff", color2: "#ffffff" }, hat: "beret", hatColor: "#ff6a9a", scale: 0.95 };
  var TULIP = { fur: "#ffc8d8", light: "#fff4f8", ear: "bear", inner: "#ff9ab8", outfit: { kind: "dress", color: "#a8e0ff", color2: "#ffffff" }, hat: "flowercrown", holds: "balloon", holdColor: "#ffd84a", scale: 0.9 };
  var BRAMBLE = { fur: "#9a8ad8", light: "#efeaff", ear: "bunny", outfit: { kind: "overalls", color: "#e8a04a" }, hat: "boater", holds: "broom", scale: 1.05 };
  var NPCS = {
    home: [
      { id: "mom", name: "Mom", model: MOM, at: [7.5, 1.5], wander: 1.2, lines: [["mom", "Your closet has been making noises all morning. I assumed it was your laundry trying to escape."], ["mom", "Whatever you're doing up there, sweetheart, please don't let it be on fire."]] },
      { id: "dad", name: "Dad", model: DAD, at: [3, 4], wander: 1.5, lines: [["dad", "I just saw a purple bat in sneakers run past the kitchen with a toaster. I'm choosing not to think about it."], ["dad", "If anyone needs me, I'll be making pancakes. Emergency pancakes."]] },
    ],
    meadow: [
      { id: "ferdinand", name: "Ferdinand the Ferryman", critter: FERDINAND, at: [14.5, -35], wander: 0.8, quest: "floats",
        lines: [["ferdinand", "Ribbit. Pardon me. Ferdinand, ferryman of the Sprinkle River, at your service. Sixty-two years and never once on time."], ["ferdinand", "The river used to be pink lemonade-colored. Now look at it. Gray as old dishwater. Disgraceful."]] },
      { id: "nutmeg", name: "Nutmeg", critter: NUTMEG, at: [-4, -11], wander: 2,
        lines: [["nutmeg", "Are you a HUMAN? A real one? With a NOSE in the middle? Amazing!"], ["nutmeg", "I was picking berries when a grumpy scribble yelled 'HMPH' at me and the berries turned gray. Rude!"]] },
    ],
    town: [
      { id: "mayor", name: "Mayor Marmalade", critter: MAYOR, at: [6, -4], wander: 1, quest: "jars",
        lines: [["mayor", "Welcome to Sprinkleton! Population: lovely. Problems: one hundred and twelve grumpy scribbles."], ["mayor", "The Rainbow Jubilee is in three days. Three! And my town is the color of a rainy Tuesday."]] },
      { id: "pepper", name: "Pepper the Mail Hamster", critter: PEPPER, at: [-10, 6], wander: 2,
        lines: [["pepper", "Mail! Mail! I deliver everything! Letters, parcels, gossip!"], ["pepper", "I delivered Mischa's Jubilee invitation last spring. She ate it. She said she thought it was a cracker."]] },
      { id: "waffles", name: "Waffles", critter: WAFFLES, at: [12, 10], wander: 1.5,
        lines: [["waffles", "Quack. I'm an artist. I paint. Well, I DID paint. Now all my paints are gray. Gray, gray, gray, and a slightly darker gray."]] },
    ],
    sky: [
      { id: "tulip", name: "Tulip", critter: TULIP, at: [6, 6], wander: 1.5, quest: "kites",
        lines: [["tulip", "I came up here on a balloon to fly my kites. Then the wind took them. Then the balloon popped. It has been a day."], ["tulip", "Puff is the fastest cloud-rider in the whole sky. Don't tell him I said so. His head will get even fluffier."]] },
    ],
    park: [
      { id: "coach", name: "Coach Clover", critter: COACH, at: [-6, 8], wander: 1.5, quest: "balls",
        lines: [["coach", "WELCOME, ATHLETES! To the SPRINKLETON CUP! I only have ONE volume and it is THIS ONE!"], ["coach", "The Scribblers challenged us to the Cup. If they win, they get the park. If we win, they have to be NICE. For a WHOLE DAY!"]] },
      { id: "bramble", name: "Bramble", critter: BRAMBLE, at: [10, -6], wander: 1.2,
        lines: [["bramble", "I keep the grass tidy. A Scribbler drew a mustache on my lawnmower. I am... trying to stay calm."]] },
    ],
    slumber: [
      { id: "doc", name: "Dr. Hootenanny", critter: DOC, at: [-8, 4], wander: 1, quest: "socks",
        lines: [["doc", "I'm the doctor of Slumber Hill. My patient Snooze has been asleep for six days. That's a record. Even for him."], ["doc", "Please don't wake him too suddenly. Last time he woke up suddenly, he fell asleep again. Very suddenly."]] },
    ],
    stars: [],
    castle: [],
    jubilee: [
      { id: "mayor", name: "Mayor Marmalade", critter: MAYOR, at: [6, -4], wander: 1,
        lines: [["mayor", "Look at my town! Pinker than pink! Yellower than yellow! I may cry. I am crying. It's fine."]] },
      { id: "pepper", name: "Pepper the Mail Hamster", critter: PEPPER, at: [-10, 6], wander: 2,
        lines: [["pepper", "Special delivery for Mischa Moonbat: a Jubilee invitation. Please don't eat this one."]] },
      { id: "waffles", name: "Waffles", critter: WAFFLES, at: [12, 10], wander: 1.5,
        lines: [["waffles", "I painted a portrait of you, Isla! It's mostly a sprinkle. A big sprinkle. Art is personal."]] },
    ],
  };

  // ------------------------------------------------------------------ side quests: four things each, one word each
  var QUESTS = {
    floats: { world: "meadow", giver: "ferdinand", title: "Ferdinand's Fishing Floats", item: "ball",
      ask: [["ferdinand", "Ribbit. Four of my fishing floats bobbed away downriver. Red and white, like little peppermints. Would you fetch them, young speller?"]],
      remind: [["ferdinand", "Four floats. They like the reeds by the bank. I suspect they enjoy the view."]],
      thanks: [["ferdinand", "All four! Splendid. I shall now go fishing and catch absolutely nothing, as is tradition."]],
      spots: [[-18, -9], [16, -12], [-22, -35], [22, -34]], reward: { favor: true } },
    jars: { world: "town", giver: "mayor", title: "The Mayor's Sprinkle Jars", item: "egg",
      ask: [["mayor", "The Scribblers knocked over four jars of Jubilee sprinkles and rolled them all over town! Could you find them, dear? The Jubilee is NOTHING without sprinkles."]],
      remind: [["mayor", "Four sprinkle jars. Round and glittery. Probably under something grumpy."]],
      thanks: [["mayor", "All four jars! Hooray! I'm so happy I could sprinkle! I mean twinkle. I mean both."]],
      spots: [[-16, -10], [16, -12], [-4, 16], [18, 4]], reward: { favor: true } },
    kites: { world: "sky", giver: "tulip", title: "Tulip's Runaway Kites", item: "kite",
      ask: [["tulip", "My four kites blew off to the far clouds. Could you get them back? They're the pink diamond-shaped ones. Obviously."]],
      remind: [["tulip", "Four pink kites, tangled in the clouds somewhere. They're probably having more fun than me."]],
      thanks: [["tulip", "All my kites! You're the best. Puff, you're the second best. Don't pout."]],
      spots: [[-14, -8], [14, -12], [-16, 10], [12, 14]], reward: { favor: true } },
    balls: { world: "park", giver: "coach", title: "Coach Clover's Lost Balls", item: "ball",
      ask: [["coach", "FOUR of my practice balls are MISSING! The Scribblers KICKED them into the BUSHES! Bring them BACK, ATHLETE!"]],
      remind: [["coach", "FOUR BALLS! BUSHES! GO GO GO!"]],
      thanks: [["coach", "ALL FOUR! You have the heart of a CHAMPION! And the eyesight of a HAWK!"]],
      spots: [[-18, -6], [18, -8], [-14, 14], [16, 14]], reward: { favor: true } },
    socks: { world: "slumber", giver: "doc", title: "Snooze's Lost Slippers", item: "sack",
      ask: [["doc", "Snooze sleepwalks. Last night he sleepwalked out of all four of his fuzzy slippers. Could you collect them? He gets cold toes."]],
      remind: [["doc", "Four fuzzy slippers on Slumber Hill. Snooze kicks them off when he dreams about dancing."]],
      thanks: [["doc", "All four slippers! Warm toes, happy marshmallow. Thank you, dear."]],
      spots: [[-16, -8], [16, -6], [-12, 14], [14, 12]], reward: { favor: true } },
  };

  // ------------------------------------------------------------------ the chapters
  // plan: the challenge's words in js/plan.js. Story beats: ["!", word, who, line, goal].
  var WORLDS = [
    // ================================================================= 1. HOME SWEET HOME
    { id: "home", world: "home", set: "home", num: 1, part: "Saturday Morning", name: "Home Sweet Home", blurb: "A rattle in the closet, a bat in enormous sneakers, and a portal made of a hula hoop and a toaster.",
      letters: "PORTAL", color: "#ffb8d4", music: "home",
      arrive: [
        ["isla", "Saturday morning in Scottsdale. No school, no homework, and Dad is making pancakes. Perfect."],
        ["isla", "Except my closet has been rattling since breakfast. Rattle, rattle, THUMP."],
        ["mischa", "(from inside the closet) Nobody open this closet! There is DEFINITELY not a fearsome villain in here!"],
        ["isla", "...Okay. That's new."],
      ],
      gotAll: [["isla", "P-O-R-T-A-L. A portal is a doorway to somewhere else. I have a VERY strange feeling about today."]],
      notYet: [["mischa", "The machine needs six letters to work. P, O, R, T, A, L. They're scattered all over your house. Because I dropped them. Because I was running. Don't ask."]],
      stages: [
        { team: [], enc: { plan: "home:0", type: "puzzle", title: "Something in the Closet", goal: "Every word yanks one thing out of the overstuffed closet!", done: "The closet is empty! Well. Almost.", music: "mischief" },
          start: [["isla", "If I pull things out one at a time, I'll find whatever's making that noise."], ["mischa", "(from inside) Please do NOT pull things out one at a time!"]],
          after: [["mischa", "TA-DAAA! It is I! Mischa Moonbat! The most fearsome villain in SEVEN worlds! Tremble!"], ["isla", "You're... the size of a pineapple."], ["mischa", "A FEARSOME pineapple. Look at these sneakers. Do you see these sneakers? Villain sneakers."],
            ["!", "materialize", "mischa", "I made my portal materialize in your closet because I need the best speller in seven worlds. Also, you were the closest.", "Spell what Mischa's portal did!"],
            ["isla", "You need a SPELLER? For what?"], ["mischa", "Small problem back home. Tiny. Itsy. Barely worth mentioning. My whole world is turning gray. Anyway! Let's go!"]] },
        { team: ["mischa"], enc: { plan: "home:1", type: "puzzle", title: "Mischa's Mess", goal: "Every word whooshes one toy back where it belongs!", done: "The playroom is tidy!", music: "mischief" },
          start: [["mom", "(from downstairs) Isla? Why does it sound like a tornado is in the playroom?"], ["isla", "Mischa! You knocked over EVERYTHING."], ["mischa", "I was looking for snacks. And spare parts. And also I tripped. Villains trip sometimes. It's in the handbook."]],
          after: [["mischa", "Wow. You're tidy. That's so annoying. I respect it."], ["isla", "Now tell me the WHOLE story. What happened to your world?"],
            ["mischa", "So. I keep a Notebook of Grudges. Everyone who's ever wronged me. Biscuit gave me the second-biggest cupcake. Puff splashed me with a cloud. The mailman exists."],
            ["mischa", "And the notebook fell in the Wishing Fountain. And every grudge I ever wrote came alive as a grumpy little scribble. And they're draining all the colors. It is NOT my fault."], ["isla", "It's a little bit your fault."], ["mischa", "It's a LITTLE bit my fault."]] },
        { team: ["mischa"], gate: true, enc: { plan: "home:2", type: "puzzle", title: "The Portal Machine", goal: "Every word bolts on one part of Mischa's portal machine!", done: "The portal is ready!", music: "web" },
          start: [["mischa", "Behold! My portal machine! A hula hoop, a toaster, your mom's hair dryer, three spoons and a very confused alarm clock."], ["isla", "That's my mom's hair dryer!"], ["mischa", "It's a PORTAL dryer now."],
            ["!", "thimble", "mischa", "And one tiny silver thimble. Every portal needs a thimble. I don't know why. I read it on a cereal box.", "Spell the tiny cap that protects your finger when you sew!"]],
          after: [["!", "cul-de-sac", "isla", "If this works, I'm about to leave our quiet little cul-de-sac for a whole other world.", "Spell the name for Isla's dead-end street!"], ["mischa", "Are you ready? Hold my hand. Not because I'm scared. Because it's a rule."], ["isla", "Mom! I'm going to a magic world with a bat! Back by dinner!"], ["mom", "(from downstairs) Take a sweater!"]] },
      ],
      end: ["portal"], hat: "bow",
    },
    // ================================================================= 2. THE SPRINKLE RIVER
    { id: "meadow", world: "meadow", set: "meadow", num: 2, part: "Arrival", name: "The Sprinkle River", blurb: "Stepping stones, a wobbly bridge, and a frog who has never once been on time.",
      letters: "SPLASH", color: "#9af0e0", music: "home",
      arrive: [
        ["isla", "We're... we're here. Wherever here is. It smells like strawberries and warm cookies."],
        ["mischa", "Welcome to Sprinkleton! Land of candy trees, sprinkle rivers, and many, many people who have wronged me."],
        ["!", "eureka", "isla", "Eureka! Look at those trees. They're LOLLIPOPS!", "Spell what you shout when you discover something!"],
        ["mischa", "Wait until you see them in color. They used to be pinker. Everything used to be pinker."],
      ],
      gotAll: [["isla", "S-P-L-A-S-H. Ferdinand says that's what the river does to people who don't spell carefully."]],
      notYet: [["ferdinand", "Ribbit. The ferry won't leave until you've found all six letters by the river. S, P, L, A, S, H. Frog rules."]],
      stages: [
        { team: ["mischa"], enc: { plan: "meadow:0", type: "puzzle", title: "The Stepping Stones", goal: "Every word lets Isla hop to the next stepping stone across the river!", done: "Across the river!", music: "mischief" },
          start: [["mischa", "We have to cross the Sprinkle River. Usually there's a bridge. Usually there are no grumpy scribbles chewing the bridge."], ["isla", "Stepping stones! One word, one hop. Easy."],
            ["mischa", "Easy for YOU. Bats don't hop. Bats flap. And I flap BADLY. I'll ride on your shoulder."]],
          after: [["isla", "Made it! And my socks are only a little wet."], ["mischa", "My sneakers are completely dry, because I was on your head the whole time. Teamwork!"],
            ["!", "rendezvous", "mischa", "Our rendezvous with the ferry is past the old bridge. Ferdinand is never on time, so we've got a while.", "Spell the word for a planned meeting!"]] },
        { team: ["mischa"], enc: { plan: "meadow:1", type: "puzzle", title: "The Wobbly Bridge", goal: "Every word lays down one plank, and Isla takes one more step!", done: "Across the bridge!", music: "spooky" },
          start: [["isla", "Half the planks are missing! The Scribblers chewed them!"], ["mischa", "Look on the bright side: the half that's left is VERY wobbly. Character building!"], ["isla", "One word, one plank. Don't look down."]],
          after: [["mischa", "We did it! I wasn't scared at all. That noise was my stomach. My stomach screams sometimes."], ["ferdinand", "Ribbit. Ahoy! Ferdinand's Ferry! I'm only forty minutes late. That's practically early."]] },
        { team: ["mischa"], gate: true, enc: { plan: "meadow:2", type: "ride", title: "Ferdinand's Ferry", goal: "Every word steers the ferry past a grumpy ink blot!", done: "Into Sprinkleton harbor!", music: "action" },
          start: [["ferdinand", "Hold on to your hats! The river's full of Scribbler ink blots. Steer us past them and we'll make it to town."], ["mischa", "I'm holding on to my hat AND your hat AND Isla's hair."],
            ["!", "bogong moth", "ferdinand", "Watch out! The ink blots buzz like a swarm of bogong moths!", "Spell the moth that flies across Australia!"]],
          after: [["ferdinand", "Sprinkleton harbor! Last stop! Mind the gap. There's no gap. I just like saying it."], ["isla", "Oh no. Mischa. Look at the town."], ["mischa", "...Yeah. That's the gray I was telling you about."]] },
      ],
      end: ["scribbles"], hat: "boater",
    },
    // ================================================================= 3. SPRINKLETON
    { id: "town", world: "town", set: "town", num: 3, part: "The Gray Town", name: "Sprinkleton", blurb: "A gray town to paint, the tallest cake in history, and a square full of grumps.",
      letters: "COLOR", color: "#ffd84a", music: "home",
      arrive: [
        ["mayor", "Oh, thank goodness! A HUMAN! A spelling human! Mischa told everyone she'd bring one. Nobody believed her."],
        ["mischa", "I told you I'd bring one! I brought one! Look at her! Fully human. Ten fingers."],
        ["!", "fundraiser", "mayor", "The Rainbow Jubilee is our biggest fundraiser of the year. Without color, nobody will come!", "Spell the event that raises money for a good cause!"],
        ["mayor", "Can you bring the color back? Spelling makes magic here. Everybody knows that."],
      ],
      gotAll: [["isla", "C-O-L-O-R. That's exactly what Sprinkleton needs back."]],
      notYet: [["biscuit", "Five letters hidden around the square! C, O, L, O, R. Then come help me catch those grumps."]],
      stages: [
        { team: ["mischa"], enc: { plan: "town:0", type: "puzzle", title: "Paint the Town", goal: "Every word splashes the color back onto one building!", done: "The whole square is colorful again!", music: "party" },
          start: [["isla", "Every building is gray. The bakery, the post office, the flower shop..."], ["mischa", "Spell a word and fling the color back on. It's magic. Big, splashy magic. Try not to hit me."]],
          after: [["mayor", "LOOK at it! It's PINK! The post office is yellow again! I'm going to frame this moment!"], ["biscuit", "My bakery! My beautiful strawberry-pink bakery! Who did this?"], ["isla", "Hi! I'm Isla. I spell things."]] },
        { team: ["mischa"], enc: { plan: "town:1", type: "puzzle", title: "The Tallest Cake", goal: "Every word stacks one more layer on the tallest cake in Sprinkleton!", done: "The tallest cake ever baked!", music: "party" },
          start: [["biscuit", "I'm Biscuit! Baker, cake artist, professional sprinkle sprinkler. The Scribblers grayed my Jubilee cake!"],
            ["!", "disappointment", "biscuit", "A gray cake. A GRAY cake! Do you know what a disappointment that is? It tastes like a Tuesday.", "Spell the feeling when things go wrong!"],
            ["biscuit", "We need a NEW one. The tallest cake in history. Every layer, a word!"],
            ["mischa", "Can one layer be pickles? I'm just saying, nobody's tried it. That's called innovation."], ["biscuit", "No pickles."]],
          after: [["biscuit", "It's PERFECT! It's twelve layers tall! It's wobbling, but in a delicious way!"], ["mischa", "So, Biscuit. About that time you gave me the second-biggest cupcake..."], ["biscuit", "Mischa, that was the BIGGEST cupcake. You held it upside down."],
            ["mischa", "...Oh."], ["biscuit", "I'm coming with you. Anybody who can bake a cake with words is a friend of mine."]] },
        { team: ["mischa", "biscuit"], gate: true, enc: { plan: "town:2", type: "puzzle", title: "Scribbler Scramble", goal: "Tap the glowing Scribbler, then spell a word to turn its grumpiness into sprinkles!", done: "Every grump un-grumped!", music: "guards" },
          start: [["scribbler", "HMPH! Grumble grumble! We don't LIKE colors! Colors are too CHEERFUL!"], ["isla", "They're all over the square! Which one first?"], ["biscuit", "The glowing one! Tap it, then spell!"]],
          after: [["isla", "Look! When they stop being grumpy, they turn into rainbow ribbons!"], ["mischa", "That one said thank you. A Scribbler. Said thank you. I feel weird."],
            ["!", "invite", "mayor", "Isla! Please, we invite you to be guest of honor at the Rainbow Jubilee!", "Spell what the mayor does with a guest!"],
            ["biscuit", "But the biggest Scribblers flew up to the clouds. They're draining the rainbow. We'll need Puff."], ["mischa", "Puff. Ugh. Puff splashed me with a cloud once."], ["biscuit", "You flew INTO his cloud, Mischa."]] },
      ],
      end: ["skyward"], hat: "cupcake",
    },
    // ================================================================= 4. THE CLOUD KENNEL
    { id: "sky", world: "sky", set: "sky", num: 4, part: "Up in the Clouds", name: "The Cloud Kennel", blurb: "A cloud race, a rainbow that needs rebuilding, and some very silly sculptures.",
      letters: "FLUFFY", color: "#a8e8ff", music: "home",
      arrive: [
        ["puff", "WOOF! Visitors! In MY clouds! Hi! Hello! I'm Puff! I ride clouds! Do you want to ride a cloud? Everybody wants to ride a cloud!"],
        ["mischa", "Puff. We meet again."], ["puff", "Mischa! My best friend! Did you get the cloud I sent you last year?"], ["mischa", "You mean the cloud that rained on my birthday party?"], ["puff", "It was a birthday SHOWER! Get it?"],
        ["!", "cosmodrome", "puff", "This is the Cloud Kennel. Cloud dogs launch from here like rockets from a cosmodrome!", "Spell the place where rockets launch!"],
      ],
      gotAll: [["isla", "F-L-U-F-F-Y. Puff says it's the most important word in the whole sky."]],
      notYet: [["puff", "Find the six cloud letters! F, L, U, F, F, Y! Two of them are F! I love F!"]],
      stages: [
        { team: ["mischa", "biscuit"], enc: { plan: "sky:0", type: "ride", title: "The Cloud Race", goal: "Every word zooms Puff's cloud past a storm Scribbler!", done: "Puff wins the race!", music: "action" },
          start: [["puff", "The storm Scribblers are hiding in the cloud course! Hop on my cloud! Hold on to my ears!"], ["isla", "Your ears are very small."], ["puff", "Then hold on to your SPELLING!"]],
          after: [["puff", "WOOF! Fastest lap EVER! Isla, you're a natural!"], ["mischa", "I left my stomach somewhere around the third cloud. Could someone fetch it?"]] },
        { team: ["mischa", "biscuit", "puff"], enc: { plan: "sky:1", type: "puzzle", title: "The Rainbow Bridge", goal: "Every word paints one band of the rainbow back across the sky!", done: "The rainbow is whole!", music: "hopeful" },
          start: [["puff", "The rainbow bridge connects the sky to Sprinkleton. The Scribblers drank all the colors out of it!"], ["isla", "Red, orange, yellow, green, blue, purple. We can do this."],
            ["!", "fictitious", "mischa", "My teacher said rainbow bridges were fictitious. I said 'Well, I'm STANDING on one.' I got a detention.", "Spell the word for made-up!"]],
          after: [["biscuit", "Oh, it's gorgeous! It looks like a giant slice of layer cake!"], ["mischa", "Everything looks like cake to you."], ["biscuit", "Everything IS cake if you believe."]] },
        { team: ["mischa", "biscuit", "puff"], gate: true, enc: { plan: "sky:2", type: "puzzle", title: "Cloud Sculptures", goal: "Every word squishes a plain cloud into a cloud sculpture!", done: "The best cloud art in the sky!", music: "party" },
          start: [["puff", "It's the Cloud Sculpture Contest! The Scribblers made everything flat and boring. Let's squish the clouds into animals!"], ["mischa", "I'm making a sculpture of myself. Fearsome. Twelve feet tall. Sneakers the size of boats."]],
          after: [["puff", "A dachshund! A chimpanzee! A tiny cloud Mischa with huge sneakers! You WIN!"],
            ["!", "initiation", "puff", "That was your initiation! You're officially an Honorary Cloud Dog now. Sit! Stay! Good speller!", "Spell the ceremony for joining a group!"],
            ["puff", "I'm coming too! Next stop, the Sprinkleton Cup! The Scribblers challenged the whole town to a game!"], ["mischa", "A game? Against MY grudges? Oh, it's on."]] },
      ],
      end: ["cupday"], hat: "cloud",
    },
    // ================================================================= 5. THE SPRINKLETON CUP
    { id: "park", world: "park", set: "park", num: 5, part: "Game Day", name: "The Sprinkleton Cup", blurb: "Penalty kicks against the clumsiest goalie in seven worlds, mini golf around the globe, and a tug of war.",
      letters: "GOAL", color: "#8ae08a", music: "party",
      arrive: [
        ["coach", "WELCOME, ATHLETES! To the SPRINKLETON CUP! The Scribblers versus SPRINKLETON! Winner keeps the park!"],
        ["!", "precedent", "coach", "No team has EVER beaten the Scribblers! Let's set a new PRECEDENT!", "Spell the word for an example that comes first!"],
        ["mischa", "I'll be goalie! For the OTHER team! I'm undercover. Mostly I just want to dive around."],
        ["isla", "Mischa, you're on OUR team."], ["mischa", "Am I? I'm on everyone's team. I'm very confusing."],
      ],
      gotAll: [["isla", "G-O-A-L. That's what we need. Lots of them."]],
      notYet: [["coach", "FOUR LETTERS, ATHLETE! G! O! A! L! Find them and then we play the FINAL EVENT!"]],
      stages: [
        { team: ["mischa", "biscuit", "puff"], enc: { plan: "park:0", type: "puzzle", title: "Penalty Kicks", goal: "Every word kicks one ball past Mischa, the world's most dramatic goalie!", done: "Twelve goals!", music: "action" },
          start: [["mischa", "I'm goalie for practice! Nothing gets past me! I'm a WALL! A purple wall with sneakers!"], ["coach", "Every word is a kick, ATHLETE! KICK WITH YOUR BRAIN!"]],
          after: [["mischa", "I dove left. Every time. Even when the ball went right. ESPECIALLY when the ball went right."], ["coach", "TWELVE FOR TWELVE! That's a Sprinkleton record! Probably! I don't keep records!"],
            ["!", "examine", "biscuit", "Let's examine the score. Sprinkleton, twelve. Scribblers, zero. And Mischa, a lot of grass stains.", "Spell what you do when you look closely!"]] },
        { team: ["mischa", "biscuit", "puff"], enc: { plan: "park:1", type: "puzzle", title: "Mini Golf Around the World", goal: "Every word putts the ball through one hole, from Senegal to Japan!", done: "Hole in one, twelve times!", music: "mischief" },
          start: [["coach", "EVENT TWO! Mini golf! Each hole is a famous place in YOUR world, Isla! Mayor Marmalade built it from postcards!"], ["isla", "There's a little pyramid! And a windmill! And a bridge!"],
            ["mischa", "I once putted a ball so hard it went into another dimension. That's actually how I discovered portals."]],
          after: [["puff", "Hole in one! Again! Again! Woof!"], ["coach", "TWO EVENTS, TWO WINS! The Scribblers are getting NERVOUS!"]] },
        { team: ["mischa", "biscuit", "puff"], gate: true, enc: { plan: "park:2", type: "puzzle", title: "The Tug of War", goal: "Every word gives the rope one big pull toward Sprinkleton!", done: "Sprinkleton wins the Cup!", music: "guards" },
          start: [["coach", "THE FINAL EVENT! TUG OF WAR! Sprinkleton on one side, the BIGGEST Scribblers on the other!"], ["mischa", "Everybody grab the rope! Isla, you pull with words. I'll pull with my FACE."]],
          after: [["coach", "SPRINKLETON WINS THE CUP! The Scribblers have to be NICE for a WHOLE DAY!"], ["scribbler", "Hmph. Fine. ...Nice job. Ugh, that tasted weird."],
            ["!", "incident", "coach", "There was one small incident. Mischa tied herself to the rope. She's still attached.", "Spell the word for something that happened!"],
            ["isla", "The biggest Scribblers ran off toward Slumber Hill. They're looking for the sleepiest person in Sprinkleton. Why?"], ["biscuit", "Oh no. Snooze. They want to gray his dreams."]] },
      ],
      end: ["sunset"], hat: "cap",
    },
    // ================================================================= 6. SLUMBER HILL
    { id: "slumber", world: "slumber", set: "day", num: 6, part: "Sleepy Afternoon", name: "Slumber Hill", blurb: "A marshmallow who will not wake up, a hot cocoa balloon, and a ride across the sky.",
      letters: "DREAMS", color: "#ffb0d0", music: "home",
      arrive: [
        ["doc", "Shh! Welcome to Slumber Hill. Everyone whisper. Snooze is sleeping. Snooze is always sleeping."],
        ["!", "melody", "doc", "The hill hums a sleepy melody in the wind. That's why everyone here is so sleepy.", "Spell the word for a tune!"],
        ["mischa", "(yawn) I'm not sleepy. Villains don't get sleepy. Villains get... resting... their... (snore)"], ["isla", "Mischa! Wake up!"], ["mischa", "I'M AWAKE. I was checking my eyelids for scribbles."],
      ],
      gotAll: [["isla", "D-R-E-A-M-S. Snooze must have the best ones. He's been having them for six days."]],
      notYet: [["doc", "Six dreamy letters around the hill. D, R, E, A, M, S. The balloon won't fly without them."]],
      stages: [
        { team: ["mischa", "biscuit", "puff"], enc: { plan: "slumber:0", type: "puzzle", title: "Wake Up, Snooze!", goal: "Every word tries one more trick to wake up Snooze the marshmallow!", done: "Snooze is awake! Barely!", music: "mischief" },
          start: [["doc", "This is Snooze. He's a marshmallow. He's been asleep for six days. I've checked everything. It's not influenza. It's not arthritis. It's just Snooze."],
            ["!", "conundrum", "isla", "What a conundrum. How do you wake up a marshmallow who loves sleeping more than anything?", "Spell the word for a puzzling problem!"], ["isla", "I know. If we're silly enough and loud enough, he HAS to wake up."], ["mischa", "Leave the loud part to me."]],
          after: [["snooze", "...mmmh? Is it breakfast? Is it next week?"], ["doc", "He's AWAKE! Six days! Mark the calendar!"], ["snooze", "Who are you? Why is there a bat on my pillow?"], ["mischa", "Hello. I am your worst nightmare."], ["snooze", "My worst nightmare is waking up. So, no."]] },
        { team: ["mischa", "biscuit", "puff", "snooze"], enc: { plan: "slumber:1", type: "puzzle", title: "The Cocoa Balloon", goal: "Every word puffs a little more warm air into the hot cocoa balloon!", done: "The balloon is full!", music: "hopeful" },
          start: [["snooze", "The Scribblers went up to the Starlight Observatory. To gray the stars. And everybody's dreams."], ["snooze", "My hot cocoa balloon can get us there. It runs on warm air and marshmallow fluff. Mostly mine."],
            ["!", "buoyancy", "snooze", "It's all about buoyancy. Warm air rises, and so do we. Usually.", "Spell the word for the power to float!"]],
          after: [["snooze", "Full of warm cocoa air! Everyone in the basket! Mind my pillow."], ["mischa", "Why is the balloon shaped like a mug?"], ["snooze", "Why is anything shaped like anything?"]] },
        { team: ["mischa", "biscuit", "puff", "snooze"], gate: true, enc: { plan: "slumber:2", type: "ride", title: "The Balloon Ride", goal: "Every word lifts the balloon over one gray storm puff!", done: "Over the hills to the observatory!", music: "action" },
          start: [["isla", "Storm puffs ahead! Little gray clouds full of grumble!"], ["snooze", "Spell, Isla. I'll steer. Well. I'll lean."]],
          after: [["snooze", "There it is. The Starlight Observatory. Wait for night. That's when the twins come out."], ["mischa", "Twins? What twins?"], ["snooze", "Zzz."]] },
      ],
      end: ["nightfall"], hat: "nightcap",
    },
    // ================================================================= 7. THE STARLIGHT TWINS
    { id: "stars", world: "slumber", set: "stars", num: 7, part: "Night", name: "The Starlight Twins", blurb: "Two star sprites who only speak in rhyme, constellations to redraw, and a choir of stars.",
      letters: "TWINKLE", color: "#c8b8ff", music: "spooky",
      arrive: [
        ["twinkle", "Who climbs the hill on a starry night?"], ["glimmer", "A girl, a bat, and a dog, all right!"],
        ["isla", "You must be the Starlight Twins!"], ["twinkle", "I'm Twinkle, she's Glimmer, we shine and we glow!"], ["glimmer", "But the Scribblers scribbled our stars below!"],
        ["mischa", "Do they always rhyme?"], ["twinkle", "We always rhyme, it saves us time!"], ["mischa", "It does NOT save time."],
        ["!", "solstice", "glimmer", "On the solstice night the stars shine long, but tonight the whole sky's gone wrong!", "Spell the longest or shortest day of the year!"],
      ],
      gotAll: [["isla", "T-W-I-N-K-L-E. Seven letters for seven sparkles."]],
      notYet: [["twinkle", "Seven letters spread around, T-W-I-N-K-L-E on the ground!"]],
      stages: [
        { team: ["mischa", "biscuit", "puff", "snooze"], enc: { plan: "stars:0", type: "puzzle", title: "Connect the Constellations", goal: "Every word draws one line between two stars, until the picture appears!", done: "The constellations are back!", music: "hopeful" },
          start: [["glimmer", "The Scribblers rubbed the lines away, now no one can tell where the pictures lay!"], ["isla", "One word, one line. Let's draw the sky back."],
            ["!", "planisphere", "twinkle", "Here's a planisphere, a map that spins, turn the wheel and the sky begins!", "Spell the flat, turning star map!"]],
          after: [["mischa", "That one's a cupcake. That one's a teapot. And that one... is that me? Is that a constellation of ME?"], ["glimmer", "The Bat in Sneakers, bright and bold, the oldest story ever told!"], ["mischa", "I'm going to cry. Villains don't cry. This is sweat. From my eyes."]] },
        { team: ["mischa", "biscuit", "puff", "snooze"], enc: { plan: "stars:planets", type: "puzzle", title: "The Planet Parade", goal: "Every word wakes one candy planet and sends it rolling across the sky!", done: "The planets are dancing!", music: "hopeful" },
          start: [["glimmer", "The planets fell asleep in a heap, all grumpy and gray and counting sheep!"], ["isla", "Planets made of candy? Okay. Sure. Why not."],
            ["!", "heavenly", "twinkle", "Wake them with words, one at a time, and the heavenly bodies will dance and shine!", "Spell the word for wonderful, or about the sky!"]],
          after: [["snooze", "I've never seen planets do the conga before."], ["mischa", "The one with the rings just winked at me. I think it likes me. Everyone likes me tonight. It's very strange."]] },
        { team: ["mischa", "biscuit", "puff", "snooze"], enc: { plan: "stars:wishes", type: "puzzle", title: "Catch the Falling Wishes", goal: "Tap the glowing wish, then spell a word to catch it in the jar!", done: "Every wish is safe in the jar!", music: "mischief" },
          start: [["twinkle", "The Scribblers shook the wishes down, now they're scattered all over the ground!"], ["biscuit", "I brought a cookie jar. It's empty. Don't ask what happened to the cookies."],
            ["!", "mischief", "mischa", "This is not mischief. I am simply standing near the wishes. Holding a net. Innocently.", "Spell the word for playful trouble!"]],
          after: [["glimmer", "Every wish is caught, every jar aglow, now the choir is ready, so on with the show!"], ["puff", "Can I make a wish? I wish for a snack. ...Biscuit, why are you looking at me like that?"]] },
        { team: ["mischa", "biscuit", "puff", "snooze", "twinkle", "glimmer"], gate: true, enc: { plan: "stars:1", type: "puzzle", title: "The Star Choir", goal: "Every word lights a star, and it sings one note of the Starlight Song!", done: "The whole sky is singing!", music: "hopeful" },
          start: [["twinkle", "Each star can sing a single note, when you spell the words we wrote!"], ["!", "arpeggio", "glimmer", "We'll sing an arpeggio, note after note, the sweetest tune a star ever wrote!", "Spell the notes of a chord played one after another!"]],
          after: [["snooze", "That's the most beautiful thing I've ever heard. And I've heard a LOT of dreams."], ["twinkle", "Now we'll come along with you, the castle's where the grumps all grew!"],
            ["isla", "The castle?"], ["glimmer", "Grudge Castle, gray and grim, where the Grand Grudge waits within!"], ["mischa", "The Grand Grudge. ...That's the very first grudge I ever wrote. The biggest one."]] },
      ],
      end: ["castle"], hat: "starband",
    },
    // ================================================================= 8. GRUDGE CASTLE
    { id: "castle", world: "castle", set: "castle", num: 8, part: "The Storm", name: "Grudge Castle", blurb: "A disguise, a sneaky sneak, a swarm of Scribblers, and the Grand Grudge itself.",
      letters: "BRAVE", color: "#b8a8d8", music: "spooky",
      arrive: [
        ["isla", "It's all gray. Even the air looks gray."], ["biscuit", "It's made of scribbles. The walls, the towers, the drawbridge. All scribbles."],
        ["mischa", "I... I remember drawing this. When I was little. I drew a big gray castle and wrote 'NOBODY ALLOWED' on the door."],
        ["!", "stygian", "twinkle", "This castle is stygian, gloomy and gray, not one little star has shone here, they say!", "Spell the word for very dark and gloomy!"],
      ],
      gotAll: [["isla", "B-R-A-V-E. That's what we have to be now."]],
      notYet: [["mischa", "Five letters. B, R, A, V, E. I'd find them myself, but I'm busy being terrified. I mean BRAVE. I mean terrified."]],
      stages: [
        { team: ["mischa", "biscuit", "puff", "snooze", "twinkle", "glimmer"], enc: { plan: "castle:0", type: "puzzle", title: "The Disguise", goal: "Every word adds one piece to Mischa's Scribbler disguise!", done: "The perfect disguise!", music: "mischief" },
          start: [["mischa", "The guards will never let us in. Unless... we dress me up as a Scribbler! I'm a master of disguise!"], ["biscuit", "Mischa, you're purple."], ["mischa", "A master of disguise who needs a LOT of help."]],
          after: [["mischa", "Behold! I am now a Scribbler named... Grumbleton McGrumpface."], ["isla", "You're wearing a mustache, sunglasses, a sweater, a top hat, and a lampshade."], ["mischa", "Exactly. Totally invisible."]] },
        { team: ["mischa", "biscuit", "puff", "snooze", "twinkle", "glimmer"], enc: { plan: "castle:1", type: "puzzle", title: "Sneaking Past the Guards", goal: "Tap the hiding spot that's safe, then spell a word to sneak to it!", done: "Inside the castle!", music: "spooky" },
          start: [["isla", "The guards are looking around. We have to hide, then sneak, then hide again."], ["mischa", "Grumbleton McGrumpface knows exactly how to sneak. Watch this. (trips over a bucket)"],
            ["!", "clandestine", "isla", "Shh! This is a clandestine mission, Mischa. That means SECRET.", "Spell the word for secret and hidden!"], ["biscuit", "That was just... the wind, guards! Wearing sneakers!"]],
          after: [["puff", "We made it inside! And nobody saw us! Mostly!"], ["isla", "Look at this wall. It's covered in pictures. And every one of them is frowning."]] },
        { team: ["mischa", "biscuit", "puff", "snooze", "twinkle", "glimmer"], enc: { plan: "castle:portraits", type: "puzzle", title: "The Hall of Grumpy Portraits", goal: "Every word paints one grumpy portrait back into a smile!", done: "The whole hall is smiling!", music: "mischief" },
          start: [["mischa", "Those are all MY grudges. I painted them. I was going through a phase. A long phase."], ["biscuit", "Is that one supposed to be me? With the frown and the burnt muffin?"],
            ["!", "portrayal", "biscuit", "That is NOT a fair portrayal of me. My whiskers are WAY fluffier.", "Spell the word for how someone is shown!"], ["isla", "Then let's paint them happy. One word, one smile."]],
          after: [["puff", "They're smiling! Even the one of the grumpy toaster!"], ["isla", "Uh oh. There's a whole army of Scribblers in the courtyard. And they've spotted us."]] },
        { team: ["mischa", "biscuit", "puff", "snooze", "twinkle", "glimmer"], enc: { plan: "castle:2", type: "battle", title: "The Scribbler Swarm", goal: "Every word blasts one Scribbler with a burst of rainbow sprinkles!", done: "The swarm is scattered!", foe: "The Scribbler Swarm", music: "guards" },
          start: [["scribbler", "HMPH! INTRUDERS! Get them! Gray them! Grump them!"], ["!", "talisman", "twinkle", "Hold up this talisman, shining and warm, it'll keep you all safe from the Scribbler storm!", "Spell the word for a lucky charm!"], ["isla", "Everyone together! Sprinkles at the ready!"]],
          after: [["biscuit", "They're running! They're turning into rainbow ribbons!"], ["mischa", "Wait. Listen. Something big is waking up in the tower."], ["grudge", "WHO... DISTURBS... MY... GRUMPINESS?"]], cine: null },
        { team: ["mischa", "biscuit", "puff", "snooze", "twinkle", "glimmer"], enc: { plan: "castle:stairs", type: "puzzle", title: "The Tower Stairs", goal: "Every word builds one glowing candy step up to the tower!", done: "The stairs reach the tower!", music: "action" },
          start: [["isla", "The stairs up to the tower are all scribbled away!"], ["biscuit", "Then we'll build new ones. Out of words. And a little frosting."],
            ["!", "gnarled", "snooze", "The old stairs were all gnarled and twisty. Like me in the morning.", "Spell the word for twisted and knotty!"]],
          after: [["mischa", "That's the top. The Grand Grudge is right on the other side."], ["isla", "Ready?"], ["mischa", "No. Let's go anyway."]] },
        { team: ["mischa", "biscuit", "puff", "snooze", "twinkle", "glimmer"], gate: true, cine: "grudge", enc: { plan: "castle:3", type: "battle", title: "The Grand Grudge", goal: "Every word is a kind word that shrinks the Grand Grudge a little more!", done: "The Grand Grudge is calm.", foe: "The Grand Grudge", music: "guards" },
          start: [["grudge", "I AM THE FIRST GRUDGE. THE BIGGEST GRUDGE. I AM... 'NOBODY EVER WANTS TO BE MY FRIEND.'"], ["mischa", "...That's what I wrote. On the very first page. When I was little."],
            ["!", "leviathan", "grudge", "I AM A LEVIATHAN OF GRUMPINESS. THE BIGGEST. THE GRAYEST. FOREVER!", "Spell the word for a giant sea monster, or anything huge!"], ["isla", "It's not a monster. It's a sad feeling that got way too big. Let's be kind to it."]],
          after: [["grudge", "...Friends? Mischa has... friends?"], ["mischa", "I have a girl who spells, a baker, a cloud dog, a marshmallow, and two stars who won't stop rhyming."], ["mischa", "Yeah. I have friends."], ["grudge", "...Oh. Then I'm not needed anymore."],
            ["narrator", "The Grand Grudge sighed one last, long sigh, and turned into a shower of pages. And on every page, the grudges had faded away."]] },
      ],
      end: ["calm"], hat: "crown",
    },
    // ================================================================= 9. THE RAINBOW JUBILEE
    { id: "jubilee", world: "town", set: "jubilee", num: 9, finale: true, part: "Finale", name: "The Rainbow Jubilee", blurb: "A new page in an old notebook, and the biggest fireworks Sprinkleton has ever seen.",
      letters: "FRIEND", color: "#ff9ad0", music: "party",
      arrive: [
        ["mayor", "The Rainbow Jubilee! On time! In color! With a human! Let the celebration BEGIN!"],
        ["!", "grandeur", "mayor", "Behold the grandeur of the Rainbow Jubilee! I hereby name Isla and Mischa the Heroes of Sprinkleton!", "Spell the word for greatness and splendor!"],
        ["mischa", "Heroes? Me? I'm a villain. I'm a... I'm... (sniff) I'm a hero."],
      ],
      gotAll: [["isla", "F-R-I-E-N-D. The best word I know."]],
      notYet: [["mischa", "Six letters. F, R, I, E, N, D. Then the fireworks. I've been waiting my WHOLE LIFE for these fireworks."]],
      stages: [
        { team: ["mischa", "biscuit", "puff", "snooze", "twinkle", "glimmer"], enc: { plan: "jubilee:0", type: "puzzle", title: "Mischa's Last Page", goal: "Every word writes one kind line in Mischa's new notebook!", done: "The Notebook of Friends!", music: "goodbye" },
          start: [["mischa", "Isla. I fished my notebook out of the fountain. Every grudge is gone. It's all empty pages."], ["mischa", "I want to write something new in it. But I don't know how to spell nice things. I've only ever spelled grumpy things."],
            ["isla", "I'll help. One word at a time."]],
          after: [["mischa", "'The Notebook of Friends. By Mischa Moonbat. Fearsome. Kind. Mostly fearsome.'"], ["!", "teamwork", "mischa", "I always said I didn't need anybody. But everything we did was teamwork. I was wrong. Don't tell anybody I said I was wrong.", "Spell the word for working well together!"],
            ["biscuit", "The parade is starting! I baked a float! Don't eat it!"]] },
        { team: ["mischa", "biscuit", "puff", "snooze", "twinkle", "glimmer"], enc: { plan: "jubilee:parade", type: "puzzle", title: "The Rainbow Parade", goal: "Every word sends one candy float rolling around the square!", done: "What a parade!", music: "party" },
          start: [["mayor", "Parade time! Every float needs a word to get it rolling! Don't ask me why. It's the rules. I made the rules."],
            ["!", "marathon", "puff", "This parade is so long it's a marathon. Snooze, save me a spot for a nap.", "Spell the word for a very long race!"]],
          after: [["mayor", "Magnificent! Marvelous! I cried twice. Once happy, once because a float ran over my toe. Also happy."], ["snooze", "It's getting dark. That's my favorite part of any day. After the nap."]] },
        { team: ["mischa", "biscuit", "puff", "snooze", "twinkle", "glimmer"], enc: { plan: "jubilee:lanterns", type: "puzzle", title: "The Sky Lanterns", goal: "Every word sends one glowing lantern floating up over Sprinkleton!", done: "The whole sky is glowing!", music: "goodbye" },
          start: [["biscuit", "Before the fireworks, the lanterns. Every one carries a wish for Sprinkleton."],
            ["!", "merry", "twinkle", "Up they float, so merry and slow, to keep the stars company up there, you know!", "Spell the word for happy and cheerful!"]],
          after: [["mischa", "Now? NOW the fireworks?"], ["isla", "Now the fireworks."]] },
        { team: ["mischa", "biscuit", "puff", "snooze", "twinkle", "glimmer"], gate: true, enc: { plan: "jubilee:1", type: "puzzle", title: "The Fireworks Finale", goal: "Every word launches one firework into the sky over Sprinkleton!", done: "The best Jubilee ever!", music: "party" },
          start: [["mischa", "I get to name the fireworks. I've been saving the fanciest words I know for this exact moment."], ["isla", "Ready? Three, two, one..."]],
          after: [["mayor", "The best Rainbow Jubilee in Sprinkleton history!"], ["!", "mythical", "mischa", "The last one is called THE MISCHA. It is mythical. It is legendary. It is mostly purple.", "Spell the word for 'from the myths', or not real!"],
            ["mischa", "Isla. Thank you. For spelling. And for being my friend. Mostly the friend part."], ["isla", "Anytime, Mischa. You know where my closet is."]] },
      ],
      end: ["homecoming"], hat: "flowercrown",
    },
  ];

  // ------------------------------------------------------------------ cutscene captions
  var CINE = {
    intro: [
      "Saturday morning on the cul-de-sac. The sun is warm, Dad is making pancakes, and Isla is reading in her room.",
      "Then the closet door starts to rattle. Rattle, rattle, THUMP. A flash of purple light leaks under the door.",
      "Something tiny is muttering inside. Something tiny in very, very large sneakers.",
    ],
    portal: [
      "Mischa flips the switch. The toaster pops. The hair dryer roars. The hula hoop begins to spin.",
      "It spins faster, and faster, until it isn't a hula hoop anymore. It's a swirling, glittering doorway of light.",
      "Books float off the shelves. The blanket flaps like a flag. Isla's hair stands straight up.",
      "\"On three!\" shouts Mischa. \"One! Two!\" And then they're pulled in before anybody says three.",
      "They tumble through a tunnel of rainbow light, past giant donuts and sprinkles the size of canoes.",
      "Candy-colored stars whirl past. Mischa screams the whole way. It is a surprisingly long scream.",
      "Then the tunnel opens, and they fall out into a bright pink sky, high above a whole new world.",
      "Isla opens her umbrella. Mischa grabs on. They drift down, slowly, gently, over lollipop trees and a sparkling river.",
      "Sprinkleton. It is beautiful. And at the edges, where the color meets the gray, something grumpy is scribbling.",
    ],
    scribbles: [
      "Sprinkleton harbor. Across the water, the whole town is the color of old dishwater.",
      "Little knots of ink waddle down every street, grumbling. HMPH. GRUMBLE. Wherever they step, the color drains away.",
      "\"Those are the Scribblers,\" whispers Mischa. \"Every grudge I ever wrote. All of them. Walking around.\"",
      "One of them looks right at Mischa, sticks out its scribbly tongue, and blows a raspberry.",
    ],
    skyward: [
      "Biscuit whistles. A fluffy white cloud drifts down from the sky like an elevator.",
      "Everyone piles on. The cloud bounces once, twice, and then it floats up, up, up.",
      "Sprinkleton shrinks below them, a patchwork of pink and yellow where Isla painted it back.",
      "Up here, the clouds are shaped like castles, and puppies are racing between them.",
    ],
    cupday: [
      "Puff's cloud swoops down over Sprinkleton Park. A stadium of flags and balloons, and a scoreboard shaped like a cupcake.",
      "On one side, the whole town cheers. On the other side, a row of very large Scribblers crosses their scribbly arms.",
      "Coach Clover blows a whistle so loud a bird falls out of a tree. The bird is fine. The bird is annoyed.",
    ],
    sunset: [
      "The sun sinks low and orange. The path winds up a soft pink hill dotted with marshmallow flowers.",
      "Everything gets sleepier the higher they climb. Even the butterflies are yawning.",
      "At the very top, on a giant pillow, something round and pink is snoring.",
    ],
    nightfall: [
      "The cocoa balloon drifts over the hills as the sun goes down.",
      "Stars blink on, one by one. But some of them are gray, and some of them are crossed out with scribbles.",
      "The balloon settles beside a little round observatory with a golden telescope.",
      "Two small lights come spinning down from the sky, giggling.",
    ],
    castle: [
      "Everyone flies on Puff's cloud, under the sweep of the restored stars, to the far edge of Sprinkleton.",
      "The land turns gray, then grayer. The trees are scribbles. The grass is scribbles. The rain falls in scribbles.",
      "And there, on a hill of crumpled paper, stands Grudge Castle. Gray towers, a gray moat, and a gray drawbridge.",
      "Above the tallest tower, a storm cloud swirls, made of torn notebook pages. It looks down. It blinks.",
    ],
    grudge: [
      "The tower shakes. The storm of pages swirls into a giant shape, taller than the castle.",
      "Two pink eyes open in the cloud. A long, grumpy mouth. Pages swirl around it like angry birds.",
      "The Grand Grudge. The first grudge ever written. And it is very, very big.",
    ],
    calm: [
      "The last gray page drifts down and lands in Mischa's hands. It's blank.",
      "Then, all at once, the color comes rushing back, like someone turned the whole world's lights on.",
      "The castle crumbles into a pile of rainbow ribbons. The Scribblers turn into butterflies.",
      "And far away, in Sprinkleton, the Jubilee lanterns light up, one by one.",
    ],
    homecoming: [
      "When the last firework fades, Mischa builds the portal again. This time, everyone helps.",
      "Hugs all around. Biscuit gives Isla a cupcake for the road. The biggest one.",
      "Isla steps through the swirl of light and tumbles out of her own closet, right onto her own bed.",
      "Downstairs, Dad calls up that the emergency pancakes are ready.",
      "And in the closet, very softly, something rattles. A note slides under the door: 'See you next Saturday. Love, your fearsome friend, Mischa.'",
    ],
  };
  var SCENES = [["intro", "A Rattle in the Closet"], ["portal", "Through the Portal"], ["scribbles", "The Scribblers"], ["skyward", "Up to the Clouds"], ["cupday", "Game Day"], ["sunset", "Up Slumber Hill"],
    ["nightfall", "Nightfall"], ["castle", "Grudge Castle"], ["grudge", "The Grand Grudge"], ["calm", "The Color Comes Back"], ["homecoming", "Home Again"]];
  var CATCH = {};

  return { WORLDS: WORLDS, NAMES: NAMES, COLORS: COLORS, CHEERS: CHEERS, CLUES: CLUES, POOLS: POOLS, NPCS: NPCS, QUESTS: QUESTS, QUEST_INTRO: QUEST_INTRO, CINE: CINE, SCENES: SCENES, CATCH: CATCH };
})();
window.beeHTML = (function () {
  var one = {}, multi = [];
  [].concat(TIERS.one, TIERS.two, TIERS.three).forEach(function (w) { w = w.toLowerCase().trim(); if (/\s/.test(w)) multi.push(w); else one[w] = true; });
  multi.sort(function (a, b) { return b.length - a.length; });
  function esc(s) { return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
  return function (text) {
    var s = esc(String(text)), marks = [];
    multi.forEach(function (ph) { var re = new RegExp("(^|[^A-Za-zÀ-ÿ])(" + ph.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")(?![A-Za-zÀ-ÿ])", "gi"); s = s.replace(re, function (m, pre, w) { marks.push(w); return pre + "\u0001" + (marks.length - 1) + "\u0002"; }); });
    s = s.replace(/[A-Za-zÀ-ÿ][A-Za-zÀ-ÿ'\-]*/g, function (w) { var k = w.toLowerCase(); if (one[k]) return '<span class="bee">' + w + "</span>"; if (/'s$/.test(k) && one[k.slice(0, -2)]) return '<span class="bee">' + w.slice(0, -2) + "</span>" + w.slice(-2); return w; });
    return s.replace(/\u0001(\d+)\u0002/g, function (m, i) { return '<span class="bee">' + marks[+i] + "</span>"; });
  };
})();
