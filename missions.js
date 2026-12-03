"use strict";

const chapters = [
  { name: "Challenge", start: 0, length: 7 },
  { name: "Advanced", start: 7, length: 8 },
  { name: "Graph Mission (Extra Questions)", start: 15, length: graphMissions.length }
];

const missionBank = [
  {
    id: "seed-envelope", title: "The missing seed bag", skill: "Mean backwards",
    story: "<mark>Five garden teams</mark> brought bags of seeds. The <mark>mean is 10 seeds per bag</mark>, but one label fell off. The other four counts are still in the notebook.",
    question: "<strong>How many seeds</strong> are in the <strong>bag with no label</strong>?",
    visual: {type:"chips", label:"Seeds per bag", values:[7,9,12,"?",10]},
    fields:["Seeds in the missing bag"], key:[12],
    hints:["What does a mean of 10 tell you about the total if all five bags had the same number of seeds?", "Work out the total the five bags must contain. Compare it with the sum of the four known counts."],
    solution:["The total is 5 × 10 = 50 seeds.", "The four known bags hold 7 + 9 + 12 + 10 = 38 seeds.", "The missing bag holds 50 − 38 = 12 seeds."]
  },
  {
    id: "trail-times", title: "Times on the garden trail", skill: "Median and range",
    story: "<mark>Six groups</mark> timed their walks around the garden. Their teacher wants to describe the middle time and the spread.",
    question: "Find the <strong>median time</strong> and the <strong>range</strong>, both in minutes.",
    visual: {type:"chips", label:"Walking times (minutes)", values:[18,12,21,11,14,16], sortable:true},
    fields:["Median (minutes)","Range (minutes)"], key:[15,10],
    hints:["Put the times in order. Which positions matter for finding the middle of six values?", "Use the two middle values for the median. For range, look at a different pair of values at the ends."],
    solution:["Order the times: 11, 12, 14, 16, 18, 21.", "The median is (14 + 16) ÷ 2 = 15 minutes.", "The range is 21 − 11 = 10 minutes."]
  },
  {
    id: "last-vote", title: "One last badge vote", skill: "Mode and ties",
    story: "At the badge booth, each pupil votes for one numbered design. <mark>One vote is still to come</mark>. Mira wants the final data to have <mark>exactly two modes</mark>.",
    question: "<strong>Which design</strong> must the last pupil vote for?",
    visual: {type:"chips", label:"Votes already recorded", values:[2,4,2,7,5,2,5], sortable:true},
    fields:["Design number"], key:[5],
    hints:["Count the votes for each design. Which design is in first place, and which is closest to it?", "A single vote changes only one frequency. Think about which design could reach the current highest frequency."],
    solution:["Design 2 has 3 votes, design 5 has 2, and designs 4 and 7 have 1 each.", "One more vote for design 5 brings its frequency to 3, tying design 2.", "The last pupil must vote for design 5."]
  },
  {
    id: "pots", title: "Do we have enough pots?", skill: "Read a pictogram key",
    story: "Willow and Fern are bringing spare pots to the planting station. There are <mark>28 seedlings</mark> to plant, with <mark>one pot</mark> needed for each seedling.",
    question: "<strong>How many more pots</strong> must <strong>Willow and Fern</strong> bring altogether?",
    visual: {type:"picture", label:"Pots already available", unit:"pots", scale:4, rows:[["Willow",10],["Fern",14],["Moss",8],["Ivy",6]]},
    fields:["Extra pots needed"], key:[4],
    hints:["Which two rows belong to the teams in the question? Mark them before counting.", "Use the key for both full and half symbols. Add only the two teams’ pots, then compare with what is needed."],
    solution:["Willow has 2 full symbols and a half, which is 10 pots. Fern has 3 full symbols and a half, which is 14.", "Together they have 24 pots. They need 28 − 24 = 4 more."]
  },
  {
    id: "garden-games", title: "Same average, different spread", skill: "Compare two groups",
    story: "Two groups played a garden game over four rounds. The organiser wants to compare the groups’ <mark>mean scores and ranges</mark>.",
    question: "Which report is <strong>supported by the scores</strong>?",
    visual: {type:"groups", label:"Points per round", rows:[["Oak",[6,9,12,13]],["Maple",[8,9,11,12]]]},
    type:"single", options:["Both means are 10. Oak has the smaller range.","Both means are 10. Maple has the smaller range.","Maple has the higher mean and the smaller range.","The two groups have the same mean and range."], key:[1],
    hints:["Compare the totals first. Since both groups played four rounds, what would equal totals tell you?", "Work out each range using its own highest and lowest score. Compare the differences."],
    solution:["Oak and Maple both total 40 points, so both have a mean of 10.", "Oak’s range is 13 − 6 = 7. Maple’s is 12 − 8 = 4.", "Maple has the smaller range."]
  },
  {
    id: "reading-teams", title: "Two reading teams join up", skill: "Combine unequal groups",
    story: "<mark>Six pupils</mark> in the Willow group read a mean of <mark>8 pages</mark>. <mark>Four pupils</mark> in the Fern group read a mean of <mark>13 pages</mark>. Their teacher makes one record for all ten pupils.",
    question: "What is the <strong>combined mean</strong> number of pages <strong>per pupil</strong>?",
    visual: {type:"table", label:"Reading circle notes", columns:["Group","Pupils","Mean pages"], rows:[["Willow",6,8],["Fern",4,13]]},
    fields:["Mean pages"], key:[10],
    hints:["The groups have different numbers of pupils. How could you turn each group’s mean back into a total?", "Add the groups’ page totals before dividing. Use the total number of pupils as your divisor."],
    solution:["Willow read 6 × 8 = 48 pages. Fern read 4 × 13 = 52 pages.", "Together, 10 pupils read 100 pages.", "The combined mean is 100 ÷ 10 = 10 pages."]
  },
  {
    id: "rain-gauge", title: "Fix the rain-gauge record", skill: "Correct a value from a new mean",
    story: "One rain reading was typed as <mark>4 mm</mark>. After it is corrected, the <mark>mean of the six readings is 10 mm</mark>. All other readings stay the same.",
    question: "Find the <strong>corrected reading</strong> and the <strong>new range</strong>, both in millimetres.",
    visual: {type:"chips", label:"Readings before the correction (mm)", values:[4,6,8,10,12,14], sortable:true},
    fields:["Corrected reading (mm)","New range (mm)"], key:[10,8],
    hints:["Use the new mean to work out what the total should be. The five readings other than the mistaken one are still valid.", "Once you replace the mistaken number, check both ends again. The smallest reading might have changed."],
    solution:["The corrected total is 6 × 10 = 60 mm. The other five entries sum to 50 mm.", "The corrected reading is 60 − 50 = 10 mm.", "The new lowest reading is 6 mm and the highest is 14 mm. The range is 8 mm."]
  },
  {
    id: "library-tally", title: "Ten pupils, four rows", skill: "Read a frequency table",
    story: "The reading club records how many books <mark>ten pupils</mark> read. The librarian groups <mark>equal counts</mark> into rows to save space.",
    question: "Find both the <strong>median</strong> and the <strong>mean number of books</strong> read.",
    visual: {type:"frequency", label:"Reading club tally", columns:["Books read","Number of pupils"], rows:[[1,2],[2,3],[3,4],[4,1]], expand:true},
    fields:["Median books","Mean books"], key:[2.5,2.4],
    hints:["Each frequency tells you how many pupils share that book count. How can you find the middle two pupils in the full ordered list?", "For the mean, multiply each book count by the number of pupils in that row. Divide the combined book total by the number of pupils."],
    solution:["The 5th pupil in order read 2 books, and the 6th read 3. The median is (2 + 3) ÷ 2 = 2.5.", "The total is 1 × 2 + 2 × 3 + 3 × 4 + 4 × 1 = 24 books.", "The mean is 24 ÷ 10 = 2.4 books."]
  },
  {
    id: "smudged-card", title: "The smudged score card", skill: "Use one summary to find another",
    story: "Six scores are written in <mark>increasing order</mark>. One score was smudged. The note says the <mark>median is 10 points</mark>.",
    question: "What is the <strong>missing score</strong>, and what is the <strong>mean of the six scores</strong>?",
    visual: {type:"chips", label:"Scores in increasing order", values:[3,6,"?",12,13,18]},
    fields:["Missing score","Mean score"], key:[8,10],
    hints:["With six scores, the median is halfway between two neighbouring positions. Locate the pair that contains the blank.", "Twice the median gives the sum of the two middle scores. Use the missing score to complete the list before calculating the mean."],
    solution:["The middle scores must add to 20. Since one is 12, the missing score is 20 − 12 = 8.", "All six scores add to 3 + 6 + 8 + 12 + 13 + 18 = 60.", "The mean is 60 ÷ 6 = 10 points."]
  },
  {
    id: "juice-queue", title: "Choose a stall for the class", skill: "Make a decision with data",
    story: "Two stalls each timed five customers. The teacher rules out a stall if <mark>any wait was over 15 minutes</mark>. If both stalls qualify, she will choose the one with the <mark>smaller median wait</mark>.",
    question: "Which decision follows <strong>both rules</strong>?",
    visual: {type:"groups", label:"Recorded waits (minutes)", rows:[["Stall A",[4,5,6,7,28]],["Stall B",[6,7,7,8,9]]]},
    type:"single", options:["Choose A because its median is 6 minutes.","Choose B because it stays under the limit and A does not.","Choose A because four of its waits are shorter than 15 minutes.","Neither stall qualifies because the medians are different."], key:[1],
    hints:["Turn the teacher’s sentence into two checks. Which one can make a stall ineligible before you compare medians?", "Compare the longest wait at each stall with the limit. Then use the median rule among the stalls that qualify."],
    solution:["A has a median of 6 minutes, but its longest wait is 28 minutes, so it is ineligible.", "B’s longest wait is 9 minutes and its median is 7 minutes.", "B is the only stall that meets the wait limit, so choose B."]
  },
  {
    id: "book-drive", lang: "id", title: "Target donasi buku", skill: "PG · Diagram batang",
    story: "Dua kelas mengumpulkan buku untuk bazar. Panitia hanya menghitung buku yang terkumpul pada <mark>Selasa dan Rabu</mark> untuk target <mark>72 buku</mark>.",
    question: "<strong>Berapa buku lagi</strong> yang diperlukan untuk mencapai target?",
    visual: {type:"bars", label:"Jumlah buku yang dikumpulkan", unit:"buku", labels:["Senin","Selasa","Rabu"], rows:[["Kelas A",[12,21,15]],["Kelas B",[18,15,15]]], max:24, step:3},
    type:"single", options:["3 buku","6 buku","9 buku","12 buku"], key:[1],
    hints:["Tandai dua hari yang diminta. Untuk setiap hari itu, kamu perlu membaca batang dari kedua kelas.", "Jumlahkan buku pada dua hari yang diminta, lalu cari selisihnya dari target."],
    solution:["Selasa: 21 + 15 = 36 buku. Rabu: 15 + 15 = 30 buku.", "Total dua hari adalah 66 buku. Panitia masih memerlukan 72 − 66 = 6 buku."]
  },
  {
    id: "ring-toss", lang: "id", title: "Catatan lempar gelang", skill: "PGK · Tabel frekuensi",
    story: "Lima belas anak bermain lempar gelang. Tabel menunjukkan <mark>banyak gelang yang masuk</mark> dan <mark>banyak anak</mark> yang mendapat hasil tersebut.",
    question: "Pilih <strong>semua pernyataan</strong> yang sesuai dengan data.",
    visual: {type:"frequency", label:"Hasil lempar gelang", columns:["Gelang yang masuk","Banyak anak"], rows:[[0,2],[1,5],[2,4],[3,3],[4,1]]},
    type:"multi", options:["Tujuh anak memasukkan paling banyak satu gelang.","Empat anak memasukkan setidaknya tiga gelang.","Dua puluh enam anak ikut bermain.","Jumlah seluruh gelang yang masuk adalah 26."], key:[0,1,3],
    hints:["Baca setiap pernyataan sendiri. Apa bedanya banyak anak dan banyak gelang yang masuk?", "Untuk menghitung anak, jumlahkan frekuensi pada baris yang sesuai. Untuk menghitung gelang, hitung sumbangan gelang dari setiap baris."],
    solution:["Paling banyak satu gelang berarti 0 atau 1, sehingga ada 2 + 5 = 7 anak.", "Setidaknya tiga gelang berarti 3 atau 4, sehingga ada 3 + 1 = 4 anak.", "Pesertanya 2 + 5 + 4 + 3 + 1 = 15 anak. Jumlah gelang yang masuk adalah 0 × 2 + 1 × 5 + 2 × 4 + 3 × 3 + 4 × 1 = 26."]
  },
  {
    id: "plant-sale", lang: "id", title: "Laporan penjualan bibit", skill: "PGK · Piktogram",
    story: "<mark>Empat stan</mark> menjual bibit di bazar sekolah. Panitia akan mengecek <mark>tiga kalimat</mark> untuk laporan mereka.",
    question: "Tentukan <strong>Benar atau Salah</strong> untuk <strong>setiap pernyataan</strong>.",
    visual: {type:"picture", label:"Bibit yang terjual di setiap stan", unit:"bibit", scale:4, rows:[["Mawar",14],["Melati",10],["Kenanga",18],["Kamboja",6]]},
    type:"judge", options:["Keempat stan menjual total 48 bibit.","Kamboja menjual separuh dari jumlah bibit yang dijual Kenanga.","Selisih penjualan Mawar dan Melati adalah 4 bibit."], key:["Benar","Salah","Benar"],
    hints:["Perhatikan nilai satu simbol penuh dan setengah simbol. Catat jumlah bibit di setiap stan.", "Uji tiap klaim dengan operasi yang berbeda. Kata total, separuh, dan selisih memberi petunjuk operasi."],
    solution:["Mawar, Melati, Kenanga, dan Kamboja masing-masing menjual 14, 10, 18, dan 6 bibit. Totalnya 48, jadi pernyataan pertama benar.", "Separuh dari 18 adalah 9, sedangkan Kamboja menjual 6. Pernyataan kedua salah.", "14 − 10 = 4, jadi pernyataan ketiga benar."]
  },
  {
    id: "recycling", lang: "id", title: "Paket untuk bank sampah", skill: "PG · Tabel dan sisa pembagian",
    story: "Tiga kelas membawa botol plastik dan lembar kertas. Satu paket plastik harus berisi <mark>5 botol</mark>, dan satu paket kertas harus berisi <mark>6 lembar</mark>. Panitia menggabungkan <mark>barang sejenis</mark> dari semua kelas.",
    question: "Berapa <strong>paket penuh</strong> yang bisa dibuat seluruhnya, dan berapa <strong>barang yang tersisa</strong>?",
    visual: {type:"table", label:"Barang yang dibawa ke bank sampah", columns:["Kelas","Botol plastik","Lembar kertas"], rows:[["A",12,9],["B",8,15],["C",16,6]]},
    type:"single", options:["11 paket penuh dan 1 barang tersisa","12 paket penuh dan 1 barang tersisa","12 paket penuh dan 6 barang tersisa","13 paket penuh dan 1 barang tersisa"], key:[1],
    hints:["Pisahkan botol dan kertas. Kolom mana yang harus kamu jumlahkan untuk tiap jenis paket?", "Bagi tiap jumlah dengan isi paket yang sesuai. Catat paket penuh dan sisanya untuk setiap bahan sebelum menggabungkan hasil."],
    solution:["Ada 36 botol, jadi panitia bisa membuat 7 paket plastik dengan 1 botol tersisa.", "Ada 30 lembar kertas, jadi panitia bisa membuat 5 paket kertas tanpa sisa.", "Jumlahnya 12 paket penuh dan 1 barang tersisa."]
  },
  {
    id: "ticket-ledger", lang: "id", title: "Tiket yang belum tercatat", skill: "PGK · Data hilang dan kesimpulan",
    story: "Selama empat hari, klub menjual <mark>total 72 tiket</mark>. Angka penjualan <mark>Rabu belum ditulis</mark> di tabel. Panitia ingin memeriksa kesimpulan sebelum melapor.",
    question: "Tentukan <strong>Benar atau Salah</strong> untuk <strong>setiap pernyataan</strong>.",
    visual: {type:"table", label:"Penjualan tiket per hari", columns:["Hari","Tiket"], rows:[["Senin",14],["Selasa",18],["Rabu","?"],["Kamis",16]]},
    type:"judge", options:["Rabu adalah hari dengan penjualan terbanyak.","Kamis menjual 4 tiket lebih banyak daripada Senin.","Penjualan Rabu dan Kamis jika digabung melebihi setengah dari total empat hari."], key:["Benar","Salah","Benar"],
    hints:["Jumlah empat hari sudah diketahui. Bagaimana kamu bisa menggunakannya untuk melengkapi angka Rabu?", "Bandingkan angka Rabu dengan setiap hari lain. Untuk klaim terakhir, bandingkan jumlah dua hari itu dengan setengah dari total empat hari."],
    solution:["Rabu terjual 72 − (14 + 18 + 16) = 24 tiket. Itu jumlah terbesar, jadi pernyataan pertama benar.", "Selisih Kamis dan Senin adalah 16 − 14 = 2 tiket. Pernyataan kedua salah.", "Rabu dan Kamis berjumlah 40 tiket. Setengah dari 72 adalah 36, jadi pernyataan terakhir benar."]
  }
];

const missionOrder = [
  "seed-envelope", "last-vote", "trail-times", "pots", "book-drive", "garden-games", "ring-toss",
  "reading-teams", "rain-gauge", "plant-sale", "library-tally", "smudged-card", "recycling", "juice-queue", "ticket-ledger"
];
const missions = [...missionOrder.map(id => missionBank.find(mission => mission.id === id)), ...graphMissions];
