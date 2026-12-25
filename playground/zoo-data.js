/* Original schematic animal outlines, with blog models FZ-001–004 preserved. */
(function(root){
  const data = [
  {
    "key": "elephant",
    "id": "FZ-001",
    "name": "Elephant",
    "group": "Land",
    "type": "Mammal",
    "motion": "Trunk wiggle",
    "color": "#80a9d8",
    "defaultK": 5,
    "maxK": 5,
    "description": "The original resident. A sparse Fourier contour packed into four complex numbers, with a playful fifth motion control.",
    "tip": "The original joke is about model flexibility. Try order 1 and then 5: eight selected real terms are enough for this resting silhouette.",
    "feature": "Historical coefficients",
    "detail": "Historical resting contour (Mayer, Khairy & Howard, 2010); the deformation is our own illustration. The four complex parameters encode eight selected real coefficients.",
    "equations": "x(t) = −60 cos t + 30 sin t − 8 sin 2t + 10 sin 3t\ny(t) = 50 sin t + 18 sin 2t − 12 cos 3t + 14 cos 5t",
    "motionFormula": "w = 25 S((x − 35)/50)"
  },
  {
    "key": "owl",
    "id": "FZ-002",
    "name": "Owl",
    "group": "Sky",
    "type": "Bird",
    "motion": "Wing flap",
    "color": "#b59bf8",
    "defaultK": 16,
    "maxK": 32,
    "description": "Betti’s geometric cousin: mirrored wing tips, a pair of wide eyes and Fourier-feathered edges.",
    "tip": "Can you keep the owl recognizable below order 6? Fine feather tips depend on high-frequency terms.",
    "feature": "Approximate bilateral symmetry",
    "detail": "Original perimeter landmarks from Part II, uniformly resampled along the closed polygon. The eyes and beak are decorative, not Fourier coefficients.",
    "motionFormula": "w = 28 S((|x| − 45)/45) S((45 − y)/30)",
    "landmarks": [
      [
        0,
        56
      ],
      [
        20,
        59
      ],
      [
        39,
        75
      ],
      [
        41,
        48
      ],
      [
        52,
        33
      ],
      [
        56,
        17
      ],
      [
        75,
        4
      ],
      [
        91,
        -26
      ],
      [
        76,
        -19
      ],
      [
        80,
        -38
      ],
      [
        60,
        -27
      ],
      [
        65,
        -48
      ],
      [
        42,
        -39
      ],
      [
        30,
        -62
      ],
      [
        13,
        -68
      ],
      [
        6,
        -61
      ],
      [
        0,
        -72
      ],
      [
        -6,
        -61
      ],
      [
        -13,
        -68
      ],
      [
        -30,
        -62
      ],
      [
        -42,
        -39
      ],
      [
        -65,
        -48
      ],
      [
        -60,
        -27
      ],
      [
        -80,
        -38
      ],
      [
        -76,
        -19
      ],
      [
        -91,
        -26
      ],
      [
        -75,
        4
      ],
      [
        -56,
        17
      ],
      [
        -52,
        33
      ],
      [
        -41,
        48
      ],
      [
        -39,
        75
      ],
      [
        -20,
        59
      ]
    ]
  },
  {
    "key": "fox",
    "id": "FZ-003",
    "name": "Fox",
    "group": "Land",
    "type": "Mammal",
    "motion": "Tail swish",
    "color": "#f29d63",
    "defaultK": 16,
    "maxK": 32,
    "description": "A long muzzle, pointed ears and a generous tail. The low harmonics reveal the body before its sharp features emerge.",
    "tip": "Compare the muzzle and ears at order 3 and order 16. Which feature takes longer to appear?",
    "feature": "Local tail deformation",
    "detail": "Original perimeter landmarks from Part II. The nose and eye are optional decorative details.",
    "motionFormula": "w = 22 S((−x − 35)/65)",
    "landmarks": [
      [
        -26,
        10
      ],
      [
        -51,
        25
      ],
      [
        -72,
        55
      ],
      [
        -91,
        60
      ],
      [
        -105,
        48
      ],
      [
        -104,
        25
      ],
      [
        -91,
        5
      ],
      [
        -69,
        -5
      ],
      [
        -49,
        -10
      ],
      [
        -29,
        -14
      ],
      [
        -29,
        -39
      ],
      [
        -13,
        -40
      ],
      [
        -9,
        -16
      ],
      [
        24,
        -13
      ],
      [
        37,
        -13
      ],
      [
        41,
        -40
      ],
      [
        55,
        -40
      ],
      [
        54,
        -6
      ],
      [
        69,
        5
      ],
      [
        76,
        21
      ],
      [
        96,
        25
      ],
      [
        105,
        35
      ],
      [
        87,
        42
      ],
      [
        75,
        52
      ],
      [
        64,
        76
      ],
      [
        53,
        54
      ],
      [
        38,
        69
      ],
      [
        37,
        42
      ],
      [
        23,
        25
      ],
      [
        1,
        18
      ]
    ]
  },
  {
    "key": "whale",
    "id": "FZ-004",
    "name": "Whale",
    "group": "Ocean",
    "type": "Marine mammal",
    "motion": "Tail stroke",
    "color": "#45c2c8",
    "defaultK": 16,
    "maxK": 32,
    "description": "A smooth body with a pectoral fin and flukes. Its main body takes relatively few harmonics to emerge.",
    "tip": "Turn on the reference contour, and watch how the flukes become distinct as the cutoff increases.",
    "feature": "Large-scale smoothness",
    "detail": "Original perimeter landmarks from Part II. The eye and smile are decorative.",
    "motionFormula": "w = 18 S((x − 45)/55)",
    "landmarks": [
      [
        -88,
        10
      ],
      [
        -84,
        30
      ],
      [
        -66,
        47
      ],
      [
        -40,
        54
      ],
      [
        -10,
        50
      ],
      [
        20,
        40
      ],
      [
        45,
        26
      ],
      [
        67,
        14
      ],
      [
        75,
        32
      ],
      [
        101,
        49
      ],
      [
        95,
        25
      ],
      [
        81,
        8
      ],
      [
        99,
        -9
      ],
      [
        107,
        -25
      ],
      [
        88,
        -25
      ],
      [
        69,
        -14
      ],
      [
        54,
        -3
      ],
      [
        29,
        -13
      ],
      [
        6,
        -24
      ],
      [
        2,
        -47
      ],
      [
        -12,
        -57
      ],
      [
        -18,
        -46
      ],
      [
        -18,
        -27
      ],
      [
        -42,
        -30
      ],
      [
        -66,
        -25
      ],
      [
        -85,
        -12
      ],
      [
        -91,
        0
      ]
    ]
  },
  {
    "key": "butterfly",
    "id": "FZ-005",
    "name": "Butterfly",
    "group": "Sky",
    "type": "Insect",
    "motion": "Wing flex",
    "color": "#f4ba6a",
    "defaultK": 20,
    "maxK": 32,
    "description": "A mirrored, four-lobed silhouette. Opposite wing tips flex symmetrically in this planar illustration.",
    "tip": "Look for near-symmetry in the contour, then compare its low-order reconstruction with its four wing lobes.",
    "feature": "Symmetry and lobes",
    "detail": "An original schematic perimeter; the motion alters wing width rather than simulating flight.",
    "motionFormula": "v = (16 sign(x) S((|x| − 10)/75), 0)",
    "landmarks": [
      [
        0,
        36
      ],
      [
        12,
        57
      ],
      [
        35,
        82
      ],
      [
        69,
        79
      ],
      [
        92,
        60
      ],
      [
        95,
        38
      ],
      [
        80,
        16
      ],
      [
        50,
        0
      ],
      [
        83,
        -12
      ],
      [
        86,
        -39
      ],
      [
        69,
        -63
      ],
      [
        44,
        -70
      ],
      [
        17,
        -37
      ],
      [
        6,
        -66
      ],
      [
        0,
        -74
      ],
      [
        -6,
        -66
      ],
      [
        -17,
        -37
      ],
      [
        -44,
        -70
      ],
      [
        -69,
        -63
      ],
      [
        -86,
        -39
      ],
      [
        -83,
        -12
      ],
      [
        -50,
        0
      ],
      [
        -80,
        16
      ],
      [
        -95,
        38
      ],
      [
        -92,
        60
      ],
      [
        -69,
        79
      ],
      [
        -35,
        82
      ],
      [
        -12,
        57
      ]
    ]
  },
  {
    "key": "jellyfish",
    "id": "FZ-006",
    "name": "Jellyfish",
    "group": "Ocean",
    "type": "Cnidarian",
    "motion": "Bell pulse",
    "color": "#e4a7ec",
    "defaultK": 24,
    "maxK": 32,
    "description": "A rounded bell and trailing tentacles. Higher harmonics are essential for the fine protrusions.",
    "tip": "The bell is robust under truncation, but the tentacles vanish. Can you find a useful compression threshold?",
    "feature": "Fine tentacle geometry",
    "detail": "An original connected silhouette with stylized tentacles. The bell pulses and the tendrils wave; this is not a fluid dynamics simulation.",
    "motionFormula": "v = (0.12 x S((y + 8)/60), 12 S((y + 8)/60) + 10 S((−y − 10)/55) cos(x/30))",
    "landmarks": [
      [
        -89,
        6
      ],
      [
        -86,
        29
      ],
      [
        -74,
        52
      ],
      [
        -54,
        69
      ],
      [
        -28,
        81
      ],
      [
        0,
        85
      ],
      [
        28,
        81
      ],
      [
        54,
        69
      ],
      [
        74,
        52
      ],
      [
        86,
        29
      ],
      [
        89,
        6
      ],
      [
        66,
        -2
      ],
      [
        64,
        -22
      ],
      [
        77,
        -41
      ],
      [
        68,
        -62
      ],
      [
        55,
        -56
      ],
      [
        58,
        -39
      ],
      [
        46,
        -18
      ],
      [
        42,
        0
      ],
      [
        25,
        -4
      ],
      [
        24,
        -28
      ],
      [
        35,
        -50
      ],
      [
        21,
        -73
      ],
      [
        7,
        -66
      ],
      [
        18,
        -47
      ],
      [
        9,
        -28
      ],
      [
        8,
        -4
      ],
      [
        -8,
        -4
      ],
      [
        -8,
        -30
      ],
      [
        -18,
        -51
      ],
      [
        -9,
        -70
      ],
      [
        -22,
        -78
      ],
      [
        -35,
        -53
      ],
      [
        -24,
        -28
      ],
      [
        -25,
        -4
      ],
      [
        -43,
        0
      ],
      [
        -46,
        -18
      ],
      [
        -58,
        -39
      ],
      [
        -55,
        -59
      ],
      [
        -69,
        -62
      ],
      [
        -78,
        -41
      ],
      [
        -64,
        -22
      ],
      [
        -66,
        -2
      ]
    ]
  },
  {
    "key": "octopus",
    "id": "FZ-007",
    "name": "Octopus",
    "group": "Ocean",
    "type": "Mollusc",
    "motion": "Arm undulation",
    "color": "#ef8f9a",
    "defaultK": 26,
    "maxK": 32,
    "description": "A rounded head with a stylized set of arms. Truncation smooths the complicated boundary surprisingly quickly.",
    "tip": "Try a very low cutoff, then increase it. Why does a collection of thin protrusions require more modes than a smooth torso?",
    "feature": "Many boundary protrusions",
    "detail": "An original outline with stylized arms. Arm motion is a smooth geometrical deformation, not a full biomechanical model.",
    "motionFormula": "v = (12 sin(y/23) S((30 − y)/85), 12 sin(x/32) S((30 − y)/85))",
    "landmarks": [
      [
        0,
        86
      ],
      [
        26,
        81
      ],
      [
        47,
        64
      ],
      [
        57,
        41
      ],
      [
        58,
        17
      ],
      [
        77,
        12
      ],
      [
        99,
        25
      ],
      [
        111,
        10
      ],
      [
        96,
        -6
      ],
      [
        73,
        -10
      ],
      [
        64,
        -3
      ],
      [
        70,
        -25
      ],
      [
        99,
        -34
      ],
      [
        101,
        -51
      ],
      [
        82,
        -54
      ],
      [
        59,
        -36
      ],
      [
        52,
        -21
      ],
      [
        49,
        -47
      ],
      [
        68,
        -67
      ],
      [
        61,
        -81
      ],
      [
        43,
        -75
      ],
      [
        33,
        -48
      ],
      [
        27,
        -28
      ],
      [
        19,
        -45
      ],
      [
        25,
        -74
      ],
      [
        10,
        -88
      ],
      [
        4,
        -76
      ],
      [
        8,
        -50
      ],
      [
        0,
        -35
      ],
      [
        -8,
        -50
      ],
      [
        -4,
        -76
      ],
      [
        -10,
        -88
      ],
      [
        -25,
        -74
      ],
      [
        -19,
        -45
      ],
      [
        -27,
        -28
      ],
      [
        -33,
        -48
      ],
      [
        -43,
        -75
      ],
      [
        -61,
        -81
      ],
      [
        -68,
        -67
      ],
      [
        -49,
        -47
      ],
      [
        -52,
        -21
      ],
      [
        -59,
        -36
      ],
      [
        -82,
        -54
      ],
      [
        -101,
        -51
      ],
      [
        -99,
        -34
      ],
      [
        -70,
        -25
      ],
      [
        -64,
        -3
      ],
      [
        -73,
        -10
      ],
      [
        -96,
        -6
      ],
      [
        -111,
        10
      ],
      [
        -99,
        25
      ],
      [
        -77,
        12
      ],
      [
        -58,
        17
      ],
      [
        -57,
        41
      ],
      [
        -47,
        64
      ],
      [
        -26,
        81
      ]
    ]
  },
  {
    "key": "seahorse",
    "id": "FZ-008",
    "name": "Seahorse",
    "group": "Ocean",
    "type": "Fish",
    "motion": "Tail curl",
    "color": "#8cd9a8",
    "defaultK": 26,
    "maxK": 32,
    "description": "A curved neck, elongated snout and tightly curling tail. An interesting test of fine geometric reconstruction.",
    "tip": "Look closely at the narrow gap in the curling tail. A low reconstruction error does not guarantee the same geometry or topology.",
    "feature": "Narrow concavities",
    "detail": "An original schematic perimeter. Lower-body motion gently bends the tail region.",
    "motionFormula": "v = (16 S((−y − 8)/65), 7 cos(x/18) S((−y − 8)/65))",
    "landmarks": [
      [
        0,
        86
      ],
      [
        18,
        88
      ],
      [
        32,
        74
      ],
      [
        32,
        62
      ],
      [
        49,
        61
      ],
      [
        67,
        51
      ],
      [
        64,
        40
      ],
      [
        39,
        42
      ],
      [
        32,
        39
      ],
      [
        18,
        24
      ],
      [
        18,
        10
      ],
      [
        28,
        -4
      ],
      [
        38,
        -22
      ],
      [
        34,
        -45
      ],
      [
        20,
        -63
      ],
      [
        -1,
        -73
      ],
      [
        -27,
        -69
      ],
      [
        -42,
        -51
      ],
      [
        -41,
        -30
      ],
      [
        -28,
        -16
      ],
      [
        -10,
        -18
      ],
      [
        1,
        -31
      ],
      [
        -4,
        -44
      ],
      [
        -18,
        -49
      ],
      [
        -25,
        -42
      ],
      [
        -25,
        -33
      ],
      [
        -18,
        -31
      ],
      [
        -16,
        -37
      ],
      [
        -10,
        -34
      ],
      [
        -12,
        -27
      ],
      [
        -24,
        -25
      ],
      [
        -34,
        -35
      ],
      [
        -29,
        -53
      ],
      [
        -13,
        -60
      ],
      [
        7,
        -54
      ],
      [
        18,
        -37
      ],
      [
        12,
        -20
      ],
      [
        -7,
        -9
      ],
      [
        -20,
        -2
      ],
      [
        -15,
        11
      ],
      [
        -37,
        19
      ],
      [
        -26,
        34
      ],
      [
        -28,
        51
      ],
      [
        -17,
        73
      ]
    ]
  }
];
  if(typeof module==="object" && module.exports) module.exports=data;
  else root.FourierZooData=data;
})(typeof globalThis!=="undefined"?globalThis:this);
