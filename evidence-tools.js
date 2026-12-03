"use strict";

function calculation(label, expression) {
  return `<div class="calculation"><span>${label}</span><b>${expression}</b></div>`;
}

function calculationRows(groups) {
  if (!groups.length) return "";
  return `<div class="calculation-list">${groups.map(([label, expression]) => calculation(label, expression)).join("")}</div>`;
}

function modelCards(values) {
  return `<div class="model-cards">${values.map(value => `<span>${value}</span>`).join("")}</div>`;
}

function middleCards(labels, followUp) {
  return labels.map(label => calculation(label, "□")).join("") + strategyExpression(followUp);
}

function strategyExpression(expression) {
  return `<p class="strategy-expression">${expression}</p>`;
}

const addition = values => values.join(" + ");

function selectedRows(visual, flags) {
  return visual.rows.filter((_, i) => flags.has(String(i)));
}

function frequencyExpression(visual, flags, weighted) {
  const rows = selectedRows(visual, flags);
  if (!rows.length) return "";
  const terms = rows.map(([value, frequency]) => weighted ? `(${value} × ${frequency})` : frequency);
  return calculation("Baris yang kamu tandai", addition(terms));
}

function symbolExpressions(visual, flags) {
  return calculationRows(selectedRows(visual, flags).map(([name, value]) => {
    const full = Math.floor(value / visual.scale);
    const half = value % visual.scale !== 0;
    return [name, `(${full} × ${visual.scale})${half ? ` + (1 × ${visual.scale / 2})` : ""}`];
  }));
}

function markedPair(visual, flags) {
  if (flags.size !== 2) return [];
  return visual.values.filter((_, i) => flags.has(String(i))).sort((a, b) => a - b);
}

const evidenceTools = {
  "seed-envelope": [
    {
      label: "Total", note: "Write the total of the five bags as one addition.",
      show: visual => calculation("Original bags", addition(visual.values))
    },
    {
      label: "Mean", note: "Share the same total equally. The mean tells you how many seeds go in each bag.",
      show: () => calculation("Total ÷ 5 bags", "Each bag gets 10 seeds") + modelCards([10, 10, 10, 10, 10])
    }
  ],
  "last-vote": [
    {
      label: "Tally votes", note: "Tap the vote cards to count them. The tallies below show only the cards you’ve marked.",
      show: (visual, flags) => {
        const designs = [...new Set(visual.values)].sort((a, b) => a - b);
        return `<div class="vote-tallies">${designs.map(design => {
          const count = visual.values.filter((vote, index) => vote === design && flags.has(String(index))).length;
          return `<div class="vote-tally"><b>Design ${design}</b><span class="tally-marks" aria-hidden="true">${"<i></i>".repeat(count)}</span><span>${count} marked</span></div>`;
        }).join("")}</div>`;
      }
    },
    {
      label: "Test the last vote", note: "Imagine adding one vote to a design. Would two designs then share the highest count?",
      show: () => calculation("One design’s final count", "Its current count + 1")
    }
  ],
  "trail-times": [
    {
      label: "Find the middle", note: "Sort the cards. Mark the two positions in the middle, then use their mean.",
      show: (visual, flags) => {
        const [first, second] = markedPair(visual, flags);
        return first === undefined
          ? middleCards(["3rd position", "4th position"], "(3rd value + 4th value) ÷ 2")
          : calculation("Your marked cards", `(${first} + ${second}) ÷ 2`);
      }
    },
    {
      label: "Find the ends", note: "Mark the first and last cards in the sorted list.",
      show: (visual, flags) => {
        const [low, high] = markedPair(visual, flags);
        return low === undefined
          ? middleCards(["Smallest time", "Largest time"], "Largest time − smallest time")
          : calculation("Your marked cards", `${high} − ${low}`);
      }
    }
  ],
  "pots": [
    {
      label: "Use the key", note: "Mark Willow and Fern. Count full symbols and half symbols separately for each row.",
      show: (visual, flags) => symbolExpressions(visual, flags) ||
        calculation("Pots in one row", `(Full symbols × ${visual.scale}) + (Half symbols × ${visual.scale / 2})`)
    },
    {
      label: "Compare with target", note: "Add the two teams’ counts. Use the target to find how many more pots they need.",
      show: () => calculation("Extra pots needed", "28 − (Willow’s pots + Fern’s pots)")
    }
  ],
  "garden-games": [
    {
      label: "Compare means", note: "Both groups played the same number of rounds. Compare their totals before dividing.",
      show: visual => calculationRows(visual.rows.map(([team, scores]) => [team, `(${addition(scores)}) ÷ ${scores.length}`]))
    },
    {
      label: "Compare ranges", note: "Mark the lowest and highest scores in each row. Work out the gap for each group.",
      show: visual => calculationRows(visual.rows.map(([team]) => [team, "Highest score − lowest score"]))
    }
  ],
  "book-drive": [
    {
      label: "Pasangkan batang", note: "Tandai hari pada diagram. Baca satu batang dari tiap kelas untuk hari yang sama.",
      show: (visual, flags) => calculationRows(visual.labels.filter((_, i) => flags.has(String(i))).map(day => [day, "Buku Kelas A + buku Kelas B"]))
    },
    {
      label: "Bandingkan target", note: "Gabungkan jumlah buku untuk dua hari yang diminta, lalu bandingkan dengan target.",
      show: () => calculation("Buku yang masih diperlukan", "72 − (total Selasa + total Rabu)")
    }
  ],
  "ring-toss": [
    {
      label: "Hitung anak", note: "Tandai baris yang sesuai dengan pernyataan. Untuk menghitung anak, ambil angka dari kolom “Banyak anak”.",
      show: (visual, flags) => frequencyExpression(visual, flags, false)
    },
    {
      label: "Hitung gelang", note: "Tandai baris yang mau dihitung. Kalikan banyak gelang per anak dengan banyak anak di baris itu.",
      show: (visual, flags) => frequencyExpression(visual, flags, true)
    }
  ],
  "reading-teams": [
    {
      label: "Build each total", note: "Use each group’s mean and number of pupils to build its page total.",
      show: visual => calculationRows(visual.rows.map(([team, count, mean]) => [team + " pages", `${count} × ${mean}`]))
    },
    {
      label: "Combine the groups", note: "Bring the page totals together. Divide by the number of pupils from both groups.",
      show: visual => calculation("Pages per pupil", `(Willow’s pages + Fern’s pages) ÷ (${addition(visual.rows.map(row => row[1]))})`)
    }
  ],
  "rain-gauge": [
    {
      label: "Fix the total", note: "Build the new total from the mean, then compare it with the five readings that stay the same.",
      show: visual => calculationRows([
        ["Target total", `${visual.values.length} × 10`],
        ["Readings that stay", addition(visual.values.slice(1))],
        ["Corrected reading", "Target total − total of readings that stay"]
      ])
    },
    {
      label: "Check the new ends", note: "Imagine replacing 4 with your corrected reading. Check which values are now at the ends.",
      show: () => middleCards(["New smallest", "New largest"], "New largest − new smallest")
    }
  ],
  "plant-sale": [
    {
      label: "Urai simbol", note: "Tandai satu stan atau lebih. Lihat cara mengubah simbol menjadi penjumlahan, lalu hitung sendiri.",
      show: symbolExpressions
    },
    {
      label: "Uji pernyataan", note: "Cek satu per satu sesuai kata kunci pada pernyataan.",
      show: () => calculationRows([
        ["Total", "Mawar + Melati + Kenanga + Kamboja"],
        ["Separuh", "Penjualan Kenanga ÷ 2"],
        ["Selisih", "Penjualan Mawar − penjualan Melati"]
      ])
    }
  ],
  "library-tally": [
    {
      label: "Locate the middle", note: "Open one card per pupil, or count positions using the frequencies.",
      show: () => middleCards(["5th pupil", "6th pupil"], "(5th pupil’s value + 6th pupil’s value) ÷ 2")
    },
    {
      label: "Build the mean", note: "The top line counts books. The bottom line counts pupils.",
      show: visual => calculationRows([
        ["Total books", addition(visual.rows.map(([value, count]) => `(${value} × ${count})`))],
        ["Total pupils", addition(visual.rows.map(([, count]) => count))]
      ]) + strategyExpression("Total books ÷ total pupils")
    }
  ],
  "smudged-card": [
    {
      label: "Use the median", note: "Use the two middle positions in the ordered list.",
      show: visual => calculation("Mean of the middle pair", `(${visual.values[2]} + ${visual.values[3]}) ÷ 2 = 10`)
    },
    {
      label: "Build the mean", note: "Use your missing score in the total before dividing by the number of scores.",
      show: visual => calculation("Mean score", `(${addition(visual.values)}) ÷ ${visual.values.length}`)
    }
  ],
  "recycling": [
    {
      label: "Pisahkan bahan", note: "Jumlahkan botol dan kertas di kolom masing-masing.",
      show: visual => calculationRows([
        ["Total botol", addition(visual.rows.map(row => row[1]))],
        ["Total lembar", addition(visual.rows.map(row => row[2]))]
      ])
    },
    {
      label: "Buat paket", note: "Untuk setiap bahan, catat paket penuh dan sisanya dulu.",
      show: () => calculationRows([["Paket botol", "Total botol ÷ 5"], ["Paket kertas", "Total lembar ÷ 6"]])
    }
  ],
  "juice-queue": [
    {
      label: "Check the limit", note: "Mark the longest wait in each row. Check it against the teacher’s limit first.",
      show: (visual, flags) => calculationRows(visual.rows.map(([stall, times], i) => {
        const selected = times.filter((_, j) => flags.has(`${i}-${j}`));
        const reading = selected.length === 1 ? selected[0] + " min" : "Longest wait";
        return [stall, reading + " ≤ 15 minutes?"];
      }))
    },
    {
      label: "Compare the middle", note: "The times are already in order. Check the middle time of any stall that meets the limit.",
      show: visual => calculationRows(visual.rows.map(([stall]) => [stall, "Middle wait: □"]))
    }
  ],
  "ticket-ledger": [
    {
      label: "Lengkapi catatan", note: "Gunakan total empat hari untuk mencari nilai yang kosong.",
      show: visual => calculation("Total tiket", `${addition(visual.rows.map(row => row[1]))} = 72`)
    },
    {
      label: "Uji kesimpulan", note: "Gunakan nilai Rabu yang sudah kamu hitung, lalu cek tiga perbandingan.",
      show: () => calculationRows([
        ["Terbanyak", "Rabu dibandingkan dengan setiap hari lain"],
        ["Selisih", "Kamis − Senin"],
        ["Lebih dari separuh?", "(Rabu + Kamis) dibandingkan dengan (72 ÷ 2)"]
      ])
    }
  ],
  "garden-vote-bars": [
    {label:"Read the scale", note:"Mark Flower beds. Check the top of that bar against the scale on the left.", show: () => calculation("Flower beds", "□% of the pupils")},
    {label:"Find the count", note:"Use your percentage to find a share of the 240 pupils.", show: () => calculation("Pupils", "(□ ÷ 100) × 240")}
  ],
  "donation-bars": [
    {label:"Gabungkan batang", note:"Tandai satu hari atau lebih. Untuk tiap hari itu, jumlahkan batang Biru dan Ungu.", show: (visual, flags) => calculationRows(visual.labels.filter((_, i) => flags.has(String(i))).map(day => [day, "Biru + Ungu"]))},
    {label:"Cek kenaikan persen", note:"Bandingkan jumlah buku Tim Biru pada Rabu dengan nilai awalnya pada Selasa.", show: () => calculation("Persentase kenaikan", "(Selisih buku ÷ buku pada Selasa) × 100%")}
  ],
  "mosaic-pie": [
    {label:"Pick the slices", note:"Mark Blue and Gold to see the two slices you need.", show: () => calculation("Difference in shares", "Blue share − gold share")},
    {label:"Find the difference", note:"Apply the gap between the two shares to the whole box.", show: () => calculation("More blue tiles", "(Difference in shares ÷ 100) × 160")}
  ],
  "book-genres-pie": [
    {label:"Cari sisa persen", note:"Gabungkan tiga persentase yang sudah tertulis.", show: () => calculation("Bagian komik", "100% − (Cerita + Sains + Biografi)")},
    {label:"Ubah ke jumlah", note:"Gunakan bagian komik yang kamu dapat untuk mencari jumlah bukunya.", show: () => calculation("Jumlah buku komik", "(□ ÷ 100) × 180")}
  ],
  "trail-dot": [
    {label:"Choose the stacks", note:"Mark each stack for a number of loops that counts as at least 4.", show: (visual, flags) => calculation("Loops you marked", visual.rows.filter((_, i) => flags.has(String(i))).map(([value]) => value).join(", ") || "□")},
    {label:"Part of the whole", note:"Count the dots in the stacks you need and all the dots on the plot.", show: () => calculation("Percentage", "(Pupils who finished at least 4 loops ÷ all pupils) × 100%")}
  ],
  "ring-score-dots": [
    {label:"Cari posisi tengah", note:"Bayangkan titik-titik diurutkan. Cari skor pada posisi ke-5 dan ke-6.", show: () => middleCards(["Skor ke-5","Skor ke-6"], "(Skor ke-5 + skor ke-6) ÷ 2")},
    {label:"Baca batas skor", note:"Ketuk skor yang lebih dari 2. Semua titik di atas skor itu masuk hitungan.", show: () => calculation("Persentase", "(Banyak titik yang memenuhi syarat ÷ 10) × 100%")}
  ],
  "plant-growth-line": [
    {label:"Mark both points", note:"Mark Thursday and Friday. Follow the horizontal guides to read the heights.", show: () => middleCards(["Thursday height","Friday height"], "Friday height − Thursday height")},
    {label:"Compare with the start", note:"Use the height on Thursday as the starting value.", show: () => calculation("Percentage increase", "(Increase in cm ÷ Thursday height) × 100%")}
  ],
  "hall-seats-line": [
    {label:"Tandai dua hari", note:"Ketuk Selasa dan Rabu. Baca persentasenya dengan garis bantu.", show: () => middleCards(["Selasa (%)","Rabu (%)"], "Persentase Rabu − persentase Selasa")},
    {label:"Hitung selisih kursi", note:"Pakai selisih pada sumbu persen untuk mencari selisih jumlah kursi.", show: () => calculation("Selisih jumlah kursi", "(Selisih poin persentase ÷ 100) × 80")}
  ]
};
