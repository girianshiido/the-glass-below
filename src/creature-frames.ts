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
