#!/usr/bin/env python3
"""Isla and the Sprinkleton Scribbles: give every Two Bee and Three Bee word (and a
handful of One Bee words) exactly one home in the game: a story beat (one word spelled
inside a scene) or a challenge (12 words). Writes js/plan.js and reports any Two/Three
Bee word that is missing or used twice."""
import json, subprocess, sys, collections

root = sys.argv[1] if len(sys.argv) > 1 else "."
words = json.loads(subprocess.check_output(["node", "-e", "global.window={};require('./js/words.js');console.log(JSON.stringify(window.WORDS))"], cwd=root))
ONE, TWO, THREE = words[:150], words[150:300], words[300:]

# story beats: words spelled inside story scenes, by chapter
BEATS = {
  "home": ["cul-de-sac", "materialize", "thimble"],
  "meadow": ["eureka", "rendezvous", "bogong moth"],
  "town": ["fundraiser", "invite", "disappointment"],
  "sky": ["cosmodrome", "fictitious", "initiation"],
  "park": ["precedent", "examine", "incident"],
  "slumber": ["lullaby", "hypothesis", "convertible"],
  "stars": ["aeolus", "sputnik", "lunar"],
  "castle": ["predecessor", "fascism", "interruption", "inaugurate"],
  "jubilee": ["proclaim", "self-sufficient", "eponymous"],
}

C = collections.OrderedDict()
def ch(key, s): C[key] = s.split("|")

# ---- 1 HOME SWEET HOME
ch("home:0", "buttons|woven|crocheted|lapels|tissues|polaroid|calico|burlap|bifocals|halloween|yarn|sweater")          # something in the closet
ch("home:1", "piñata|saxophone|ridiculous|annoyance|meticulous|carefully|puffy|december|alphabetical|dictionary|clever|synthetic")   # Mischa's mess
ch("home:2", "generator|cartridge|propeller|megahertz|frequency|calibrate|increments|perpendicular|assemblage|monorail|paper|vibrometer")   # the portal machine
# ---- 2 THE SPRINKLE RIVER
ch("meadow:0", "embankment|salamanders|newt|annelids|tiptoed|wetlands|torrential|undulating|reservoir|kelp|steps|hopped")   # the stepping stones
ch("meadow:1", "suspension|rigid|tenuous|duration|fierce|desperate|unrelenting|persistent|reluctance|relief|narrow|beware")   # the wobbly bridge
ch("meadow:2", "marlin|haddock|porpoises|mysticetes|stomatopods|bioluminescence|chickadee|propeller2|cerulean|pheasants|barge|whale")   # Ferdinand's ferry (ride)
# ---- 3 SPRINKLETON
ch("town:0", "indigo|alabaster|burnished|awning|palazzo|imperial|procession|mortar|chisel|glamorous|yellow|house")   # paint the town
ch("town:1", "éclair|quiche|mayonnaise|prosciutto|cutlery|granola|tortillas|bratwurst|appetizing|cuisine|peach|arugula")   # the tallest cake
ch("town:2", "irascibility|snarkiness|trenchant|persnickety|fickle|inferior|prejudice|preconception|rebuttal|versus|grumpily|wrong")   # scribbler scramble
# ---- 4 THE CLOUD KENNEL
ch("sky:0", "atmosphere|hemisphere|panoramic|helium|elite|decisively|canter|sauntered|stragglers|blithely|elliptical|soared")   # the cloud race (ride)
ch("sky:1", "phenomenon|approximation|enigmatic|phantasmal|embodiment|singularity|torrential2|quizzically|aphrodite|dominion|shine|sparkle")   # the rainbow bridge
ch("sky:2", "chimpanzees|dachshund|schnauzer|doberman|shar-pei|quail|lemmings|solenodon|albino|butterflies|rabbit|romerillo")   # cloud sculptures
# ---- 5 THE SPRINKLETON CUP
ch("park:0", "hurdler|pentathlete|warrior|battalion|adrenaline|finesse|bellowed|laughter|jovial|relief2|shoot|finish")   # penalty kicks
ch("park:1", "senegal|oregon|delaware|pennsylvania|gloucester|tripoli|eritrea|sierra leone|addis ababa|cappadocia|caesar|japanese")   # mini golf around the world
ch("park:2", "collateral|compromise|solidarity|integrity|alleviate|despondent|piteously|wallowing|mewling|sniffling|groan|tractor")   # tug of war
# ---- 6 SLUMBER HILL
ch("slumber:0", "influenza|arthritis|glaucoma|optometrist|pulmonary|neurological|electrolytes|hypothermia|ototoxic|arnica|unconscious|conscious|cataract|leprosy")   # wake up, Snooze!
ch("slumber:1", "butane|kerosene|glycerin|brazier|censers|frankincense|conflagration|odorant|thermotaxis|endothermy|breeze|molten")   # inflating the balloon
ch("slumber:2", "territory|perimeter|property|protectorate|consulate|legation|custody|permit|civilian|forsythia|juniper|foliage")   # the balloon ride (ride)
# ---- 7 THE STARLIGHT TWINS
ch("stars:0", "arachnid|vibrissae|trichobothria|sensilla|chitinous|asymmetric|echolocation|ampulla|organism|carrion|stars|exploratory")   # connect the constellations
ch("stars:1", "a cappella|staccato|thrummed|auditory|duende|amharic|krio|subscription|pamphlet|cuddle|whistle|voice")   # the star choir
# ---- 8 GRUDGE CASTLE
ch("castle:0", "mascara|modish|gauntlets|sorceress|apprentice|acolyte|presbyterian|settee|credenza|lounge|cloak|knit")   # the disguise
ch("castle:1", "beneath|basement|conspicuous|sentinels|inanimate|truant|piteously2|regolith|magnesium|iridium|shadows|geologist")   # sneaking past (pick)
ch("castle:2", "insurrection|arsonists|yakuza|boycotting|segregation|suggested|prospective|seminal|salary|investment|fear|claws")   # the scribbler swarm (battle)
ch("castle:3", "pathologically|psychological|diffidence|apologetic|diplomatically|reassurance|comprehensible|affinities|innocuous|euphemism|irrelevant|authority")   # the grand grudge (battle)
# ---- 9 THE RAINBOW JUBILEE
ch("jubilee:0", "generosity|compliment|matrilineal|bildungsroman|curriculum|reinstate|disappear|business|opposite|concentrate|friend|lovely")   # Mischa's last page
ch("jubilee:1", "spes phthisica|salicylic acid|lactobacillus|sputum|leprosy|cataract|influenza2|cemetery|staccato2|quizzically2|parade|holiday")   # (placeholder, replaced below)

# the last challenge gathers anything left; fill it automatically from what is unused
used = collections.Counter()
for b in BEATS.values():
    for w in b: used[w] += 1
for k, ws in C.items():
    if k == "jubilee:1": continue
    for w in ws:
        if w[-1].isdigit(): continue
        used[w] += 1
left = [w for w in TWO + THREE if used[w] == 0]
C["jubilee:1"] = left[:] + ["parade", "holiday", "return", "morning", "fire", "spray"][:max(0, 12 - len(left))]   # the fireworks finale: every Two and Three Bee word not yet placed
for w in C["jubilee:1"]: used[w] += 1

errs = 0
for w in TWO + THREE:
    if used[w] != 1: print("TWO/THREE", w, used[w]); errs += 1
for w, n in used.items():
    if w not in words: print("NOT A BEE WORD:", w); errs += 1
    elif n > 1: print("TWICE:", w); errs += 1
ones = [w for w in used if w in ONE]
print("challenges:", len(C), " beats:", sum(len(b) for b in BEATS.values()), " one-bee used:", len(ones), " finale words:", len(C["jubilee:1"]), C["jubilee:1"])
print("total words:", sum(used.values()), " errors:", errs)
plan = {k: [w for w in v if not w[-1].isdigit()] for k, v in C.items()}
open(root + "/js/plan.js", "w").write("// Generated by tools/plan.py: every Two Bee and Three Bee word has exactly one home in the game.\n// BEATS are spelled inside story scenes; PLAN lists each challenge's own words.\nwindow.PLAN = " + json.dumps(plan, ensure_ascii=False) + ";\nwindow.BEATS = " + json.dumps(BEATS, ensure_ascii=False) + ";\n")
