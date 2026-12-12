// Verified tactical puzzles sourced from Lichess open puzzle database (CC0)
export const PUZZLE_BOXES = [
  {
    "id": "box-mate",
    "title": "Checkmate & Mating Nets",
    "subtitle": "Forcing checks, mating patterns & king-hunt tactics",
    "skillRange": "Beginner → Advanced",
    "puzzles": [
      {
        "id": "lichess-001KR",
        "source": "curated",
        "boxId": "box-mate",
        "theme": "Checkmate",
        "difficulty": "Beginner",
        "rating": 533,
        "fen": "6k1/p1p3pp/4N3/1p6/2q1r1n1/2B5/PP4PP/3R1R1K w - - 0 29",
        "turn": "w",
        "solution": [
          "Rf8#"
        ],
        "description": "The enemy king is short on escape squares. Calculate your forcing checks before considering quiet moves.",
        "title": "#1 • Checkmate"
      },
      {
        "id": "lichess-000rZ",
        "source": "curated",
        "boxId": "box-mate",
        "theme": "Checkmate",
        "difficulty": "Beginner",
        "rating": 697,
        "fen": "2kr1b1r/p1p2pp1/2pqN3/7p/6n1/2NPB3/PPP2PPP/R2Q1RK1 b - - 0 13",
        "turn": "b",
        "solution": [
          "Qxh2#"
        ],
        "description": "Look for piece coordination around the king. A forcing sequence may leave no legal defense.",
        "title": "#2 • Checkmate"
      },
      {
        "id": "lichess-001pC",
        "source": "curated",
        "boxId": "box-mate",
        "theme": "Checkmate",
        "difficulty": "Beginner",
        "rating": 769,
        "fen": "r4rk1/pp3ppp/3b4/2p1pPB1/7N/2PP3n/PP4PP/R2Q2RK b - - 0 18",
        "turn": "b",
        "solution": [
          "Nf2#"
        ],
        "description": "The enemy king is short on escape squares. Calculate your forcing checks before considering quiet moves.",
        "title": "#3 • Checkmate"
      },
      {
        "id": "lichess-0000H",
        "source": "curated",
        "boxId": "box-mate",
        "theme": "Checkmate",
        "difficulty": "Beginner",
        "rating": 916,
        "fen": "r4rk1/pp3ppp/8/2bqp2Q/3N4/P2Bn2P/1PPN1P2/R1B2RK1 b - - 0 15",
        "turn": "b",
        "solution": [
          "Qg2#"
        ],
        "description": "The enemy king is short on escape squares. Calculate your forcing checks before considering quiet moves.",
        "title": "#4 • Checkmate"
      },
      {
        "id": "lichess-000pA",
        "source": "curated",
        "boxId": "box-mate",
        "theme": "Checkmate",
        "difficulty": "Beginner",
        "rating": 975,
        "fen": "5rk1/5pp1/7p/3p4/1KpPn3/4PPP1/1P2N1P1/r4R1R b - - 0 24",
        "turn": "b",
        "solution": [
          "Rb8#"
        ],
        "description": "Examine the defenders around the opponent’s king—can you remove or bypass them to weave a mating net?",
        "title": "#5 • Checkmate"
      },
      {
        "id": "lichess-001om",
        "source": "curated",
        "boxId": "box-mate",
        "theme": "Checkmate",
        "difficulty": "Beginner",
        "rating": 1016,
        "fen": "5r1k/pp4pp/5p2/1BbQp1r1/7K/7P/1PP3P1/3R3R b - - 3 26",
        "turn": "b",
        "solution": [
          "Bf2+",
          "g3",
          "Bxg3#"
        ],
        "description": "Look for piece coordination around the king. A forcing sequence may leave no legal defense.",
        "title": "#6 • Checkmate"
      },
      {
        "id": "lichess-001w5",
        "source": "curated",
        "boxId": "box-mate",
        "theme": "Decoy",
        "difficulty": "Beginner",
        "rating": 1034,
        "fen": "1rb3k1/q4rP1/4p2p/3p3p/3P1P2/2P5/2QK3P/3R2R1 w - - 1 30",
        "turn": "w",
        "solution": [
          "Qh7+",
          "Kxh7",
          "g8=Q#"
        ],
        "description": "Examine the defenders around the opponent’s king—can you remove or bypass them to weave a mating net?",
        "title": "#7 • Decoy"
      },
      {
        "id": "lichess-001Wz",
        "source": "curated",
        "boxId": "box-mate",
        "theme": "Back Rank Mate",
        "difficulty": "Beginner",
        "rating": 1134,
        "fen": "6k1/5ppp/r1p5/p1n1rP2/8/2P2N1P/2P3P1/3R2K1 w - - 0 22",
        "turn": "w",
        "solution": [
          "Rd8+",
          "Re8",
          "Rxe8#"
        ],
        "description": "Examine the defenders around the opponent’s king—can you remove or bypass them to weave a mating net?",
        "title": "#8 • Back Rank Mate"
      },
      {
        "id": "lichess-001wR",
        "source": "curated",
        "boxId": "box-mate",
        "theme": "Checkmate",
        "difficulty": "Beginner",
        "rating": 1163,
        "fen": "6nr/p4p1p/k1p5/1p6/1QN5/2P1P3/4KPqP/8 w - - 0 27",
        "turn": "w",
        "solution": [
          "Qa5+",
          "Kb7",
          "Nd6+",
          "Kb8",
          "Qd8#"
        ],
        "description": "Look for piece coordination around the king. A forcing sequence may leave no legal defense.",
        "title": "#9 • Checkmate"
      },
      {
        "id": "lichess-001wb",
        "source": "curated",
        "boxId": "box-mate",
        "theme": "Checkmate",
        "difficulty": "Beginner",
        "rating": 1248,
        "fen": "r3k2r/pb1p1ppp/1b4q1/1Q2P3/8/2NP1PP1/PP4P1/R1B2R1K b kq - 0 17",
        "turn": "b",
        "solution": [
          "Qh5#"
        ],
        "description": "The enemy king is short on escape squares. Calculate your forcing checks before considering quiet moves.",
        "title": "#10 • Checkmate"
      },
      {
        "id": "lichess-004JD",
        "source": "curated",
        "boxId": "box-mate",
        "theme": "Checkmate",
        "difficulty": "Intermediate",
        "rating": 1306,
        "fen": "3r4/R7/2p5/p1P2p2/1p4k1/nP2K3/P3NP2/8 b - - 4 41",
        "turn": "b",
        "solution": [
          "Nc2#"
        ],
        "description": "Look for piece coordination around the king. A forcing sequence may leave no legal defense.",
        "title": "#11 • Checkmate"
      },
      {
        "id": "lichess-000Zo",
        "source": "curated",
        "boxId": "box-mate",
        "theme": "Checkmate",
        "difficulty": "Intermediate",
        "rating": 1350,
        "fen": "4r3/1k6/pp3P2/1b5p/3R1p2/P1R2P2/1P4PP/6K1 b - - 0 35",
        "turn": "b",
        "solution": [
          "Re1+",
          "Kf2",
          "Rf1#"
        ],
        "description": "Examine the defenders around the opponent’s king—can you remove or bypass them to weave a mating net?",
        "title": "#12 • Checkmate"
      },
      {
        "id": "lichess-004zI",
        "source": "curated",
        "boxId": "box-mate",
        "theme": "Checkmate",
        "difficulty": "Intermediate",
        "rating": 1384,
        "fen": "2q3k1/4br2/6pQ/1p1n2p1/7P/1P4P1/1B2PP2/6K1 w - - 0 28",
        "turn": "w",
        "solution": [
          "Qh8#"
        ],
        "description": "The enemy king is short on escape squares. Calculate your forcing checks before considering quiet moves.",
        "title": "#13 • Checkmate"
      },
      {
        "id": "lichess-000hf",
        "source": "curated",
        "boxId": "box-mate",
        "theme": "Checkmate",
        "difficulty": "Intermediate",
        "rating": 1386,
        "fen": "r1bq3r/pp1nbkp1/2p1p2p/8/2BP4/1PN3P1/P3QP1P/3R1RK1 w - - 0 20",
        "turn": "w",
        "solution": [
          "Qxe6+",
          "Kf8",
          "Qf7#"
        ],
        "description": "Look for piece coordination around the king. A forcing sequence may leave no legal defense.",
        "title": "#14 • Checkmate"
      },
      {
        "id": "lichess-009BH",
        "source": "curated",
        "boxId": "box-mate",
        "theme": "Checkmate",
        "difficulty": "Intermediate",
        "rating": 1400,
        "fen": "3r3k/6p1/4Q3/4B3/1p3P2/4PKP1/3q4/8 w - - 18 52",
        "turn": "w",
        "solution": [
          "Qh6+",
          "Kg8",
          "Qxg7#"
        ],
        "description": "Look for piece coordination around the king. A forcing sequence may leave no legal defense.",
        "title": "#15 • Checkmate"
      },
      {
        "id": "lichess-00CWE",
        "source": "curated",
        "boxId": "box-mate",
        "theme": "Checkmate",
        "difficulty": "Intermediate",
        "rating": 1496,
        "fen": "3r4/1p4p1/2pB1bBp/p1Pk4/3rp3/P7/1PK2P2/4R3 w - - 2 32",
        "turn": "w",
        "solution": [
          "Bf7#"
        ],
        "description": "Examine the defenders around the opponent’s king—can you remove or bypass them to weave a mating net?",
        "title": "#16 • Checkmate"
      },
      {
        "id": "lichess-0048x",
        "source": "curated",
        "boxId": "box-mate",
        "theme": "Checkmate",
        "difficulty": "Intermediate",
        "rating": 1521,
        "fen": "6k1/7p/4p1p1/QP2Pp2/P1pq4/5bR1/7K/6R1 b - - 0 39",
        "turn": "b",
        "solution": [
          "Qh4+",
          "Rh3",
          "Qf2+",
          "Rg2",
          "Qxg2#"
        ],
        "description": "Examine the defenders around the opponent’s king—can you remove or bypass them to weave a mating net?",
        "title": "#17 • Checkmate"
      },
      {
        "id": "lichess-001cr",
        "source": "curated",
        "boxId": "box-mate",
        "theme": "Checkmate",
        "difficulty": "Intermediate",
        "rating": 1559,
        "fen": "8/3B2pp/p5k1/6P1/1ppp1K2/8/1P6/8 w - - 0 39",
        "turn": "w",
        "solution": [
          "Be8#"
        ],
        "description": "The enemy king is short on escape squares. Calculate your forcing checks before considering quiet moves.",
        "title": "#18 • Checkmate"
      },
      {
        "id": "lichess-006pe",
        "source": "curated",
        "boxId": "box-mate",
        "theme": "Checkmate",
        "difficulty": "Intermediate",
        "rating": 1612,
        "fen": "r4r2/2q1Nb2/5Qpk/2n4p/pp5P/8/1PP2PP1/2KR3R w - - 0 29",
        "turn": "w",
        "solution": [
          "Nf5+",
          "Kh7",
          "Qg7#"
        ],
        "description": "Examine the defenders around the opponent’s king—can you remove or bypass them to weave a mating net?",
        "title": "#19 • Checkmate"
      },
      {
        "id": "lichess-009zR",
        "source": "curated",
        "boxId": "box-mate",
        "theme": "Discovered Attack",
        "difficulty": "Intermediate",
        "rating": 1620,
        "fen": "3Q4/p1p2ppp/4k3/8/5P2/4P3/Prqn2PP/3R1RK1 b - - 0 22",
        "turn": "b",
        "solution": [
          "Nf3+",
          "Kh1",
          "Qxg2#"
        ],
        "description": "The enemy king is short on escape squares. Calculate your forcing checks before considering quiet moves.",
        "title": "#20 • Discovered Attack"
      },
      {
        "id": "lichess-007ku",
        "source": "curated",
        "boxId": "box-mate",
        "theme": "Checkmate",
        "difficulty": "Advanced",
        "rating": 1681,
        "fen": "r1bq3Q/1np3p1/p5k1/1p1Pp3/1Pn2BP1/2b2P2/P3K3/R4N2 w - - 0 36",
        "turn": "w",
        "solution": [
          "Qh5+",
          "Kf6",
          "Bg5#"
        ],
        "description": "Look for piece coordination around the king. A forcing sequence may leave no legal defense.",
        "title": "#21 • Checkmate"
      },
      {
        "id": "lichess-00J1t",
        "source": "curated",
        "boxId": "box-mate",
        "theme": "Checkmate",
        "difficulty": "Advanced",
        "rating": 1692,
        "fen": "r1qr3k/pp3pb1/1np1p3/8/3P3P/2N2PR1/PP1Q2P1/2KR4 w - - 0 23",
        "turn": "w",
        "solution": [
          "Qg5",
          "Rg8",
          "Qh5+",
          "Bh6+",
          "Qxh6#"
        ],
        "description": "Look for piece coordination around the king. A forcing sequence may leave no legal defense.",
        "title": "#22 • Checkmate"
      },
      {
        "id": "lichess-003IX",
        "source": "curated",
        "boxId": "box-mate",
        "theme": "Checkmate",
        "difficulty": "Advanced",
        "rating": 1706,
        "fen": "8/3pk3/R7/1R2PK1p/2PPn1r1/8/8/8 b - - 0 43",
        "turn": "b",
        "solution": [
          "Ng3#"
        ],
        "description": "Look for piece coordination around the king. A forcing sequence may leave no legal defense.",
        "title": "#23 • Checkmate"
      },
      {
        "id": "lichess-00IUW",
        "source": "curated",
        "boxId": "box-mate",
        "theme": "Checkmate",
        "difficulty": "Advanced",
        "rating": 1708,
        "fen": "8/2p1r1kp/5pp1/3P3r/4P3/2N1QbPq/PPP2R1P/5RK1 b - - 4 23",
        "turn": "b",
        "solution": [
          "Qxg3+",
          "hxg3",
          "Rh1#"
        ],
        "description": "Examine the defenders around the opponent’s king—can you remove or bypass them to weave a mating net?",
        "title": "#24 • Checkmate"
      },
      {
        "id": "lichess-00Se9",
        "source": "curated",
        "boxId": "box-mate",
        "theme": "Checkmate",
        "difficulty": "Advanced",
        "rating": 1838,
        "fen": "5rk1/pp1n1r2/3p2N1/2pQ4/2P5/4P1P1/qP2KPP1/7R w - - 2 25",
        "turn": "w",
        "solution": [
          "Ne7+",
          "Kg7",
          "Qg5#"
        ],
        "description": "Look for piece coordination around the king. A forcing sequence may leave no legal defense.",
        "title": "#25 • Checkmate"
      },
      {
        "id": "lichess-007en",
        "source": "curated",
        "boxId": "box-mate",
        "theme": "Checkmate",
        "difficulty": "Advanced",
        "rating": 1862,
        "fen": "rn3rk1/4pp1p/3p2pB/2q4P/3QP1b1/Pp6/1P2B3/1K1R2NR b - - 0 20",
        "turn": "b",
        "solution": [
          "Qc2+",
          "Ka1",
          "Rxa3+",
          "bxa3",
          "Qa2#"
        ],
        "description": "Examine the defenders around the opponent’s king—can you remove or bypass them to weave a mating net?",
        "title": "#26 • Checkmate"
      },
      {
        "id": "lichess-00FND",
        "source": "curated",
        "boxId": "box-mate",
        "theme": "Checkmate",
        "difficulty": "Advanced",
        "rating": 1915,
        "fen": "8/1P6/8/7p/3P4/3k1p1P/4p3/4K3 b - - 1 49",
        "turn": "b",
        "solution": [
          "Ke3",
          "h4",
          "f2#"
        ],
        "description": "The enemy king is short on escape squares. Calculate your forcing checks before considering quiet moves.",
        "title": "#27 • Checkmate"
      },
      {
        "id": "lichess-005wy",
        "source": "curated",
        "boxId": "box-mate",
        "theme": "Checkmate",
        "difficulty": "Advanced",
        "rating": 1983,
        "fen": "1r6/pp2kppQ/2n1p1n1/3p2P1/5P2/2PqP3/PP1N4/2KR3R b - - 4 27",
        "turn": "b",
        "solution": [
          "Nb4",
          "cxb4",
          "Rc8+",
          "Nc4",
          "Rxc4#"
        ],
        "description": "The enemy king is short on escape squares. Calculate your forcing checks before considering quiet moves.",
        "title": "#28 • Checkmate"
      },
      {
        "id": "lichess-00NEO",
        "source": "curated",
        "boxId": "box-mate",
        "theme": "Checkmate",
        "difficulty": "Master",
        "rating": 2029,
        "fen": "4qr2/pR4pk/2b2p1p/4pPP1/3bB3/3P3Q/P1r4P/4BR1K w - - 1 25",
        "turn": "w",
        "solution": [
          "Qxh6+",
          "Kg8",
          "Qxg7#"
        ],
        "description": "Examine the defenders around the opponent’s king—can you remove or bypass them to weave a mating net?",
        "title": "#29 • Checkmate"
      },
      {
        "id": "lichess-00LRq",
        "source": "curated",
        "boxId": "box-mate",
        "theme": "Checkmate",
        "difficulty": "Master",
        "rating": 2259,
        "fen": "1k6/1p1q2r1/P2p3p/1NpPpn1Q/5b2/2P5/1P2B1P1/R6K w - - 4 29",
        "turn": "w",
        "solution": [
          "a7+",
          "Ka8",
          "Nc7+",
          "Qxc7",
          "Qe8+",
          "Qb8",
          "axb8=Q#"
        ],
        "description": "The enemy king is short on escape squares. Calculate your forcing checks before considering quiet moves.",
        "title": "#30 • Checkmate"
      }
    ]
  },
  {
    "id": "box-fork",
    "title": "Forks & Double Attacks",
    "subtitle": "Attack two targets at once to win material",
    "skillRange": "Beginner → Advanced",
    "puzzles": [
      {
        "id": "lichess-003jv",
        "source": "curated",
        "boxId": "box-fork",
        "theme": "Fork",
        "difficulty": "Beginner",
        "rating": 1018,
        "fen": "7R/1p2k2p/p2n2p1/4K3/8/6P1/P6P/8 b - - 11 37",
        "turn": "b",
        "solution": [
          "Nf7+",
          "Ke4",
          "Nxh8"
        ],
        "description": "Before settling for a simple trade, check if a forcing move creates a decisive double threat.",
        "title": "#1 • Fork"
      },
      {
        "id": "lichess-003Jb",
        "source": "curated",
        "boxId": "box-fork",
        "theme": "Fork",
        "difficulty": "Beginner",
        "rating": 1025,
        "fen": "6k1/Q2bqr1p/2rpp1pR/p7/Pp2P3/1B3P2/1PP3P1/2KR4 b - - 7 22",
        "turn": "b",
        "solution": [
          "Qg5+",
          "Kb1",
          "Qxh6"
        ],
        "description": "Before settling for a simple trade, check if a forcing move creates a decisive double threat.",
        "title": "#2 • Fork"
      },
      {
        "id": "lichess-003o0",
        "source": "curated",
        "boxId": "box-fork",
        "theme": "Fork",
        "difficulty": "Beginner",
        "rating": 1026,
        "fen": "r1bqk2r/pp1nbppp/3p4/1B1p4/3P1B2/5N2/PPP2PPP/R2QK2R b KQkq - 3 9",
        "turn": "b",
        "solution": [
          "Qa5+",
          "Qd2",
          "Qxb5"
        ],
        "description": "Look at the geometry between the opponent’s king and high-value pieces.",
        "title": "#3 • Fork"
      },
      {
        "id": "lichess-001wr",
        "source": "curated",
        "boxId": "box-fork",
        "theme": "Fork",
        "difficulty": "Beginner",
        "rating": 1033,
        "fen": "r4rk1/p3ppbp/Pp1q1np1/3PpbB1/2B5/2N2P2/1PPQ2PP/3RR1K1 b - - 0 18",
        "turn": "b",
        "solution": [
          "Qc5+",
          "Kh1",
          "Qxc4"
        ],
        "description": "Look at the geometry between the opponent’s king and high-value pieces.",
        "title": "#4 • Fork"
      },
      {
        "id": "lichess-003jb",
        "source": "curated",
        "boxId": "box-fork",
        "theme": "Fork",
        "difficulty": "Beginner",
        "rating": 1067,
        "fen": "r3kb1r/p4ppp/b3p3/2pq4/3Q4/4BN2/PPP2PPP/R3K2R w KQkq - 0 12",
        "turn": "w",
        "solution": [
          "Qa4+",
          "Bb5",
          "Qxb5+"
        ],
        "description": "Look at the geometry between the opponent’s king and high-value pieces.",
        "title": "#5 • Fork"
      },
      {
        "id": "lichess-003r5",
        "source": "curated",
        "boxId": "box-fork",
        "theme": "Fork",
        "difficulty": "Beginner",
        "rating": 1068,
        "fen": "r2qr1k1/ppp2ppp/4P3/8/1nP2Q2/2N2N1P/PP3KP1/R4R2 b - - 0 15",
        "turn": "b",
        "solution": [
          "Nd3+",
          "Kg1",
          "Nxf4"
        ],
        "description": "Before settling for a simple trade, check if a forcing move creates a decisive double threat.",
        "title": "#6 • Fork"
      },
      {
        "id": "lichess-0050w",
        "source": "curated",
        "boxId": "box-fork",
        "theme": "Fork",
        "difficulty": "Beginner",
        "rating": 1104,
        "fen": "5rk1/1p2p2p/p2p4/2pPb2R/2P1P3/1P1BKPrR/8/8 w - - 5 31",
        "turn": "w",
        "solution": [
          "Rxg3+",
          "Bxg3",
          "Rg5+",
          "Kf7",
          "Rxg3"
        ],
        "description": "Spot the undefended or loosely guarded pieces on the board—can one move threaten two targets at once?",
        "title": "#7 • Fork"
      },
      {
        "id": "lichess-000rO",
        "source": "curated",
        "boxId": "box-fork",
        "theme": "Fork",
        "difficulty": "Beginner",
        "rating": 1110,
        "fen": "3R4/8/8/KB2b3/1p6/1P2k3/3p4/8 b - - 0 58",
        "turn": "b",
        "solution": [
          "Bc7+",
          "Kxb4",
          "Bxd8"
        ],
        "description": "Spot the undefended or loosely guarded pieces on the board—can one move threaten two targets at once?",
        "title": "#8 • Fork"
      },
      {
        "id": "lichess-003jH",
        "source": "curated",
        "boxId": "box-fork",
        "theme": "Fork",
        "difficulty": "Beginner",
        "rating": 1144,
        "fen": "rn3rk1/p5pp/3N4/4np1q/5Q2/1P6/PB1P1KP1/2R4R b - - 1 25",
        "turn": "b",
        "solution": [
          "Nd3+",
          "Ke3",
          "Nxf4",
          "Rxh5",
          "Nxh5"
        ],
        "description": "Spot the undefended or loosely guarded pieces on the board—can one move threaten two targets at once?",
        "title": "#9 • Fork"
      },
      {
        "id": "lichess-003mh",
        "source": "curated",
        "boxId": "box-fork",
        "theme": "Decoy",
        "difficulty": "Beginner",
        "rating": 1250,
        "fen": "4rk1r/1pp2p2/p2p3p/3N4/3P2q1/8/PPP5/1K2Q1NR w - - 2 24",
        "turn": "w",
        "solution": [
          "Qxe8+",
          "Kxe8",
          "Nf6+",
          "Ke7",
          "Nxg4"
        ],
        "description": "Spot the undefended or loosely guarded pieces on the board—can one move threaten two targets at once?",
        "title": "#10 • Decoy"
      },
      {
        "id": "lichess-00Ea3",
        "source": "curated",
        "boxId": "box-fork",
        "theme": "Fork",
        "difficulty": "Intermediate",
        "rating": 1331,
        "fen": "3r4/p5k1/1p1qpr1p/1Q1pn1p1/3P1pP1/1PP5/P5PP/4RRK1 w - - 0 30",
        "turn": "w",
        "solution": [
          "dxe5",
          "Qc5+",
          "Qxc5",
          "bxc5",
          "exf6+"
        ],
        "description": "Before settling for a simple trade, check if a forcing move creates a decisive double threat.",
        "title": "#11 • Fork"
      },
      {
        "id": "lichess-00761",
        "source": "curated",
        "boxId": "box-fork",
        "theme": "Decoy",
        "difficulty": "Intermediate",
        "rating": 1343,
        "fen": "3r2k1/1b4bR/p2P2p1/3p2N1/2p5/2P2N2/PP6/2K5 w - - 0 29",
        "turn": "w",
        "solution": [
          "Rxg7+",
          "Kxg7",
          "Ne6+",
          "Kg8",
          "Nxd8"
        ],
        "description": "Spot the undefended or loosely guarded pieces on the board—can one move threaten two targets at once?",
        "title": "#12 • Decoy"
      },
      {
        "id": "lichess-00Myw",
        "source": "curated",
        "boxId": "box-fork",
        "theme": "Fork",
        "difficulty": "Intermediate",
        "rating": 1405,
        "fen": "r1b3rk/2q2p2/1n2p2n/p2pP1NP/P1pP1QP1/1pP5/1P3PB1/R3R1K1 w - - 5 27",
        "turn": "w",
        "solution": [
          "Qf6+",
          "Rg7",
          "Qxh6+"
        ],
        "description": "Before settling for a simple trade, check if a forcing move creates a decisive double threat.",
        "title": "#13 • Fork"
      },
      {
        "id": "lichess-008D5",
        "source": "curated",
        "boxId": "box-fork",
        "theme": "Fork",
        "difficulty": "Intermediate",
        "rating": 1446,
        "fen": "r1bqk2r/pp3ppp/4p3/3pPn2/1b1P1P2/2N5/PP4PP/R1BQKB1R w KQkq - 3 10",
        "turn": "w",
        "solution": [
          "Qa4+",
          "Bd7",
          "Qxb4"
        ],
        "description": "Look at the geometry between the opponent’s king and high-value pieces.",
        "title": "#14 • Fork"
      },
      {
        "id": "lichess-00IUT",
        "source": "curated",
        "boxId": "box-fork",
        "theme": "Fork",
        "difficulty": "Intermediate",
        "rating": 1510,
        "fen": "1r2r1k1/ppp1q1pp/4b3/4P3/1Q1R1P2/8/P5PP/R1B3K1 b - - 0 19",
        "turn": "b",
        "solution": [
          "c5",
          "Qa3",
          "cxd4",
          "Qxe7",
          "Rxe7"
        ],
        "description": "Look at the geometry between the opponent’s king and high-value pieces.",
        "title": "#15 • Fork"
      },
      {
        "id": "lichess-000Pw",
        "source": "curated",
        "boxId": "box-fork",
        "theme": "Fork",
        "difficulty": "Intermediate",
        "rating": 1540,
        "fen": "6k1/5p1p/4p3/4q3/3n4/2Q3P1/PP1N1P1P/6K1 b - - 3 37",
        "turn": "b",
        "solution": [
          "Ne2+",
          "Kf1",
          "Nxc3"
        ],
        "description": "Look at the geometry between the opponent’s king and high-value pieces.",
        "title": "#16 • Fork"
      },
      {
        "id": "lichess-00Nf5",
        "source": "curated",
        "boxId": "box-fork",
        "theme": "Fork",
        "difficulty": "Intermediate",
        "rating": 1581,
        "fen": "r1bq1rk1/pp2bppp/2pp1n2/8/5P2/2N2N2/PBPPB1PP/R2Q1RK1 b - - 6 11",
        "turn": "b",
        "solution": [
          "Qb6+",
          "Kh1",
          "Qxb2",
          "Rb1",
          "Qa3"
        ],
        "description": "Look at the geometry between the opponent’s king and high-value pieces.",
        "title": "#17 • Fork"
      },
      {
        "id": "lichess-00HzX",
        "source": "curated",
        "boxId": "box-fork",
        "theme": "Fork",
        "difficulty": "Intermediate",
        "rating": 1607,
        "fen": "4r1k1/5pp1/7R/1p6/8/1PP3QP/2q2PP1/6K1 b - - 0 29",
        "turn": "b",
        "solution": [
          "Qc1+",
          "Kh2",
          "Qxh6"
        ],
        "description": "Spot the undefended or loosely guarded pieces on the board—can one move threaten two targets at once?",
        "title": "#18 • Fork"
      },
      {
        "id": "lichess-0017R",
        "source": "curated",
        "boxId": "box-fork",
        "theme": "Fork",
        "difficulty": "Advanced",
        "rating": 1652,
        "fen": "r2qk2r/pp2ppbp/1n1p2p1/3P4/2n5/2NBBP1P/PP3P2/R2QK2R w KQkq - 0 13",
        "turn": "w",
        "solution": [
          "Bxc4",
          "Nxc4",
          "Qa4+",
          "Qd7",
          "Qxc4"
        ],
        "description": "Before settling for a simple trade, check if a forcing move creates a decisive double threat.",
        "title": "#19 • Fork"
      },
      {
        "id": "lichess-00NHK",
        "source": "curated",
        "boxId": "box-fork",
        "theme": "Decoy",
        "difficulty": "Advanced",
        "rating": 1675,
        "fen": "r1b2rk1/1p2b1p1/pq2p1P1/3pn3/1P1P4/P1N1P3/6P1/R2QK2R w KQ - 0 18",
        "turn": "w",
        "solution": [
          "Rh8+",
          "Kxh8",
          "Qh5+",
          "Kg8",
          "Qh7#"
        ],
        "description": "Spot the undefended or loosely guarded pieces on the board—can one move threaten two targets at once?",
        "title": "#20 • Decoy"
      },
      {
        "id": "lichess-00Kia",
        "source": "curated",
        "boxId": "box-fork",
        "theme": "Discovered Attack",
        "difficulty": "Advanced",
        "rating": 1717,
        "fen": "5r1k/4n2p/1p4p1/pP5Q/P2pB2K/6P1/2P4P/4q3 w - - 0 38",
        "turn": "w",
        "solution": [
          "Qe5+",
          "Kg8",
          "Bd5+",
          "Nxd5",
          "Qxe1"
        ],
        "description": "Look at the geometry between the opponent’s king and high-value pieces.",
        "title": "#21 • Discovered Attack"
      },
      {
        "id": "lichess-0047P",
        "source": "curated",
        "boxId": "box-fork",
        "theme": "Fork",
        "difficulty": "Advanced",
        "rating": 1766,
        "fen": "8/1N3k2/6p1/8/2P3P1/pr6/R7/5K2 b - - 2 56",
        "turn": "b",
        "solution": [
          "Rb1+",
          "Ke2",
          "Rb2+",
          "Kd1",
          "Rxa2"
        ],
        "description": "Before settling for a simple trade, check if a forcing move creates a decisive double threat.",
        "title": "#22 • Fork"
      },
      {
        "id": "lichess-00Hpe",
        "source": "curated",
        "boxId": "box-fork",
        "theme": "Fork",
        "difficulty": "Advanced",
        "rating": 1768,
        "fen": "1rr3k1/4Qppp/q3p3/p2pn3/3N4/4P2P/5PP1/RR4K1 w - - 0 30",
        "turn": "w",
        "solution": [
          "Rxb8",
          "Rxb8",
          "Qc7",
          "Rc8",
          "Qxe5"
        ],
        "description": "Before settling for a simple trade, check if a forcing move creates a decisive double threat.",
        "title": "#23 • Fork"
      },
      {
        "id": "lichess-005HG",
        "source": "curated",
        "boxId": "box-fork",
        "theme": "Fork",
        "difficulty": "Advanced",
        "rating": 1778,
        "fen": "r2q1rk1/p1p2pp1/3bbn1p/4N3/8/1P4P1/PBQPPP1P/RN2K2R b KQ - 2 12",
        "turn": "b",
        "solution": [
          "Bxe5",
          "Bxe5",
          "Qd5",
          "f3",
          "Qxe5"
        ],
        "description": "Spot the undefended or loosely guarded pieces on the board—can one move threaten two targets at once?",
        "title": "#24 • Fork"
      },
      {
        "id": "lichess-006om",
        "source": "curated",
        "boxId": "box-fork",
        "theme": "Fork",
        "difficulty": "Advanced",
        "rating": 1783,
        "fen": "1r3k2/5p1p/2p1pp2/P2n4/r3N3/P4PK1/2R2P1P/2R5 w - - 10 30",
        "turn": "w",
        "solution": [
          "Nc5",
          "Rxa5",
          "Nd7+",
          "Kg7",
          "Nxb8"
        ],
        "description": "Look at the geometry between the opponent’s king and high-value pieces.",
        "title": "#25 • Fork"
      },
      {
        "id": "lichess-008lc",
        "source": "curated",
        "boxId": "box-fork",
        "theme": "Decoy",
        "difficulty": "Advanced",
        "rating": 1912,
        "fen": "7k/pb1qn1rn/1p2R2Q/2p2p2/2Pp4/3B4/PP3P1P/4RK2 w - - 2 28",
        "turn": "w",
        "solution": [
          "Qxg7+",
          "Kxg7",
          "Rxe7+",
          "Qxe7",
          "Rxe7+"
        ],
        "description": "Before settling for a simple trade, check if a forcing move creates a decisive double threat.",
        "title": "#26 • Decoy"
      },
      {
        "id": "lichess-00Feu",
        "source": "curated",
        "boxId": "box-fork",
        "theme": "Fork",
        "difficulty": "Master",
        "rating": 2011,
        "fen": "4Rrk1/p6p/1pp2rp1/8/5B1q/4QP1P/P1P2PK1/8 w - - 3 29",
        "turn": "w",
        "solution": [
          "Bg5",
          "Qxg5+",
          "Qxg5"
        ],
        "description": "Spot the undefended or loosely guarded pieces on the board—can one move threaten two targets at once?",
        "title": "#27 • Fork"
      },
      {
        "id": "lichess-00H2I",
        "source": "curated",
        "boxId": "box-fork",
        "theme": "Fork",
        "difficulty": "Master",
        "rating": 2052,
        "fen": "4rrk1/ppp2pp1/7p/3n4/3P3q/1P2p2P/PB4P1/R2QRBK1 b - - 3 23",
        "turn": "b",
        "solution": [
          "Qf2+",
          "Kh2",
          "Qxb2"
        ],
        "description": "Look at the geometry between the opponent’s king and high-value pieces.",
        "title": "#28 • Fork"
      },
      {
        "id": "lichess-00KNK",
        "source": "curated",
        "boxId": "box-fork",
        "theme": "Deflection",
        "difficulty": "Master",
        "rating": 2052,
        "fen": "r3r1k1/p1p4p/3b4/6qN/4p3/1P1b1Q2/P2P1PP1/B5KR w - - 0 23",
        "turn": "w",
        "solution": [
          "Nf6+",
          "Kf8",
          "Nxh7+",
          "Ke7",
          "Bf6+",
          "Qxf6",
          "Qxf6+"
        ],
        "description": "Spot the undefended or loosely guarded pieces on the board—can one move threaten two targets at once?",
        "title": "#29 • Deflection"
      },
      {
        "id": "lichess-00LZl",
        "source": "curated",
        "boxId": "box-fork",
        "theme": "Deflection",
        "difficulty": "Master",
        "rating": 2185,
        "fen": "r2qk2r/ppp2ppp/2n5/3pPb2/1b1n1B2/2NB1N2/PP3PPP/R2QK2R w KQkq - 4 10",
        "turn": "w",
        "solution": [
          "Nxd4",
          "Nxd4",
          "Qa4+",
          "Nc6",
          "Bxf5"
        ],
        "description": "Before settling for a simple trade, check if a forcing move creates a decisive double threat.",
        "title": "#30 • Deflection"
      }
    ]
  },
  {
    "id": "box-pin-skewer",
    "title": "Pins & Skewers",
    "subtitle": "Exploit aligned pieces along files, ranks & diagonals",
    "skillRange": "Beginner → Advanced",
    "puzzles": [
      {
        "id": "lichess-00Mj0",
        "source": "curated",
        "boxId": "box-pin-skewer",
        "theme": "Skewer",
        "difficulty": "Beginner",
        "rating": 837,
        "fen": "5R2/8/1p1p2p1/1P4k1/2P1P3/5KP1/8/6r1 b - - 18 55",
        "turn": "b",
        "solution": [
          "Rf1+",
          "Ke3",
          "Rxf8"
        ],
        "description": "Can you attack a high-value piece so that moving it exposes an even bigger prize behind it?",
        "title": "#1 • Skewer"
      },
      {
        "id": "lichess-00KMV",
        "source": "curated",
        "boxId": "box-pin-skewer",
        "theme": "Skewer",
        "difficulty": "Beginner",
        "rating": 896,
        "fen": "1r3k2/1p1q1p2/p2p2p1/2pP2bp/2P1n1n1/1PQ3P1/P3N1K1/3N1R1R w - - 0 29",
        "turn": "w",
        "solution": [
          "Qh8+",
          "Ke7",
          "Qxb8"
        ],
        "description": "A pinned piece cannot move freely—look for ways to pile pressure onto it or exploit what it guards.",
        "title": "#2 • Skewer"
      },
      {
        "id": "lichess-00PrK",
        "source": "curated",
        "boxId": "box-pin-skewer",
        "theme": "Skewer",
        "difficulty": "Beginner",
        "rating": 968,
        "fen": "8/7R/r3k3/4p2p/3b2p1/3K4/8/5R2 w - - 0 56",
        "turn": "w",
        "solution": [
          "Rh6+",
          "Kd5",
          "Rxa6"
        ],
        "description": "Scan open files, ranks, and diagonals for enemy pieces lined up behind one another.",
        "title": "#3 • Skewer"
      },
      {
        "id": "lichess-0039T",
        "source": "curated",
        "boxId": "box-pin-skewer",
        "theme": "Skewer",
        "difficulty": "Beginner",
        "rating": 1092,
        "fen": "1r5r/p3kp2/4p2p/4P3/R4Pp1/6P1/P1P4P/4K2R b K - 2 25",
        "turn": "b",
        "solution": [
          "Rb1+",
          "Kf2",
          "Rxh1",
          "Rxa7+",
          "Kf8"
        ],
        "description": "A pinned piece cannot move freely—look for ways to pile pressure onto it or exploit what it guards.",
        "title": "#4 • Skewer"
      },
      {
        "id": "lichess-007tv",
        "source": "curated",
        "boxId": "box-pin-skewer",
        "theme": "Skewer",
        "difficulty": "Beginner",
        "rating": 1128,
        "fen": "r3k1nr/1pp2ppp/1pnp4/4p1q1/2B1P3/3P1Q1P/PPP2PP1/R4RK1 w kq - 0 12",
        "turn": "w",
        "solution": [
          "Qxf7+",
          "Kd8",
          "Qf8+",
          "Kd7",
          "Qxa8"
        ],
        "description": "A pinned piece cannot move freely—look for ways to pile pressure onto it or exploit what it guards.",
        "title": "#5 • Skewer"
      },
      {
        "id": "lichess-00AB1",
        "source": "curated",
        "boxId": "box-pin-skewer",
        "theme": "Skewer",
        "difficulty": "Beginner",
        "rating": 1129,
        "fen": "8/7Q/3p1kp1/1p6/2b5/2q4P/5PPK/8 w - - 0 37",
        "turn": "w",
        "solution": [
          "Qh8+",
          "Ke6",
          "Qxc3"
        ],
        "description": "Can you attack a high-value piece so that moving it exposes an even bigger prize behind it?",
        "title": "#6 • Skewer"
      },
      {
        "id": "lichess-001xl",
        "source": "curated",
        "boxId": "box-pin-skewer",
        "theme": "Skewer",
        "difficulty": "Beginner",
        "rating": 1163,
        "fen": "8/4R3/p4kpp/3B4/5q2/8/5P1P/6K1 w - - 6 41",
        "turn": "w",
        "solution": [
          "Rf7+",
          "Ke5",
          "Rxf4"
        ],
        "description": "Scan open files, ranks, and diagonals for enemy pieces lined up behind one another.",
        "title": "#7 • Skewer"
      },
      {
        "id": "lichess-00ICz",
        "source": "curated",
        "boxId": "box-pin-skewer",
        "theme": "Skewer",
        "difficulty": "Beginner",
        "rating": 1181,
        "fen": "2k3r1/1p1q3p/1p2p3/1NbpQr2/P1p2P2/6P1/6KP/R4R2 w - - 1 32",
        "turn": "w",
        "solution": [
          "Na7+",
          "Kd8",
          "Qb8+",
          "Ke7",
          "Qxg8"
        ],
        "description": "Scan open files, ranks, and diagonals for enemy pieces lined up behind one another.",
        "title": "#8 • Skewer"
      },
      {
        "id": "lichess-003eP",
        "source": "curated",
        "boxId": "box-pin-skewer",
        "theme": "Skewer",
        "difficulty": "Beginner",
        "rating": 1184,
        "fen": "6k1/r1b1q3/2p3p1/2Pp4/1P2p1n1/2B1P3/NQ6/2K4R w - - 2 37",
        "turn": "w",
        "solution": [
          "Rh8+",
          "Kf7",
          "Rh7+",
          "Ke8",
          "Rxe7+"
        ],
        "description": "Can you attack a high-value piece so that moving it exposes an even bigger prize behind it?",
        "title": "#9 • Skewer"
      },
      {
        "id": "lichess-005Bm",
        "source": "curated",
        "boxId": "box-pin-skewer",
        "theme": "Checkmate",
        "difficulty": "Beginner",
        "rating": 1284,
        "fen": "4rk2/p4q2/1p3Q1b/8/1p5N/2P1p3/P3P3/2K5 w - - 1 44",
        "turn": "w",
        "solution": [
          "Ng6+",
          "Kg8",
          "Qh8#"
        ],
        "description": "Scan open files, ranks, and diagonals for enemy pieces lined up behind one another.",
        "title": "#10 • Checkmate"
      },
      {
        "id": "lichess-00WJN",
        "source": "curated",
        "boxId": "box-pin-skewer",
        "theme": "Skewer",
        "difficulty": "Intermediate",
        "rating": 1303,
        "fen": "5Q2/7K/8/8/4p2P/3k2q1/8/8 w - - 2 54",
        "turn": "w",
        "solution": [
          "Qa3+",
          "Kd2",
          "Qxg3"
        ],
        "description": "Can you attack a high-value piece so that moving it exposes an even bigger prize behind it?",
        "title": "#11 • Skewer"
      },
      {
        "id": "lichess-003S3",
        "source": "curated",
        "boxId": "box-pin-skewer",
        "theme": "Pin",
        "difficulty": "Intermediate",
        "rating": 1319,
        "fen": "1r3k1r/pNqnppb1/6pn/2p3Np/7P/2P2Q2/PP3PP1/R1B1K2R w KQ - 3 16",
        "turn": "w",
        "solution": [
          "Ne6+",
          "Kg8",
          "Nxc7"
        ],
        "description": "Can you attack a high-value piece so that moving it exposes an even bigger prize behind it?",
        "title": "#12 • Pin"
      },
      {
        "id": "lichess-004mT",
        "source": "curated",
        "boxId": "box-pin-skewer",
        "theme": "Skewer",
        "difficulty": "Intermediate",
        "rating": 1354,
        "fen": "5Q2/8/1bk1p1p1/5p2/3p4/5qPK/7P/8 w - - 2 52",
        "turn": "w",
        "solution": [
          "Qa8+",
          "Kd6",
          "Qxf3"
        ],
        "description": "Scan open files, ranks, and diagonals for enemy pieces lined up behind one another.",
        "title": "#13 • Skewer"
      },
      {
        "id": "lichess-00YbZ",
        "source": "curated",
        "boxId": "box-pin-skewer",
        "theme": "Checkmate",
        "difficulty": "Intermediate",
        "rating": 1380,
        "fen": "b6k/8/1Q4p1/4q2p/5r1P/P1N3R1/1PP3PK/8 b - - 4 35",
        "turn": "b",
        "solution": [
          "Rxh4+",
          "Kg1",
          "Qe1#"
        ],
        "description": "A pinned piece cannot move freely—look for ways to pile pressure onto it or exploit what it guards.",
        "title": "#14 • Checkmate"
      },
      {
        "id": "lichess-001m3",
        "source": "curated",
        "boxId": "box-pin-skewer",
        "theme": "Skewer",
        "difficulty": "Intermediate",
        "rating": 1452,
        "fen": "7r/6k1/2b1Rp2/8/P1N3p1/5nP1/5P2/Q4K2 b - - 0 38",
        "turn": "b",
        "solution": [
          "Rh1+",
          "Ke2",
          "Rxa1"
        ],
        "description": "A pinned piece cannot move freely—look for ways to pile pressure onto it or exploit what it guards.",
        "title": "#15 • Skewer"
      },
      {
        "id": "lichess-00M1q",
        "source": "curated",
        "boxId": "box-pin-skewer",
        "theme": "Pin",
        "difficulty": "Intermediate",
        "rating": 1493,
        "fen": "2r3k1/2r3p1/p3pqQ1/1p1p4/nP1P4/2P4R/P4PPP/2R3K1 w - - 1 31",
        "turn": "w",
        "solution": [
          "Qh7+",
          "Kf7",
          "Rf3",
          "Qxf3",
          "gxf3"
        ],
        "description": "Scan open files, ranks, and diagonals for enemy pieces lined up behind one another.",
        "title": "#16 • Pin"
      },
      {
        "id": "lichess-00F5G",
        "source": "curated",
        "boxId": "box-pin-skewer",
        "theme": "Deflection",
        "difficulty": "Intermediate",
        "rating": 1520,
        "fen": "2rqrbk1/pp3ppp/8/3p1N2/3NnnQ1/2P4P/PP3PP1/R4RK1 w - - 0 23",
        "turn": "w",
        "solution": [
          "Nh6+",
          "Kh8",
          "Nxf7+"
        ],
        "description": "A pinned piece cannot move freely—look for ways to pile pressure onto it or exploit what it guards.",
        "title": "#17 • Deflection"
      },
      {
        "id": "lichess-00O9Z",
        "source": "curated",
        "boxId": "box-pin-skewer",
        "theme": "Back Rank Mate",
        "difficulty": "Intermediate",
        "rating": 1581,
        "fen": "5Q1R/5p1p/1b3qp1/p6k/P2P4/8/1P2rPPP/5RK1 b - - 8 32",
        "turn": "b",
        "solution": [
          "Qxf2+",
          "Rxf2",
          "Re1+",
          "Rf1",
          "Bxd4+",
          "Kh1",
          "Rxf1#"
        ],
        "description": "A pinned piece cannot move freely—look for ways to pile pressure onto it or exploit what it guards.",
        "title": "#18 • Back Rank Mate"
      },
      {
        "id": "lichess-00LNH",
        "source": "curated",
        "boxId": "box-pin-skewer",
        "theme": "Pin",
        "difficulty": "Advanced",
        "rating": 1663,
        "fen": "1k2r3/pp2r2p/2pqbpp1/3n4/3P1p2/1B3N1P/PPQB1PP1/1K1RR3 b - - 3 22",
        "turn": "b",
        "solution": [
          "Bf5",
          "Qxf5",
          "gxf5"
        ],
        "description": "Can you attack a high-value piece so that moving it exposes an even bigger prize behind it?",
        "title": "#19 • Pin"
      },
      {
        "id": "lichess-00XZR",
        "source": "curated",
        "boxId": "box-pin-skewer",
        "theme": "Pin",
        "difficulty": "Advanced",
        "rating": 1663,
        "fen": "8/2p5/p1n5/1pP1p2k/1P1p4/P2P3q/5P2/R4KR1 w - - 0 35",
        "turn": "w",
        "solution": [
          "Ke2",
          "e4",
          "Rh1",
          "exd3+",
          "Kd2"
        ],
        "description": "Scan open files, ranks, and diagonals for enemy pieces lined up behind one another.",
        "title": "#20 • Pin"
      },
      {
        "id": "lichess-00734",
        "source": "curated",
        "boxId": "box-pin-skewer",
        "theme": "Pin",
        "difficulty": "Advanced",
        "rating": 1692,
        "fen": "r4bk1/2rqp2p/n1p3p1/3p1p2/3P1P1B/pP1BP3/P1Q2PRP/1KR5 w - - 1 27",
        "turn": "w",
        "solution": [
          "Bxf5",
          "e6",
          "Bxg6"
        ],
        "description": "Scan open files, ranks, and diagonals for enemy pieces lined up behind one another.",
        "title": "#21 • Pin"
      },
      {
        "id": "lichess-003wQ",
        "source": "curated",
        "boxId": "box-pin-skewer",
        "theme": "Discovered Attack",
        "difficulty": "Advanced",
        "rating": 1895,
        "fen": "2r2rk1/6pp/3Q1q2/8/3N1B2/6P1/PP1K3P/5R2 b - - 0 24",
        "turn": "b",
        "solution": [
          "Qxd6",
          "Bxd6",
          "Rxf1"
        ],
        "description": "Scan open files, ranks, and diagonals for enemy pieces lined up behind one another.",
        "title": "#22 • Discovered Attack"
      },
      {
        "id": "lichess-001kG",
        "source": "curated",
        "boxId": "box-pin-skewer",
        "theme": "Pin",
        "difficulty": "Advanced",
        "rating": 1952,
        "fen": "rnbq3r/1p3kpp/p4n2/2b5/2pNP3/2N5/PPP3PP/R1BQ1RK1 w - - 2 12",
        "turn": "w",
        "solution": [
          "Qh5+",
          "Kg8",
          "Qxc5"
        ],
        "description": "Scan open files, ranks, and diagonals for enemy pieces lined up behind one another.",
        "title": "#23 • Pin"
      },
      {
        "id": "lichess-000qP",
        "source": "curated",
        "boxId": "box-pin-skewer",
        "theme": "Skewer",
        "difficulty": "Master",
        "rating": 2087,
        "fen": "8/7R/8/5p2/4bk1P/8/2r5/5KR1 b - - 8 51",
        "turn": "b",
        "solution": [
          "Kf3",
          "Ke1",
          "Rc1+",
          "Kd2",
          "Rxg1"
        ],
        "description": "Can you attack a high-value piece so that moving it exposes an even bigger prize behind it?",
        "title": "#24 • Skewer"
      },
      {
        "id": "lichess-003Ec",
        "source": "curated",
        "boxId": "box-pin-skewer",
        "theme": "Pin",
        "difficulty": "Master",
        "rating": 2241,
        "fen": "3r4/p4R2/1pb2Pp1/n1p1Qqkp/8/P7/1P4PP/6RK w - - 3 33",
        "turn": "w",
        "solution": [
          "Qe3+",
          "Qf4",
          "h4+",
          "Kf5",
          "Qh3+"
        ],
        "description": "Can you attack a high-value piece so that moving it exposes an even bigger prize behind it?",
        "title": "#25 • Pin"
      },
      {
        "id": "lichess-008LT",
        "source": "curated",
        "boxId": "box-pin-skewer",
        "theme": "Pin",
        "difficulty": "Master",
        "rating": 2241,
        "fen": "r4r1k/6p1/b3p1nN/p1pp4/1p3P1q/3P1Q1B/PPP2PK1/R6R w - - 1 27",
        "turn": "w",
        "solution": [
          "Nf7+",
          "Rxf7",
          "Bxe6"
        ],
        "description": "Can you attack a high-value piece so that moving it exposes an even bigger prize behind it?",
        "title": "#26 • Pin"
      },
      {
        "id": "lichess-004Op",
        "source": "curated",
        "boxId": "box-pin-skewer",
        "theme": "Deflection",
        "difficulty": "Master",
        "rating": 2251,
        "fen": "2kr2r1/1bp4n/1pq1p2p/p1P5/1P3B2/P6P/5RP1/RB3QK1 b - - 4 26",
        "turn": "b",
        "solution": [
          "Rd1",
          "Qxd1",
          "Rxg2+",
          "Kf1",
          "Rg1+",
          "Ke2",
          "Rxd1"
        ],
        "description": "A pinned piece cannot move freely—look for ways to pile pressure onto it or exploit what it guards.",
        "title": "#27 • Deflection"
      },
      {
        "id": "lichess-006XF",
        "source": "curated",
        "boxId": "box-pin-skewer",
        "theme": "Pin",
        "difficulty": "Master",
        "rating": 2372,
        "fen": "r5kr/pp1qb1p1/2p4p/3pP2Q/3Pb3/2P1B3/PP4PP/R4RK1 w - - 2 18",
        "turn": "w",
        "solution": [
          "Qf7+",
          "Kh7",
          "Rf6",
          "Bxf6",
          "Qxd7"
        ],
        "description": "Can you attack a high-value piece so that moving it exposes an even bigger prize behind it?",
        "title": "#28 • Pin"
      },
      {
        "id": "lichess-008EC",
        "source": "curated",
        "boxId": "box-pin-skewer",
        "theme": "Skewer",
        "difficulty": "Master",
        "rating": 2387,
        "fen": "6k1/4rRp1/p6p/7P/q1pP4/2Pb2Q1/P4RP1/6K1 b - - 0 31",
        "turn": "b",
        "solution": [
          "Rxf7",
          "Qb8+",
          "Kh7",
          "Rxf7",
          "Qd1+",
          "Kf2",
          "Qf1+",
          "Kg3",
          "Qxf7"
        ],
        "description": "A pinned piece cannot move freely—look for ways to pile pressure onto it or exploit what it guards.",
        "title": "#29 • Skewer"
      },
      {
        "id": "lichess-002e8",
        "source": "curated",
        "boxId": "box-pin-skewer",
        "theme": "Pin",
        "difficulty": "Master",
        "rating": 2502,
        "fen": "3rnrk1/1b3pp1/4pb2/p3q3/1p1N4/3B2R1/PPPQN2P/1K4R1 w - - 2 24",
        "turn": "w",
        "solution": [
          "Qh6",
          "g6",
          "Rh3"
        ],
        "description": "A pinned piece cannot move freely—look for ways to pile pressure onto it or exploit what it guards.",
        "title": "#30 • Pin"
      }
    ]
  },
  {
    "id": "box-discovered",
    "title": "Discovered Attacks & Deflection",
    "subtitle": "Uncover hidden lines and overload key defenders",
    "skillRange": "Intermediate → Master",
    "puzzles": [
      {
        "id": "lichess-00GBX",
        "source": "curated",
        "boxId": "box-discovered",
        "theme": "Discovered Attack",
        "difficulty": "Beginner",
        "rating": 862,
        "fen": "r6k/pp2n1pp/2nN4/4p1r1/1PB5/2P4b/P3Nb1P/R2R3K w - - 0 23",
        "turn": "w",
        "solution": [
          "Nf7+",
          "Kg8",
          "Nxg5+"
        ],
        "description": "Notice which of your long-range pieces are blocked by your own piece—moving that blocker with tempo can be lethal.",
        "title": "#1 • Discovered Attack"
      },
      {
        "id": "lichess-002Mm",
        "source": "curated",
        "boxId": "box-discovered",
        "theme": "Deflection",
        "difficulty": "Beginner",
        "rating": 918,
        "fen": "rn1qrk2/ppp3pQ/3p1pP1/3Pp3/2P1P3/8/PP3PP1/R1B1K3 w Q - 3 17",
        "turn": "w",
        "solution": [
          "Qh8+",
          "Ke7",
          "Qxg7#"
        ],
        "description": "Notice which of your long-range pieces are blocked by your own piece—moving that blocker with tempo can be lethal.",
        "title": "#2 • Deflection"
      },
      {
        "id": "lichess-00E29",
        "source": "curated",
        "boxId": "box-discovered",
        "theme": "Discovered Attack",
        "difficulty": "Beginner",
        "rating": 1016,
        "fen": "r1b2rk1/4bppp/p1n5/3q4/Pp6/3B1N2/1B3PPP/R2Q1RK1 w - - 0 18",
        "turn": "w",
        "solution": [
          "Bxh7+",
          "Kxh7",
          "Qxd5"
        ],
        "description": "Look for hidden batteries and overloaded defenders in this tactical position.",
        "title": "#3 • Discovered Attack"
      },
      {
        "id": "lichess-008Y3",
        "source": "curated",
        "boxId": "box-discovered",
        "theme": "Discovered Attack",
        "difficulty": "Beginner",
        "rating": 1085,
        "fen": "r5k1/1p1r1pp1/p3pnp1/2qN4/8/1Q5P/PP3PP1/3RR1K1 w - - 0 25",
        "turn": "w",
        "solution": [
          "Nxf6+",
          "gxf6",
          "Rxd7"
        ],
        "description": "Notice which of your long-range pieces are blocked by your own piece—moving that blocker with tempo can be lethal.",
        "title": "#4 • Discovered Attack"
      },
      {
        "id": "lichess-00DEc",
        "source": "curated",
        "boxId": "box-discovered",
        "theme": "Discovered Attack",
        "difficulty": "Beginner",
        "rating": 1091,
        "fen": "8/p5pk/1p3b1p/3r3P/6P1/3nBN2/P4PK1/3R4 b - - 4 30",
        "turn": "b",
        "solution": [
          "Nf4+",
          "Bxf4",
          "Rxd1"
        ],
        "description": "Identify which enemy defender is doing too many jobs at once, and look for a way to pull it away.",
        "title": "#5 • Discovered Attack"
      },
      {
        "id": "lichess-00DBg",
        "source": "curated",
        "boxId": "box-discovered",
        "theme": "Decoy",
        "difficulty": "Beginner",
        "rating": 1096,
        "fen": "rn2kbnr/pp6/2p2p2/4P3/4P1pq/2N3N1/PPPB1KB1/R2Q1R2 b kq - 2 17",
        "turn": "b",
        "solution": [
          "Bc5+",
          "Be3",
          "Bxe3+",
          "Kxe3",
          "Qxg3+"
        ],
        "description": "Notice which of your long-range pieces are blocked by your own piece—moving that blocker with tempo can be lethal.",
        "title": "#6 • Decoy"
      },
      {
        "id": "lichess-0088O",
        "source": "curated",
        "boxId": "box-discovered",
        "theme": "Deflection",
        "difficulty": "Beginner",
        "rating": 1132,
        "fen": "7Q/2p5/1p2prp1/p4k1p/q4p1P/8/6RK/8 w - - 0 38",
        "turn": "w",
        "solution": [
          "Rg5+",
          "Ke4",
          "Qxf6"
        ],
        "description": "Look for hidden batteries and overloaded defenders in this tactical position.",
        "title": "#7 • Deflection"
      },
      {
        "id": "lichess-00Bul",
        "source": "curated",
        "boxId": "box-discovered",
        "theme": "Discovered Attack",
        "difficulty": "Beginner",
        "rating": 1191,
        "fen": "rnbqk2r/pp3ppp/5n2/4N3/2p5/2P5/P1PPQPPP/R1B1K2R w KQkq - 0 9",
        "turn": "w",
        "solution": [
          "Nc6+",
          "Be6",
          "Nxd8"
        ],
        "description": "Look for hidden batteries and overloaded defenders in this tactical position.",
        "title": "#8 • Discovered Attack"
      },
      {
        "id": "lichess-004LZ",
        "source": "curated",
        "boxId": "box-discovered",
        "theme": "Deflection",
        "difficulty": "Beginner",
        "rating": 1215,
        "fen": "8/7R/5p2/p7/7P/2p5/3k2N1/1K6 b - - 0 48",
        "turn": "b",
        "solution": [
          "c2+",
          "Ka2",
          "c1=Q",
          "Rd7+",
          "Ke2"
        ],
        "description": "Identify which enemy defender is doing too many jobs at once, and look for a way to pull it away.",
        "title": "#9 • Deflection"
      },
      {
        "id": "lichess-00AdI",
        "source": "curated",
        "boxId": "box-discovered",
        "theme": "Discovered Attack",
        "difficulty": "Beginner",
        "rating": 1289,
        "fen": "3r4/4kp1p/1PQ1p1p1/p3b3/1p2P2P/1P5K/6P1/8 b - - 2 36",
        "turn": "b",
        "solution": [
          "Rd3+",
          "g3",
          "Rxg3+",
          "Kh2",
          "Rc3+"
        ],
        "description": "Identify which enemy defender is doing too many jobs at once, and look for a way to pull it away.",
        "title": "#10 • Discovered Attack"
      },
      {
        "id": "lichess-00O37",
        "source": "curated",
        "boxId": "box-discovered",
        "theme": "Discovered Attack",
        "difficulty": "Intermediate",
        "rating": 1300,
        "fen": "r1q1r1k1/1p3pp1/n1p4p/p2pp2P/P3P3/2P2P2/1P1QBb2/R1BK3R w - - 0 24",
        "turn": "w",
        "solution": [
          "Bxa6",
          "bxa6",
          "Qxf2"
        ],
        "description": "Identify which enemy defender is doing too many jobs at once, and look for a way to pull it away.",
        "title": "#11 • Discovered Attack"
      },
      {
        "id": "lichess-00DcC",
        "source": "curated",
        "boxId": "box-discovered",
        "theme": "Deflection",
        "difficulty": "Intermediate",
        "rating": 1400,
        "fen": "5k2/6p1/p1b3Pp/2N2P1r/p7/8/1KP5/5R2 w - - 0 37",
        "turn": "w",
        "solution": [
          "Ne6+",
          "Ke7",
          "Nxg7"
        ],
        "description": "Identify which enemy defender is doing too many jobs at once, and look for a way to pull it away.",
        "title": "#12 • Deflection"
      },
      {
        "id": "lichess-0048r",
        "source": "curated",
        "boxId": "box-discovered",
        "theme": "Deflection",
        "difficulty": "Intermediate",
        "rating": 1413,
        "fen": "1r3k2/5PbQ/p2p4/1q1Pp1P1/8/3R4/2P1K3/8 w - - 1 33",
        "turn": "w",
        "solution": [
          "Qg8+",
          "Ke7",
          "Qxg7"
        ],
        "description": "Look for hidden batteries and overloaded defenders in this tactical position.",
        "title": "#13 • Deflection"
      },
      {
        "id": "lichess-0068B",
        "source": "curated",
        "boxId": "box-discovered",
        "theme": "Deflection",
        "difficulty": "Intermediate",
        "rating": 1430,
        "fen": "r1q3k1/3nbppp/pp2p3/4B3/8/2N2Q2/PPPR1PPP/6K1 w - - 1 19",
        "turn": "w",
        "solution": [
          "Rxd7",
          "Qxd7",
          "Qxa8+"
        ],
        "description": "Notice which of your long-range pieces are blocked by your own piece—moving that blocker with tempo can be lethal.",
        "title": "#14 • Deflection"
      },
      {
        "id": "lichess-009zS",
        "source": "curated",
        "boxId": "box-discovered",
        "theme": "Discovered Attack",
        "difficulty": "Intermediate",
        "rating": 1457,
        "fen": "r3r1k1/1p3p1p/p1p3p1/8/6bP/Q3b1P1/PP2B3/R3K2R b KQ - 0 20",
        "turn": "b",
        "solution": [
          "Bxe2",
          "Kxe2",
          "Bc5+",
          "Kf3",
          "Bxa3"
        ],
        "description": "Look for hidden batteries and overloaded defenders in this tactical position.",
        "title": "#15 • Discovered Attack"
      },
      {
        "id": "lichess-00DkJ",
        "source": "curated",
        "boxId": "box-discovered",
        "theme": "Deflection",
        "difficulty": "Intermediate",
        "rating": 1480,
        "fen": "3r1bnr/2p2ppp/2bk4/R7/5P2/2N5/4N1PP/1R4K1 w - - 4 22",
        "turn": "w",
        "solution": [
          "Rd1+",
          "Ke7",
          "Re5+",
          "Kf6",
          "Rxd8"
        ],
        "description": "Look for hidden batteries and overloaded defenders in this tactical position.",
        "title": "#16 • Deflection"
      },
      {
        "id": "lichess-00Dke",
        "source": "curated",
        "boxId": "box-discovered",
        "theme": "Discovered Attack",
        "difficulty": "Intermediate",
        "rating": 1498,
        "fen": "5bk1/2Q2p1p/5qp1/p7/P1Bp4/1P5P/2r2PP1/3R2K1 w - - 6 28",
        "turn": "w",
        "solution": [
          "Bxf7+",
          "Kg7",
          "Qxc2"
        ],
        "description": "Notice which of your long-range pieces are blocked by your own piece—moving that blocker with tempo can be lethal.",
        "title": "#17 • Discovered Attack"
      },
      {
        "id": "lichess-006E1",
        "source": "curated",
        "boxId": "box-discovered",
        "theme": "Deflection",
        "difficulty": "Intermediate",
        "rating": 1509,
        "fen": "5rk1/R4pp1/1p5p/3Q4/1PPp2q1/3P2P1/5P2/4K3 b - - 0 34",
        "turn": "b",
        "solution": [
          "Re8+",
          "Kf1",
          "Qh3+",
          "Qg2",
          "Re1+",
          "Kxe1",
          "Qxg2"
        ],
        "description": "Identify which enemy defender is doing too many jobs at once, and look for a way to pull it away.",
        "title": "#18 • Deflection"
      },
      {
        "id": "lichess-00AFG",
        "source": "curated",
        "boxId": "box-discovered",
        "theme": "Discovered Attack",
        "difficulty": "Intermediate",
        "rating": 1560,
        "fen": "r4rk1/5ppp/p3bp2/2q2N1Q/Ppp5/8/1PP2PPP/R2R2K1 w - - 0 22",
        "turn": "w",
        "solution": [
          "Nh6+",
          "gxh6",
          "Qxc5"
        ],
        "description": "Notice which of your long-range pieces are blocked by your own piece—moving that blocker with tempo can be lethal.",
        "title": "#19 • Discovered Attack"
      },
      {
        "id": "lichess-002KJ",
        "source": "curated",
        "boxId": "box-discovered",
        "theme": "Discovered Attack",
        "difficulty": "Intermediate",
        "rating": 1575,
        "fen": "r3k2r/ppq1bppp/4pn2/2Ppn3/1P4bP/2P2N2/P3BPP1/RNBQ1RK1 w kq - 3 11",
        "turn": "w",
        "solution": [
          "Nxe5",
          "Qxe5",
          "Bxg4"
        ],
        "description": "Identify which enemy defender is doing too many jobs at once, and look for a way to pull it away.",
        "title": "#20 • Discovered Attack"
      },
      {
        "id": "lichess-001h8",
        "source": "curated",
        "boxId": "box-discovered",
        "theme": "Deflection",
        "difficulty": "Advanced",
        "rating": 1683,
        "fen": "2r3k1/2r4p/4p1p1/1p1q1pP1/p2P1P1Q/P6R/4bB2/2R3K1 w - - 6 35",
        "turn": "w",
        "solution": [
          "Qxh7+",
          "Rxh7",
          "Rxc8+",
          "Kg7",
          "Rc7+"
        ],
        "description": "Notice which of your long-range pieces are blocked by your own piece—moving that blocker with tempo can be lethal.",
        "title": "#21 • Deflection"
      },
      {
        "id": "lichess-001XA",
        "source": "curated",
        "boxId": "box-discovered",
        "theme": "Discovered Attack",
        "difficulty": "Advanced",
        "rating": 1774,
        "fen": "2r2rk1/pbq1bppp/8/8/2p1N3/P1Bn2P1/2Q2PBP/1R3RK1 w - - 4 24",
        "turn": "w",
        "solution": [
          "Rxb7",
          "Qxb7",
          "Nf6+",
          "Bxf6",
          "Bxb7"
        ],
        "description": "Look for hidden batteries and overloaded defenders in this tactical position.",
        "title": "#22 • Discovered Attack"
      },
      {
        "id": "lichess-00GiQ",
        "source": "curated",
        "boxId": "box-discovered",
        "theme": "Decoy",
        "difficulty": "Advanced",
        "rating": 1818,
        "fen": "5r2/5p1k/6pp/ppqp1P2/7Q/5N2/6PP/5N1K w - - 0 32",
        "turn": "w",
        "solution": [
          "Ng5+",
          "Kg7",
          "f6+",
          "Kxf6",
          "Ne4+"
        ],
        "description": "Identify which enemy defender is doing too many jobs at once, and look for a way to pull it away.",
        "title": "#23 • Decoy"
      },
      {
        "id": "lichess-006fF",
        "source": "curated",
        "boxId": "box-discovered",
        "theme": "Discovered Attack",
        "difficulty": "Advanced",
        "rating": 1819,
        "fen": "r1b4r/pp1k2p1/2nb2qp/1B1p2B1/3p3Q/8/PPP2PPP/3RR1K1 w - - 0 18",
        "turn": "w",
        "solution": [
          "Qg4+",
          "Kc7",
          "Bd8+",
          "Rxd8",
          "Qxg6"
        ],
        "description": "Identify which enemy defender is doing too many jobs at once, and look for a way to pull it away.",
        "title": "#24 • Discovered Attack"
      },
      {
        "id": "lichess-00IYg",
        "source": "curated",
        "boxId": "box-discovered",
        "theme": "Discovered Attack",
        "difficulty": "Advanced",
        "rating": 1880,
        "fen": "r1b2r2/pp2n1p1/1qn1ppk1/3pP1N1/3P3P/P7/1P1Q1PP1/RN2K2R w KQ - 0 14",
        "turn": "w",
        "solution": [
          "h5+",
          "Kh6",
          "Nxe6+",
          "Kh7",
          "Nxf8+"
        ],
        "description": "Identify which enemy defender is doing too many jobs at once, and look for a way to pull it away.",
        "title": "#25 • Discovered Attack"
      },
      {
        "id": "lichess-00JqT",
        "source": "curated",
        "boxId": "box-discovered",
        "theme": "Deflection",
        "difficulty": "Advanced",
        "rating": 1887,
        "fen": "2r2rk1/pp2R3/5p2/3p1q2/3P2P1/4QP1p/PP3R1P/6K1 b - - 0 30",
        "turn": "b",
        "solution": [
          "Qb1+",
          "Rf1",
          "Qxb2",
          "Qe6+",
          "Kh8"
        ],
        "description": "Look for hidden batteries and overloaded defenders in this tactical position.",
        "title": "#26 • Deflection"
      },
      {
        "id": "lichess-00798",
        "source": "curated",
        "boxId": "box-discovered",
        "theme": "Discovered Attack",
        "difficulty": "Advanced",
        "rating": 1902,
        "fen": "8/4k1K1/4P3/6pp/6rP/4R1P1/8/8 b - - 1 60",
        "turn": "b",
        "solution": [
          "gxh4+",
          "Kh6",
          "hxg3"
        ],
        "description": "Look for hidden batteries and overloaded defenders in this tactical position.",
        "title": "#27 • Discovered Attack"
      },
      {
        "id": "lichess-00H87",
        "source": "curated",
        "boxId": "box-discovered",
        "theme": "Decoy",
        "difficulty": "Advanced",
        "rating": 1902,
        "fen": "6k1/4pp2/p5pB/2p4n/3pP1Q1/P2P2qP/1r4P1/5RK1 w - - 2 31",
        "turn": "w",
        "solution": [
          "Qc8+",
          "Kh7",
          "Rxf7+",
          "Ng7",
          "Rxg7+",
          "Kxh6",
          "Qh8+",
          "Kg5",
          "Rxg6+",
          "Kxg6",
          "Qg8+",
          "Kf6",
          "Qxg3"
        ],
        "description": "Look for hidden batteries and overloaded defenders in this tactical position.",
        "title": "#28 • Decoy"
      },
      {
        "id": "lichess-00IFk",
        "source": "curated",
        "boxId": "box-discovered",
        "theme": "Decoy",
        "difficulty": "Master",
        "rating": 2150,
        "fen": "r1b4r/ppk2ppp/2p5/6B1/2P5/2n3P1/P1P1B2P/2KR3R w - - 1 17",
        "turn": "w",
        "solution": [
          "Bf4+",
          "Kb6",
          "c5+",
          "Kxc5",
          "Be3+"
        ],
        "description": "Notice which of your long-range pieces are blocked by your own piece—moving that blocker with tempo can be lethal.",
        "title": "#29 • Decoy"
      },
      {
        "id": "lichess-00DZe",
        "source": "curated",
        "boxId": "box-discovered",
        "theme": "Deflection",
        "difficulty": "Master",
        "rating": 2378,
        "fen": "8/5k2/7p/p1P1bPpP/Pp2P3/1P1p1K2/5B2/8 b - - 2 47",
        "turn": "b",
        "solution": [
          "g4+",
          "Ke3",
          "Bd4+",
          "Kxd3",
          "Bxf2"
        ],
        "description": "Notice which of your long-range pieces are blocked by your own piece—moving that blocker with tempo can be lethal.",
        "title": "#30 • Deflection"
      }
    ]
  }
];

export const CURATED_PUZZLES = PUZZLE_BOXES.flatMap((b) => b.puzzles);
