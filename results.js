export const sportsData = [
  {
    id: "cricket",
    name: "Cricket",
    standings: [
      { team: "CS Lions", p: 5, w: 4, l: 1, pts: 8 },
      { team: "IT Falcons", p: 5, w: 3, l: 2, pts: 6 },
    ],
    matches: [
      { teams: "CS Lions vs IT Falcons", score: "142/3 - 138/9", result: "Lions won by 4 runs" },
    ],
    performances: [
      { category: "Top 5 Batsmen (Runs)", players: [{name: "Ali Khan", value: "245"}, {name: "Saad Ali", value: "190"}, {name: "Omer", value: "150"}, {name: "Zain", value: "145"}, {name: "Asad", value: "130"}]},
      { category: "Top 5 Bowlers (Wickets)", players: [{name: "Bilal", value: "12"}, {name: "Hamza", value: "10"}, {name: "Usman", value: "8"}, {name: "Fahad", value: "7"}, {name: "Qasim", value: "5"}]}
    ]
  },
  {
    id: "football",
    name: "Football",
    standings: [{ team: "BBA Tigers", p: 3, w: 3, l: 0, pts: 9 }],
    matches: [{ teams: "BBA vs EE", score: "3 - 1", result: "BBA won" }],
    performances: [
      { category: "Top 5 Goal Scorers", players: [{name: "Hamza", value: "8"}, {name: "Irfan", value: "6"}, {name: "Zeeshan", value: "5"}, {name: "Haris", value: "4"}, {name: "Dani", value: "3"}]},
      { category: "Top 5 Assists", players: [{name: "Bilal", value: "5"}, {name: "Saad", value: "4"}, {name: "Omer", value: "3"}, {name: "Ali", value: "3"}, {name: "Zain", value: "2"}]}
    ]
  },
  {
    id: "badminton",
    name: "Badminton",
    standings: [{ team: "Civil Eng", p: 4, w: 4, pts: 8 }],
    matches: [{ teams: "Arslan vs Junaid", score: "21-18, 21-15", result: "Arslan won" }],
    performances: [
      { category: "Top 5 Rankings", players: [{name: "Arslan", value: "Gold"}, {name: "Junaid", value: "Silver"}, {name: "Esha", value: "Bronze"}, {name: "Sana", value: "Rank 4"}, {name: "Tayyaba", value: "Rank 5"}]}
    ]
  },
  {
    id: "tug-of-war",
    name: "Tug of War",
    standings: [{ team: "Mechanical", p: 2, w: 2, pts: 4 }],
    matches: [{ teams: "Mech vs Civil", score: "2 - 0", result: "Mech won" }],
    performances: [
      { category: "Top 5 Power Teams", players: [{name: "Mech Titans", value: "1st"}, {name: "Civil Giants", value: "2nd"}, {name: "IT Strong", value: "3rd"}, {name: "BBA Pullers", value: "4th"}, {name: "Arts XI", value: "5th"}]}
    ]
  },
  {
    id: "chess",
    name: "Chess",
    standings: [{ team: "Software", p: 6, w: 5, pts: 10 }],
    matches: [{ teams: "Ahmad vs Salman", score: "1 - 0", result: "Ahmad won" }],
    performances: [
      { category: "Top 5 Elo Rating", players: [{name: "Ahmad", value: "1450"}, {name: "Salman", value: "1320"}, {name: "Raza", value: "1280"}, {name: "Umair", value: "1150"}, {name: "Kashif", value: "1100"}]}
    ]
  },
  {
    id: "volleyball",
    name: "Volley Ball",
    standings: [{ team: "English Dept", p: 3, w: 2, pts: 4 }],
    matches: [{ teams: "Eng vs Urdu", score: "2-0 Sets", result: "Eng won" }],
    performances: [
      { category: "Top 5 Spikers", players: [{name: "Saif", value: "45 Pts"}, {name: "Noman", value: "38 Pts"}, {name: "Adnan", value: "30 Pts"}, {name: "Farhan", value: "28 Pts"}, {name: "Hassan", value: "20 Pts"}]}
    ]
  }
];