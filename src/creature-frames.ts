// Pixel bounds measured from the original non-uniform sprite atlas.
// Rectangles are [left, top, right, bottom]; never sample a neighbouring pose.
import type {CreatureKind} from './world.ts';
export type SpriteRect=readonly [number,number,number,number];
export const ATLAS_SIZE=[1619,971] as const;
export const CREATURE_FRAMES={
  "scavenger": [
    [
      10,
      21,
      308,
      279
    ],
    [
      379,
      24,
      612,
      280
    ],
    [
      670,
      7,
      937,
      271
    ],
    [
      981,
      16,
      1261,
      297
    ],
    [
      1338,
      29,
      1588,
      273
    ]
  ],
  "wraith": [
    [
      35,
      303,
      275,
      604
    ],
    [
      362,
      307,
      604,
      603
    ],
    [
      661,
      295,
      935,
      603
    ],
    [
      980,
      307,
      1285,
      604
    ],
    [
      1319,
      317,
      1588,
      603
    ]
  ],
  "sentinel": [
    [
      20,
      608,
      299,
      957
    ],
    [
      328,
      612,
      593,
      950
    ],
    [
      643,
      611,
      942,
      949
    ],
    [
      975,
      620,
      1275,
      964
    ],
    [
      1302,
      624,
      1609,
      954
    ]
  ]
} as const satisfies Partial<Record<CreatureKind,readonly SpriteRect[]>>;

// Additional painted creatures, with individual idle, wind-up, strike and hurt frames.
export const EXPANDED_ATLAS_SIZE=[1600,1500] as const;
export const EXPANDED_CREATURE_FRAMES={
  hound:[[31,83,289,280],[352,77,610,279],[668,73,914,280],[993,105,1278,280],[1308,96,1557,280]],
  quill:[[51,340,268,580],[371,334,588,580],[696,329,913,581],[1000,363,1228,580],[1335,355,1553,580]],
  magistrate:[[31,648,289,880],[350,642,608,881],[690,637,933,881],[966,669,1248,880],[1327,662,1573,880]],
  newt:[[31,1007,289,1180],[351,1002,609,1181],[670,1000,927,1181],[991,1026,1252,1180],[1310,1018,1568,1180]],
  moth:[[31,1248,289,1480],[364,1235,600,1480],[689,1234,904,1481],[993,1260,1279,1480],[1298,1242,1550,1480]],
} as const satisfies Partial<Record<CreatureKind,readonly SpriteRect[]>>;

export const MINT_ATLAS_SIZE=[1600,900] as const;
export const MINT_CREATURE_FRAMES={
  scarab:[[37,40,283,280],[358,32,604,280],[674,29,921,281],[997,60,1248,280],[1316,55,1562,280]],
  scrip:[[79,340,240,580],[401,332,561,580],[711,328,871,580],[1044,361,1210,580],[1355,356,1514,580]],
  assayer:[[54,640,265,880],[374,633,584,880],[699,629,911,881],[1008,657,1222,881],[1338,654,1548,880]],
} as const satisfies Partial<Record<CreatureKind,readonly SpriteRect[]>>;

export const SKY_ATLAS_SIZE=[1600,900] as const;
export const SKY_CREATURE_FRAMES={
  crescent:[[47,40,273,280],[367,33,594,280],[680,30,906,279],[1007,57,1245,280],[1326,54,1548,280]],
  armillary:[[65,340,255,580],[387,332,570,580],[707,323,879,580],[1029,366,1229,580],[1341,356,1528,580]],
  astronomer:[[72,640,247,880],[392,631,567,881],[711,627,887,881],[1031,658,1215,880],[1352,655,1527,880]],
} as const satisfies Partial<Record<CreatureKind,readonly SpriteRect[]>>;

export const WEST_ATLAS_SIZE=[1600,900] as const;
export const WEST_CREATURE_FRAMES={
  lamprey:[[58,40,262,280],[377,31,579,280],[697,25,892,280],[1020,57,1232,280],[1336,54,1536,280]],
  shellback:[[31,403,289,580],[351,398,611,580],[667,395,916,580],[991,416,1273,580],[1309,412,1559,580]],
  regent:[[44,640,275,880],[364,632,597,880],[682,629,915,880],[1004,661,1264,881],[1323,655,1555,880]],
} as const satisfies Partial<Record<CreatureKind,readonly SpriteRect[]>>;

const ASSIZE_ATLAS_SIZE=[1600,900] as const;
export const ASSIZE_CREATURE_FRAMES={
  kite:[[75,40,245,280],[397,29,554,281],[715,23,865,281],[1036,64,1225,280],[1349,56,1514,280]],
  effigy:[[50,340,269,580],[372,333,590,580],[682,328,903,580],[1014,362,1237,580],[1326,356,1544,580]],
  marshal:[[78,640,241,880],[398,633,561,881],[718,629,880,881],[1037,661,1215,880],[1358,656,1521,880]],
} as const satisfies Partial<Record<CreatureKind,readonly SpriteRect[]>>;

export const HARBOUR_CREATURE_FRAMES={
  reef:[[20,29,300,280],[343,20,617,280],[660,28,940,280],[981,20,1259,280],[1302,25,1578,280]],
  veil:[[41,320,278,580],[353,320,606,580],[668,320,931,580],[980,325,1260,580],[1320,320,1559,580]],
  wyrm:[[36,620,283,880],[356,620,603,880],[676,620,924,880],[982,620,1258,880],[1314,620,1565,880]],
} as const satisfies Partial<Record<CreatureKind,readonly SpriteRect[]>>;

export const CISTERN_CREATURE_FRAMES={
  bat:[[18,71,302,280],[338,68,622,280],[658,83,942,280],[978,56,1262,280],[1298,75,1582,280]],
  snail:[[22,339,298,580],[345,330,615,580],[658,350,942,580],[978,340,1262,580],[1300,353,1579,580]],
  choir:[[75,622,244,880],[394,622,565,880],[703,622,896,880],[1019,622,1221,880],[1343,622,1537,880]],
} as const satisfies Partial<Record<CreatureKind,readonly SpriteRect[]>>;

export const CREATURE_ATLASES=[
  {file:'./art/bestiary.png',size:ATLAS_SIZE,frames:CREATURE_FRAMES},
  {file:'./art/bestiary-ii.webp',size:EXPANDED_ATLAS_SIZE,frames:EXPANDED_CREATURE_FRAMES},
  {file:'./art/bestiary-iii.webp',size:MINT_ATLAS_SIZE,frames:MINT_CREATURE_FRAMES},
  {file:'./art/bestiary-iv.webp',size:SKY_ATLAS_SIZE,frames:SKY_CREATURE_FRAMES},
  {file:'./art/bestiary-v.webp',size:WEST_ATLAS_SIZE,frames:WEST_CREATURE_FRAMES},
  {file:'./art/bestiary-vi.webp',size:ASSIZE_ATLAS_SIZE,frames:ASSIZE_CREATURE_FRAMES},
  {file:'./art/bestiary-vii.webp',size:[1600,900],frames:HARBOUR_CREATURE_FRAMES},
  {file:'./art/bestiary-viii.webp',size:[1600,900],frames:CISTERN_CREATURE_FRAMES},
] as const;
