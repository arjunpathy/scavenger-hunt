// Office scavenger hunt questions
// Each question has: id, clue (riddle), answer (what to find), hint, keywords (for AI validation)

const QUESTIONS = [
  {
    id: "stapler",
    clue: "I bite through layers without teeth,\nand hold your work together.\nFind me on any desk you greet —\nI click in any weather.",
    answer: "Stapler",
    hint: "It makes a satisfying 'ka-chunk' sound",
    keywords: ["stapler", "staple", "stapling", "office stapler"]
  },
  {
    id: "sticky_note",
    clue: "I'm small, colourful, and a bit clingy.\nLeave a message and stick me near.\nI'll stay put 'til someone reads me —\nforgetfulness's great frontier.",
    answer: "Sticky note / Post-it",
    hint: "Usually yellow, pink or green and square",
    keywords: ["sticky note", "post-it", "post it", "note", "adhesive note"]
  },
  {
    id: "tape",
    clue: "I'm transparent but I hold things fast,\nwound tightly on a spool.\nWrap a gift or mend a tear —\na crafty person's favourite tool.",
    answer: "Sellotape / Tape dispenser",
    hint: "Clear and often on a chunky plastic dispenser",
    keywords: ["tape", "sellotape", "scotch tape", "tape dispenser", "clear tape", "adhesive tape"]
  },
  {
    id: "pen",
    clue: "I leave a trail wherever I go,\na writer's loyal friend.\nBlue, black, or red — I have ink inside,\nand words from me never end.",
    answer: "Pen / Biro",
    hint: "Found in every desk drawer, usually in multiples",
    keywords: ["pen", "biro", "ballpoint", "ballpoint pen", "writing pen"]
  },
  {
    id: "scissors",
    clue: "Two blades joined at the hip,\nwe work in perfect sync.\nWe cut through paper, ribbon, string —\nfaster than you'd think.",
    answer: "Scissors",
    hint: "Look for them near the stationery supplies",
    keywords: ["scissors", "shears", "cutting tool", "paper scissors"]
  },
  {
    id: "mug",
    clue: "I hold the fuel that keeps you going,\nsteaming hot each morning.\nPeople clutch me at their desks —\nwithout me, there'd be no warning.",
    answer: "Mug / Coffee cup",
    hint: "Usually has a handle and may have a funny slogan",
    keywords: ["mug", "cup", "coffee mug", "tea mug", "coffee cup"]
  },
  {
    id: "keyboard",
    clue: "Press my buttons day and night,\na hundred keys or more.\nWords appear on screens above —\nthat's what all my keys are for.",
    answer: "Keyboard",
    hint: "Found in front of every computer",
    keywords: ["keyboard", "computer keyboard", "typing keyboard", "keys", "qwerty"]
  },
  {
    id: "mouse",
    clue: "I'm not furry and I don't eat cheese,\nbut I live beside a mat.\nPoint and click your way around —\nnow, can you find me, just like that?",
    answer: "Computer mouse",
    hint: "It has a scroll wheel and sits next to the keyboard",
    keywords: ["mouse", "computer mouse", "wireless mouse", "optical mouse"]
  },
  {
    id: "printer",
    clue: "Feed me blank sheets, I'll return them\ncovered in ink and text.\nI hum and whir and sometimes jam —\noffice chaos at its best.",
    answer: "Printer",
    hint: "Usually makes a noise when it wakes up",
    keywords: ["printer", "laser printer", "inkjet printer", "office printer", "photocopier"]
  },
  {
    id: "binder",
    clue: "Rings inside me hold your pages,\ncoloured covers front and back.\nOrganise your documents —\nI keep them on the right track.",
    answer: "Ring binder / Folder",
    hint: "It has metal rings inside that click open",
    keywords: ["binder", "ring binder", "folder", "lever arch", "lever arch file", "file"]
  },
  {
    id: "pencil",
    clue: "I can be erased — my words aren't final,\ngraphite grey I write.\nSharpen me when I get dull,\nand I'll be back in flight.",
    answer: "Pencil",
    hint: "Can be sharpened and has a rubber on the end sometimes",
    keywords: ["pencil", "graphite pencil", "lead pencil", "wooden pencil"]
  },
  {
    id: "notebook",
    clue: "Pages blank and waiting, bound together,\nlined or plain — your call.\nMeetings, sketches, shopping lists —\nI've room enough for all.",
    answer: "Notebook",
    hint: "A physical paper notebook, not a laptop!",
    keywords: ["notebook", "notepad", "writing pad", "journal", "paper notebook", "spiral notebook"]
  },
  {
    id: "whiteboard",
    clue: "I stand against the wall and wait\nfor markers to make their mark.\nErase my surface, start again —\nideas drawn here spark.",
    answer: "Whiteboard",
    hint: "Usually found in meeting rooms",
    keywords: ["whiteboard", "white board", "dry erase board", "board", "marker board"]
  },
  {
    id: "ruler",
    clue: "Straight as a line, I measure up,\ncentimetres down my side.\nDraw along my edge for neatness —\nbe my user with pride.",
    answer: "Ruler",
    hint: "Usually 30cm long and made of plastic or metal",
    keywords: ["ruler", "measuring ruler", "30cm ruler", "straight edge", "rule"]
  },
  {
    id: "paperclip",
    clue: "I'm tiny, metal, and loop-shaped,\nno staple needed here.\nClip me over several pages —\nI'll hold them without fear.",
    answer: "Paperclip",
    hint: "Often found loose in a drawer or in a box",
    keywords: ["paperclip", "paper clip", "binder clip", "metal clip", "paper clips"]
  },
  {
    id: "rubber_band",
    clue: "Stretch me out and let me snap back,\nI wrap around most things.\nBundle papers, seal a bag —\nthink of the joy that brings.",
    answer: "Rubber band / Elastic band",
    hint: "Usually kept loose in a drawer, can be fired across the room",
    keywords: ["rubber band", "elastic band", "rubber bands", "elastic", "band"]
  },
  {
    id: "hole_punch",
    clue: "I punch through paper, leaving circles,\nconfetti on the floor.\nTidy me to fill my tray —\nand punch a little more.",
    answer: "Hole punch",
    hint: "Usually black or grey and sits on desks",
    keywords: ["hole punch", "hole puncher", "paper punch", "punch", "3-hole punch"]
  },
  {
    id: "highlighter",
    clue: "In fluorescent colours bright,\nI mark the words that matter.\nDon't confuse me with a pen —\nI don't print, I splatter.",
    answer: "Highlighter",
    hint: "Yellow, pink, green — nearly see-through ink",
    keywords: ["highlighter", "highlighter pen", "marker", "fluorescent pen", "neon pen"]
  }
];

// Minimum questions per game
const QUESTIONS_PER_GAME = 8;
