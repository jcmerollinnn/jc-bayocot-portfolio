  const rules = [
    { category: "Reliability", pattern: /\b(error|fail\w*|crash\w*|retry|duplicate\w*|block\w*|cannot|unable|broken)\b/i, weight: 3 },
    { category: "Onboarding", pattern: /\b(onboard\w*|signup|setup|import\w*|activation)\b/i, weight: 2 },
    { category: "Product request", pattern: /\b(request\w*|export\w*|feedback|feature|report\w*)\b/i, weight: 1 }
  ];

export function scoreNotes(rows) {
    const unique = new Map();
    for (const note of rows) {
      const key = note.normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, " ").replace(/\s+/g, " ").trim();
      if (key && !unique.has(key)) unique.set(key, note);
    }
    const ranked = [...unique.values()].map(note => {
      const matches = rules.filter(rule => rule.pattern.test(note));
      return { note, matches, score: matches.reduce((sum, rule) => sum + rule.weight, 0) };
    }).filter(item => item.score > 0).sort((a, b) => b.score - a.score);
    const ignored = [...unique.values()].filter(note => !rules.some(rule => rule.pattern.test(note))).length;
    return { unique, ranked, ignored, repeats: rows.length - unique.size };
  }

