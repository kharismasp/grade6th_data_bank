"use strict";

const graphMissions = [
  {
    id:"garden-vote-bars", title:"The garden vote", skill:"Bar chart · From percent to votes", scene:"garden-vote-bars",
    story:"A school asked <mark>240 pupils</mark> to vote for one new garden feature. The bars show the percentage of votes for each choice.",
    question:"How many pupils voted for the <strong>flower beds</strong>?",
    visual:{type:"bars", label:"Votes for each garden feature (%)", unit:"%", scaleUnit:"%", labels:["Pond","Flower beds","Trees","Benches"], rows:[["Votes",[25,35,20,20]]], max:40, step:5},
    fields:["Pupils who chose flower beds"], key:[84],
    hints:["Read the flower beds bar using the percentage scale.", "Apply that percentage to all 240 pupils. Try breaking it into 10% and 5% parts."],
    solution:["The flower beds bar reaches 35%.", "10% of 240 is 24 pupils and 5% is 12 pupils. So 35% is 3 × 24 + 12 = 84 pupils."]
  },
  {
    id:"donation-bars", title:"Laporan donasi dua tim", lang:"id", skill:"TKA · Diagram batang ganda", scene:"donation-bars",
    story:"Tim Biru dan Tim Ungu mengumpulkan buku selama <mark>tiga hari</mark>. Setiap warna batang menunjukkan satu tim.",
    question:"Pilih <strong>Benar atau Salah</strong> untuk setiap pernyataan.",
    visual:{type:"bars", label:"Buku yang dikumpulkan", unit:"buku", labels:["Senin","Selasa","Rabu"], rows:[["Tim Biru",[18,24,30]],["Tim Ungu",[12,18,24]]], max:36, step:6},
    type:"judge", options:["Total buku pada Selasa 12 buku lebih sedikit daripada Rabu.","Tim Biru mengumpulkan 50% lebih banyak buku pada Rabu dibandingkan Selasa.","Kedua tim mengumpulkan 54 buku pada Rabu."], key:["Benar","Salah","Benar"],
    hints:["Baca batang yang sesuai dengan tim dan hari pada tiap pernyataan.", "Untuk membandingkan kenaikan dalam persen, bagi selisihnya dengan nilai awal."],
    solution:["Gabungan Selasa: 24 + 18 = 42 buku. Gabungan Rabu: 30 + 24 = 54 buku. Selisihnya 12 buku, jadi pernyataan pertama benar.", "Tim Biru naik dari 24 ke 30, yaitu 6 ÷ 24 × 100% = 25%, jadi pernyataan kedua salah.", "Total Rabu 54 buku, jadi pernyataan ketiga benar."]
  },
  {
    id:"mosaic-pie", title:"The mosaic box", skill:"Pie chart · Compare two slices", scene:"mosaic-pie",
    story:"A box holds <mark>160 tiles</mark>. Each slice shows one colour’s share of all the tiles.",
    question:"How many <strong>more blue tiles than gold tiles</strong> are in the box?",
    visual:{type:"pie", label:"Share of the mosaic tiles", rows:[["Blue",40,"#4a7cac"],["Purple",25,"#9465a5"],["Green",20,"#568161"],["Gold",15,"#bf8a46"]]},
    fields:["Difference (tiles)"], key:[40],
    hints:["Read the blue and gold shares. The question asks for a difference in tiles.", "You can find both tile counts and subtract, or multiply the difference between their shares by 160."],
    solution:["The difference between blue and gold is 40% − 15% = 25 percentage points.", "25% of the whole box is one quarter of 160, which is 40 tiles."]
  },
  {
    id:"book-genres-pie", title:"Irisan komik yang belum diberi angka", lang:"id", skill:"TKA · Persentase yang hilang", scene:"book-genres-pie",
    story:"Diagram menunjukkan pembagian <mark>180 buku</mark> menurut jenisnya. Jumlah semua irisan adalah 100%.",
    question:"Isi dua jawaban. Berapa <strong>persen</strong> yang termasuk komik, dan berapa <strong>buku komik</strong>?",
    visual:{type:"pie", label:"Jenis buku di pojok baca", rows:[["Cerita",45,"#4a7cac"],["Sains",25,"#568161"],["Biografi",20,"#9465a5"],["Komik",10,"#bf8a46",true]]},
    fields:["Persentase komik (%)","Jumlah buku komik"], percentFields:[0], key:[10,18],
    hints:["Jumlahkan persentase tiga irisan yang diketahui.", "Cari sisa dari 100%. Gunakan persentase itu untuk mencari bagian dari 180 buku."],
    solution:["Komik mengisi 100% − (45% + 25% + 20%) = 10%.", "10% dari 180 buku adalah 18 buku."]
  },
  {
    id:"trail-dot", title:"How many loops did they finish?", skill:"Dot plot · Count and convert", scene:"trail-dot",
    story:"Each dot stands for <mark>one pupil</mark>. Its place on the number line shows how many loops that pupil finished.",
    question:"What <strong>percentage of pupils</strong> finished <strong>at least 4 loops</strong>?",
    visual:{type:"dots", label:"Loops finished per pupil", dotUnit:"pupil", rows:[[0,1],[1,3],[2,4],[3,5],[4,3],[5,4]]},
    fields:["Pupils who finished at least 4 loops (%)"], percentFields:[0], key:[35],
    hints:["At least 4 includes 4. Mark the stacks that count.", "Count the pupils in those stacks. Divide by the total number of pupils and convert to a percentage."],
    solution:["3 + 4 = 7 pupils finished 4 or 5 loops.", "The plot has 20 dots in all. 7 ÷ 20 × 100% = 35%."]
  },
  {
    id:"ring-score-dots", title:"Baca diagram titik lempar gelang", lang:"id", skill:"TKA · Median dan batas skor", scene:"ring-score-dots",
    story:"Setiap titik mewakili <mark>satu percobaan</mark>. Angka di bawah tumpukan titik adalah skor percobaan.",
    question:"Pilih <strong>Benar atau Salah</strong> untuk setiap pernyataan tentang 10 percobaan.",
    visual:{type:"dots", label:"Skor setiap percobaan", dotUnit:"percobaan", rows:[[0,1],[1,2],[2,4],[3,1],[4,2]]},
    type:"judge", options:["Median skornya adalah 2.","Sebanyak 40% percobaan mendapat skor lebih dari 2.","Ada dua percobaan yang mendapat skor tertinggi."], key:["Benar","Salah","Benar"],
    hints:["Untuk median, bayangkan semua titik dibaca dari skor terendah ke tertinggi.", "“Lebih dari 2” hanya mencakup skor di atas 2. Bandingkan banyak titiknya dengan semua titik."],
    solution:["Skor ke-5 dan ke-6 sama-sama 2, jadi mediannya 2.", "Skor lebih dari 2 muncul 1 + 2 = 3 kali. Persentasenya 3 ÷ 10 × 100% = 30%, jadi klaim 40% salah.", "Skor tertinggi adalah 4, dan ada dua titik di atas 4."]
  },
  {
    id:"plant-growth-line", title:"The seedling’s growth spurt", skill:"Line graph · Percentage increase", scene:"plant-growth-line",
    story:"The club measured the same seedling from Monday to Friday. The vertical scale shows its <mark>height in centimetres</mark>.",
    question:"By what <strong>percentage</strong> did the height increase <strong>from Thursday to Friday</strong>?",
    visual:{type:"line", label:"Seedling height (cm)", unit:"cm", rows:[["Mon",16],["Tue",20],["Wed",28],["Thu",24],["Fri",36]], max:40, step:4},
    fields:["Percentage increase (%)"], percentFields:[0], key:[50],
    hints:["Mark Thursday and Friday. Read the two heights from the vertical scale.", "Find the increase in centimetres, then compare it with Thursday’s height, the starting value."],
    solution:["Thursday’s height is 24 cm and Friday’s is 36 cm, so the increase is 12 cm.", "12 ÷ 24 × 100% = 50%."]
  },
  {
    id:"hall-seats-line", title:"Kursi yang terisi di aula", lang:"id", skill:"TKA · Grafik persen ke jumlah", scene:"hall-seats-line",
    story:"Aula sekolah memiliki <mark>80 kursi</mark>. Grafik menunjukkan persentase kursi yang terisi pada setiap hari.",
    question:"Berapa <strong>lebih banyak kursi</strong> yang terisi pada <strong>Rabu dibanding Selasa</strong>?",
    visual:{type:"line", label:"Kursi aula yang terisi (%)", unit:"%", scaleUnit:"%", rows:[["Sen",40],["Sel",60],["Rab",80],["Kam",60],["Jum",100]], max:100, step:20},
    fields:["Selisih (kursi)"], key:[16],
    hints:["Tandai Selasa dan Rabu. Baca persentasenya pada sumbu tegak.", "Ubah masing-masing persentase menjadi jumlah kursi dari 80, lalu bandingkan."],
    solution:["Selasa: 60% × 80 = 48 kursi. Rabu: 80% × 80 = 64 kursi.", "Selisihnya 64 − 48 = 16 kursi. Jarak grafiknya 20 poin persentase, yang setara dengan 20% dari 80 kursi."]
  }
];
