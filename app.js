const storeKey = "meu-diario-ia-state-v2";
const onboardingKey = "meu-diario-ia-onboarding";
const themeKey = "meu-diario-ia-theme";

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

const onboardingSlides = [
  {
    title: "Entenda melhor sua mente.",
    text: "Registre pensamentos e descubra padrões invisíveis.",
  },
  {
    title: "Converse com sua IA pessoal.",
    text: "Receba reflexões inteligentes e orientações personalizadas.",
  },
  {
    title: "Acompanhe sua evolução.",
    text: "Veja sua jornada emocional ao longo do tempo.",
  },
];

const premiumItems = [
  ["IA ilimitada", "Conversas, análises e perguntas profundas sempre disponíveis."],
  ["Relatórios avançados", "Tendências semanais e mensais com leitura emocional."],
  ["Reconhecimento de voz", "Registros por áudio com resumo automático."],
  ["Exportação PDF", "Relatórios prontos para terapia, revisão mensal ou arquivo pessoal."],
  ["Backup em nuvem", "Histórico protegido para acessar em qualquer dispositivo."],
  ["Metas inteligentes", "Planos de ação, etapas, cronograma e indicadores."],
];

const sampleTexts = [
  {
    days: 0,
    mood: "Sereno",
    score: 4,
    tags: ["Trabalho", "Gratidão"],
    text:
      "Hoje consegui terminar uma entrega importante sem atropelar meu descanso. Ainda senti ansiedade no fim da tarde, mas parei por alguns minutos, respirei e voltei com mais clareza.",
  },
  {
    days: 1,
    mood: "Motivado",
    score: 5,
    tags: ["Saúde", "Estudo"],
    text:
      "Acordei cedo, caminhei e estudei antes das mensagens do trabalho. Percebi que quando cuido da manha, o resto do dia fica mais leve e produtivo.",
  },
  {
    days: 2,
    mood: "Ansioso",
    score: 2,
    tags: ["Trabalho", "Terapia"],
    text:
      "Fiquei preocupado com uma conversa difícil e demorei para decidir o que fazer. Na terapia apareceu o padrão de assumir responsabilidades que não são minhas.",
  },
  {
    days: 4,
    mood: "Feliz",
    score: 5,
    tags: ["Família", "Gratidão"],
    text:
      "Tive um jantar tranquilo com minha família. Foi simples, mas me senti presente e grato por não tentar resolver tudo ao mesmo tempo.",
  },
  {
    days: 6,
    mood: "Cansado",
    score: 2,
    tags: ["Saúde", "Trabalho"],
    text:
      "Exagerei no ritmo e cheguei sem energia. Preciso proteger intervalos reais durante o dia, porque pequenas pausas mudam completamente meu humor.",
  },
  {
    days: 95,
    mood: "Ansioso",
    score: 2,
    tags: ["Carreira", "Terapia"],
    text:
      "Em março eu senti insegurança antes de uma reunião importante. Mesmo com medo, consegui falar com clareza e percebi que minha preparação estava melhor do que eu imaginava.",
  },
  {
    days: 183,
    mood: "Triste",
    score: 2,
    tags: ["Relacionamentos", "Saúde Mental"],
    text:
      "Há alguns meses eu me senti sozinho e com dificuldade de pedir ajuda. Aprendi que conversar antes de acumular tudo me deixa mais leve.",
  },
  {
    days: 365,
    mood: "Motivado",
    score: 5,
    tags: ["Objetivos", "Gratidão"],
    text:
      "Hoje comecei o objetivo de cuidar melhor da minha saúde e prometi voltar aqui para lembrar que pequenas escolhas repetidas importam.",
  },
];

const defaultState = () => {
  const entries = sampleTexts.map((item, index) => {
    const entry = {
      id: uid(),
      createdAt: daysAgo(item.days),
      text: item.text,
      mood: item.mood,
      score: item.score,
      tags: item.tags,
      attachments: index === 0 ? ["Audio curto"] : [],
    };
    entry.analysis = analyzeEntry(entry, []);
    return entry;
  });

  return {
    entries,
    goals: [
      makeGoal("Melhorar minha saúde", true),
      makeGoal("Criar uma rotina de estudos", true),
    ],
    chat: [
      {
        role: "ai",
        at: new Date().toISOString(),
        text:
          "Estou aqui com calma. Podemos transformar pensamentos soltos em clareza, decidir o próximo passo ou revisar seu último registro.",
      },
    ],
    futureLetters: [
      {
        id: uid(),
        createdAt: daysAgo(18),
        openAt: addMonths(new Date(), 6).toISOString(),
        text:
          "Lembre que você não precisa resolver a vida inteira em uma semana. Continue voltando para o que é pequeno, honesto e repetível.",
      },
    ],
    reflectionTime: "21:30",
    filter: "week",
    aiInsights: [],
    aiInsightsAt: null,
  };
};

let state = loadState();
let selectedMood = {
  mood: "Tranquilo",
  score: 4,
  label: "Estou bem",
  question: "O que esta funcionando agora que merece ser preservado?",
};
let selectedTags = [];
let attachments = [];
let onboardingIndex = 0;
let toastTimer;

function loadState() {
  try {
    const saved = localStorage.getItem(storeKey);
    if (saved) return migrateState(JSON.parse(saved));
  } catch (error) {
    console.warn("Could not load local state", error);
  }
  return migrateState(defaultState());
}

function saveState() {
  localStorage.setItem(storeKey, JSON.stringify(state));
}

function migrateState(input) {
  const fallback = defaultState();
  const next = {
    ...fallback,
    ...input,
    entries: Array.isArray(input?.entries) && input.entries.length ? input.entries : fallback.entries,
    goals: Array.isArray(input?.goals) ? input.goals : fallback.goals,
    chat: Array.isArray(input?.chat) ? input.chat : fallback.chat,
    futureLetters: Array.isArray(input?.futureLetters) ? input.futureLetters : fallback.futureLetters,
    reflectionTime: input?.reflectionTime || fallback.reflectionTime,
    filter: input?.filter || fallback.filter,
    aiInsights: Array.isArray(input?.aiInsights) ? input.aiInsights : fallback.aiInsights,
    aiInsightsAt: input?.aiInsightsAt || fallback.aiInsightsAt,
  };

  next.entries = next.entries.map((entry) => ({
    ...entry,
    tags: Array.isArray(entry.tags) ? entry.tags : [],
    attachments: Array.isArray(entry.attachments) ? entry.attachments : [],
    analysis: entry.analysis || analyzeEntry(entry, next.entries),
  }));

  return next;
}

function daysAgo(amount) {
  const date = new Date();
  date.setDate(date.getDate() - amount);
  date.setHours(9 + (amount % 8), 20, 0, 0);
  return date.toISOString();
}

function addMonths(date, months) {
  const next = new Date(date);
  next.setMonth(next.getMonth() + months);
  return next;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function cleanText(value) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function uid() {
  if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
  return `id-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function currentAppUser() {
  return globalThis.__MEU_DIARIO_USER__ && typeof globalThis.__MEU_DIARIO_USER__ === "object"
    ? globalThis.__MEU_DIARIO_USER__
    : {};
}

function currentAppUserId() {
  const user = currentAppUser();
  return typeof user.id === "string" ? user.id : undefined;
}

function currentAppUserName() {
  const user = currentAppUser();
  return typeof user.name === "string" ? user.name : undefined;
}

function hasTag(entry, target) {
  return entry.tags.some((tag) => cleanText(tag) === cleanText(target));
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function init() {
  applyTheme(localStorage.getItem(themeKey) || "light");
  updateDateAndGreeting();
  bindNavigation();
  bindComposer();
  bindChat();
  bindGoals();
  bindExperiences();
  bindOnboarding();
  bindTopbar();
  updateAdaptivePrompt();
  renderAll();
  void refreshAIInsights();

  if (localStorage.getItem(onboardingKey) !== "done") {
    showOnboarding();
  }
}

function bindNavigation() {
  $$(".nav-item").forEach((button) => {
    button.addEventListener("click", () => switchView(button.dataset.view));
  });

  $$("[data-view-jump]").forEach((button) => {
    button.addEventListener("click", () => switchView(button.dataset.viewJump));
  });
}

function switchView(view) {
  document.body.classList.add("is-view-loading");
  window.setTimeout(() => document.body.classList.remove("is-view-loading"), 360);

  $$(".nav-item").forEach((button) => {
    const active = button.dataset.view === view;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-pressed", String(active));
  });

  $$(".view").forEach((section) => {
    section.classList.toggle("is-active", section.id === `view-${view}`);
  });

  if (["dashboard", "life", "reports", "journey"].includes(view)) {
    requestAnimationFrame(renderDashboard);
  }
  if (view === "journey") requestAnimationFrame(renderJourney);
}

function bindComposer() {
  const textarea = $("#journalText");
  textarea.addEventListener("input", () => {
    $("#draftStatus").textContent = textarea.value.trim() ? "Rascunho salvo" : "Rascunho seguro";
  });

  $$(".mood-chip").forEach((button) => {
    button.addEventListener("click", () => {
      selectedMood = {
        mood: button.dataset.mood,
        score: Number(button.dataset.score),
        label: button.dataset.label || button.textContent.trim(),
        question: button.dataset.question || "",
      };
      $$(".mood-chip").forEach((item) => {
        const active = item === button;
        item.classList.toggle("is-selected", active);
        item.setAttribute("aria-checked", String(active));
      });
      updateAdaptivePrompt();
    });
  });

  $$(".tag-chip").forEach((button) => {
    button.addEventListener("click", () => {
      const tag = button.dataset.tag;
      button.classList.toggle("is-selected");
      selectedTags = button.classList.contains("is-selected")
        ? [...selectedTags, tag]
        : selectedTags.filter((item) => item !== tag);
    });
  });

  $("#audioButton").addEventListener("click", () => {
    const label = attachments.includes("Audio curto") ? "Audio longo" : "Audio curto";
    attachments = [...attachments.filter((item) => !item.startsWith("Audio")), label];
    renderAttachments();
    showToast("Audio anexado ao registro.");
  });

  $("#photoInput").addEventListener("change", (event) => {
    const file = event.target.files[0];
    if (!file) return;
    attachments = [...attachments.filter((item) => !item.startsWith("Foto")), `Foto: ${file.name}`];
    renderAttachments();
    showToast("Foto pronta para o registro.");
  });

  $("#emojiButton").addEventListener("click", () => {
    const options = [" 😊", " 🌿", " ✨", " 💛"];
    textarea.value += options[Math.floor(Math.random() * options.length)];
    textarea.focus();
    $("#draftStatus").textContent = "Rascunho salvo";
  });

  $("#tagFocusButton").addEventListener("click", () => {
    document.querySelector(".tag-row").scrollIntoView({ behavior: "smooth", block: "center" });
  });

  $("#saveEntry").addEventListener("click", saveEntry);
}

function updateAdaptivePrompt() {
  if (selectedMood.question) {
    const target = $("#adaptivePrompt");
    if (target) target.textContent = selectedMood.question;
    return;
  }

  const prompts = {
    Feliz: "O que aconteceu hoje que você gostaria de repetir com intenção?",
    Tranquilo: "O que está funcionando agora que merece ser preservado?",
    Triste: "O que você precisou carregar hoje que merece acolhimento?",
    Ansioso: "Qual fato é real agora, e qual preocupação ainda é uma hipótese?",
    Frustrado: "Que limite, pedido ou ajuste teria tornado este momento mais justo?",
    Motivado: "Qual pequena ação manteria esse impulso sem depender de pressa?",
    Cansado: "O que mais consumiu sua energia hoje?",
    Confuso: "Qual parte da situação ainda parece nebulosa?",
  };
  const prompt = prompts[selectedMood.mood] || prompts.Tranquilo;
  const target = $("#adaptivePrompt");
  if (target) target.textContent = prompt;
}

function saveEntry() {
  const textarea = $("#journalText");
  const text = textarea.value.trim();

  if (!text) {
    textarea.classList.remove("shake");
    void textarea.offsetWidth;
    textarea.classList.add("shake");
    textarea.focus();
    showToast("Escreva um pensamento para gerar a análise.");
    return;
  }

  const entry = {
    id: uid(),
    createdAt: new Date().toISOString(),
    text,
    mood: selectedMood.mood,
    score: selectedMood.score,
    tags: [...new Set(selectedTags)],
    attachments: [...attachments],
  };
  entry.analysis = analyzeEntry(entry, state.entries);

  state.entries.unshift(entry);
  saveState();

  textarea.value = "";
  selectedTags = [];
  attachments = [];
  $$(".tag-chip").forEach((chip) => chip.classList.remove("is-selected"));
  renderAttachments();
  $("#draftStatus").textContent = "Rascunho seguro";
  renderAll();
  showToast(lumiEntryCelebration());
  void enhanceEntryWithAI(entry.id);
  void refreshAIInsights(true);
}

async function enhanceEntryWithAI(entryId) {
  const entry = state.entries.find((item) => item.id === entryId);
  if (!entry) return;

  try {
    const response = await fetch("/api/ai/analyze-entry", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userId: currentAppUserId(),
        entry: entry.text,
        mood: entry.mood,
        tags: entry.tags,
        date: entry.createdAt,
      }),
    });

    if (!response.ok) throw new Error("AI analysis failed");
    const analysis = await response.json();
    entry.analysis = mergeAIAnalysis(entry.analysis, analysis);
    saveState();
    renderAll();
    showToast("Analise da IA atualizada com mais contexto.");
  } catch (error) {
    console.warn("AI analysis fallback", error);
  }
}

function mergeAIAnalysis(current, ai) {
  return {
    ...current,
    summary: ai.summary || current.summary,
    emotions: Array.isArray(ai.emotions) && ai.emotions.length
      ? ai.emotions.map((emotion) => ({
          name: emotion.name,
          value: typeof emotion.intensity === "number" ? emotion.intensity : emotion.value || 60,
        }))
      : current.emotions,
    wins: Array.isArray(ai.achievements) && ai.achievements[0] ? ai.achievements[0] : current.wins,
    challenges: Array.isArray(ai.challenges) && ai.challenges[0] ? ai.challenges[0] : current.challenges,
    patterns: Array.isArray(ai.patterns) && ai.patterns[0] ? ai.patterns[0] : current.patterns,
    reflection: Array.isArray(ai.reflectionQuestions) && ai.reflectionQuestions[0] ? ai.reflectionQuestions[0] : current.reflection,
    suggestion: Array.isArray(ai.suggestedActions) && ai.suggestedActions[0] ? ai.suggestedActions[0] : current.suggestion,
    area: Array.isArray(ai.lifeAreas) && ai.lifeAreas[0] ? ai.lifeAreas[0] : current.area,
  };
}

function renderAttachments() {
  $("#attachmentRow").innerHTML = attachments
    .map((item) => `<span class="attachment-pill">${escapeHtml(item)}</span>`)
    .join("");
}

function analyzeEntry(entry, previousEntries) {
  const normalized = cleanText(entry.text);
  const emotions = emotionScores(normalized, entry.mood);
  const topEmotion = emotions[0]?.name || "Esperanca";
  const recurringTags = mostCommonTags(previousEntries);
  const firstThought = entry.text.replace(/\s+/g, " ").split(/[.!?]/)[0].trim();
  const compact = firstThought.length > 132 ? `${firstThought.slice(0, 132)}...` : firstThought;

  return {
    summary:
      compact +
      `. O tom principal parece ser ${topEmotion.toLowerCase()}, com uma oportunidade de transformar percepção em uma ação pequena.`,
    emotions,
    wins: buildWin(normalized, entry),
    challenges: buildChallenge(normalized, entry),
    patterns: buildPattern(entry, recurringTags),
    reflection: buildReflection(entry.mood, topEmotion),
    suggestion: buildSuggestion(entry, topEmotion),
    area: detectLifeArea(entry),
    microWins: detectMicroWins(normalized, entry),
  };
}

function emotionScores(normalized, mood) {
  const lexicon = [
    ["Felicidade", ["feliz", "alegre", "leve", "tranquilo", "bom", "otimo", "paz"], 18],
    ["Gratidão", ["grato", "gratidao", "agradecido", "presente", "valorizei"], 18],
    ["Ansiedade", ["ansioso", "ansiedade", "preocupado", "tenso", "pressao", "medo"], 18],
    ["Medo", ["medo", "receio", "inseguro", "evitei", "duvida"], 14],
    ["Tristeza", ["triste", "sozinho", "pesado", "chorei", "desanimado"], 16],
    ["Motivação", ["consegui", "terminei", "avancei", "foco", "produtivo", "estudei"], 18],
    ["Esperanca", ["quero", "posso", "melhorar", "amanha", "clareza", "evoluir"], 16],
    ["Frustração", ["frustrado", "irritado", "errei", "dificil", "cansado", "exagerei"], 16],
  ];

  const moodBoost = {
    Feliz: "Felicidade",
    Sereno: "Esperanca",
    Tranquilo: "Esperanca",
    Motivado: "Motivação",
    Ansioso: "Ansiedade",
    Triste: "Tristeza",
    Frustrado: "Frustração",
    Cansado: "Frustração",
  };

  const scores = lexicon.map(([name, words, base]) => {
    const hits = words.reduce((total, word) => total + (normalized.includes(word) ? 1 : 0), 0);
    const boosted = moodBoost[mood] === name ? 22 : 0;
    return {
      name,
      value: clamp(base + hits * 18 + boosted, 8, 96),
    };
  });

  return scores.sort((a, b) => b.value - a.value).slice(0, 5);
}

function buildWin(normalized, entry) {
  if (/(consegui|terminei|avancei|estudei|caminhei|organizei|decidi)/.test(normalized)) {
    return "Você reconheceu uma ação concreta de progresso, mesmo sem exigir perfeição do dia.";
  }
  if (hasTag(entry, "Gratidão")) {
    return "Você deu atenção ao que sustentou seu dia, uma base poderosa para resiliência.";
  }
  return "Você transformou experiência em consciência ao registrar o que viveu.";
}

function buildChallenge(normalized, entry) {
  if (/(ansioso|preocupado|tenso|pressao|medo)/.test(normalized)) {
    return "A ansiedade apareceu como sinal de sobrecarga ou antecipação. Vale separar fato, interpretação e próximo passo.";
  }
  if (/(cansado|exagerei|sem energia|pesado)/.test(normalized) || entry.mood === "Cansado") {
    return "Seu corpo parece pedir recuperação. Pequenas pausas podem proteger sua energia antes do esgotamento.";
  }
  return "O desafio principal é manter consistência sem transformar autocuidado em cobrança.";
}

function buildPattern(entry, recurringTags) {
  const tags = entry.tags.length ? entry.tags.join(", ") : "sua rotina";
  const recurring = recurringTags.length ? ` ${recurringTags[0]} aparece com frequência nos últimos registros.` : "";
  return `O tema ${tags} está conectado ao seu humor atual.${recurring} Observe quando isso aumenta energia e quando consome espaço mental.`;
}

function buildReflection(mood, emotion) {
  const map = {
    Ansioso: "Qual parte do problema realmente precisa ser resolvida hoje, e qual parte pode esperar?",
    Cansado: "Que limite pequeno teria protegido sua energia antes do cansaço aparecer?",
    Feliz: "O que você fez hoje que gostaria de repetir amanhã?",
    Frustrado: "O que precisa ser ajustado para você não carregar isso sozinho?",
    Motivado: "Qual ação simples manteria esse impulso sem depender de motivação alta?",
    Sereno: "O que está funcionando agora que merece ser preservado com intenção?",
    Tranquilo: "O que está funcionando agora que merece ser preservado com intenção?",
    Triste: "Que tipo de apoio teria tornado o dia um pouco menos pesado?",
  };
  return map[mood] || `O que a emocao ${emotion.toLowerCase()} esta tentando mostrar sobre suas necessidades?`;
}

function buildSuggestion(entry, emotion) {
  if (emotion === "Ansiedade") {
    return "Antes de dormir, escreva três fatos e uma única ação possível para amanhã.";
  }
  if (entry.mood === "Triste") {
    return "Escolha uma pessoa segura ou uma ação de cuidado simples para não atravessar isso sozinho.";
  }
  if (entry.mood === "Frustrado") {
    return "Escreva o limite que ficou claro hoje e transforme em um pedido objetivo.";
  }
  if (hasTag(entry, "Saúde")) {
    return "Agende uma pausa de 12 minutos e trate esse bloco como compromisso real.";
  }
  if (entry.tags.includes("Trabalho")) {
    return "Defina o primeiro limite do dia antes de abrir mensagens ou tarefas novas.";
  }
  return "Escolha uma repeticao pequena para amanha: uma pausa, uma conversa ou um gesto de cuidado.";
}

function detectLifeArea(entry) {
  const text = cleanText(`${entry.text} ${entry.tags.join(" ")}`);
  const areas = [
    ["Relacionamentos", ["familia", "amigo", "relacionamento", "conversa", "sozinho"]],
    ["Trabalho", ["trabalho", "reuniao", "entrega", "cliente", "carreira"]],
    ["Finanças", ["dinheiro", "financas", "gasto", "investimento", "receita"]],
    ["Saúde Mental", ["ansiedade", "terapia", "mente", "medo", "triste"]],
    ["Saúde Física", ["saude", "sono", "caminhei", "corpo", "energia", "descanso"]],
    ["Aprendizado", ["estudo", "aprendi", "curso", "ler", "aula"]],
    ["Objetivos", ["meta", "objetivo", "plano", "consistente", "prometi"]],
  ];

  return (
    areas.find(([, words]) => words.some((word) => text.includes(word)))?.[0] ||
    (entry.tags[0] || "Objetivos")
  );
}

function detectMicroWins(normalized, entry) {
  const wins = [];
  if (/(calma|respirei|tranquilo|clareza)/.test(normalized)) {
    wins.push("Você manteve a calma em uma situação difícil.");
  }
  if (/(consegui|terminei|avancei|estudei|caminhei|decidi|falei)/.test(normalized)) {
    wins.push("Você avançou mesmo sem esperar o cenário perfeito.");
  }
  if (/(medo|inseguranca|ansiedade)/.test(normalized) && /(falei|decidi|consegui|enfrentei)/.test(normalized)) {
    wins.push("Você enfrentou um medo com mais presença do que antes.");
  }
  if (hasTag(entry, "Saúde") || /(descanso|corpo|sono|caminhei|pausa)/.test(normalized)) {
    wins.push("Você cuidou melhor da sua saúde e percebeu seus limites.");
  }
  if (/(decidi|decisao|escolhi)/.test(normalized)) {
    wins.push("Você tomou uma decisão importante sem apagar suas necessidades.");
  }
  if (wins.length === 0 && entry.score >= 4) {
    wins.push("Você registrou um momento positivo que pode sustentar dias mais difíceis.");
  }
  return wins.slice(0, 3);
}

function mostCommonTags(entries) {
  const counts = {};
  entries.slice(0, 8).forEach((entry) => {
    entry.tags.forEach((tag) => {
      counts[tag] = (counts[tag] || 0) + 1;
    });
  });
  return Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .map(([tag]) => tag);
}

function renderAll() {
  renderStats();
  renderAnalysis();
  renderTimeline();
  renderDashboard();
  renderGoals();
  renderChat();
  renderMemory();
  renderLearnedAboutYou();
  renderProactiveInsights();
  renderExperienceSuite();
  renderLumiCompanion();
  renderSmartNotifications();
  renderJourney();
  renderPremiumMatrix();
}

function renderStats() {
  const entries = state.entries;
  const avg = entries.length
    ? entries.reduce((total, entry) => total + entry.score, 0) / entries.length
    : 0;
  const latest = entries[0];
  const cards = [
    {
      label: "Sequencia de registros",
      value: `${calculateStreak()} dias`,
      detail: healthyStreakMessage(),
      accent: "blue",
    },
    {
      label: "Humor medio",
      value: moodFromScore(avg),
      detail: `${avg.toFixed(1)} de 5 nos registros`,
      accent: "green",
    },
    {
      label: "Dias registrados",
      value: uniqueDays(entries),
      detail: "Histórico preservado",
      accent: "lilac",
    },
    {
      label: "Insight da semana",
      value: latest ? latest.analysis.emotions[0].name : "Clareza",
      detail: latest ? latest.analysis.reflection : "Seu painel ganha vida com o primeiro registro.",
      accent: "gold",
    },
  ];

  $("#statGrid").innerHTML = cards
    .map(
      (card) => `
        <article class="stat-card" data-accent="${card.accent}">
          <span>${escapeHtml(card.label)}</span>
          <div>
            <strong>${escapeHtml(card.value)}</strong>
            <p>${escapeHtml(card.detail)}</p>
          </div>
        </article>
      `,
    )
    .join("");
}

function renderAnalysis() {
  const latest = state.entries[0];
  if (!latest) {
    $("#analysisGrid").innerHTML = emptyCard("Seu primeiro insight vai aparecer aqui.");
    return;
  }

  const analysis = latest.analysis;
  const emotionMarkup = `
    <div class="emotion-list">
      ${analysis.emotions
        .map(
          (emotion) => `
            <div class="emotion-row">
              <span>${escapeHtml(emotion.name)}</span>
              <div class="emotion-track">
                <div class="emotion-fill" style="width:${emotion.value}%"></div>
              </div>
              <strong>${emotion.value}%</strong>
            </div>
          `,
        )
        .join("")}
    </div>
  `;

  const cards = [
    ["Resumo inteligente", analysis.summary],
    ["Emocoes detectadas", emotionMarkup, true],
    ["Conquistas", analysis.wins],
    ["Desafios", analysis.challenges],
    ["Padrões", analysis.patterns],
    ["Reflexao", analysis.reflection],
    ["Sugestao para amanha", analysis.suggestion],
  ];

  $("#analysisGrid").innerHTML = cards
    .map(
      ([title, content, raw]) => `
        <article class="insight-card">
          <h4>${escapeHtml(title)}</h4>
          ${raw ? content : `<p>${escapeHtml(content)}</p>`}
        </article>
      `,
    )
    .join("");
}

function emptyCard(text) {
  return `<article class="insight-card"><h4>Comece hoje</h4><p>${escapeHtml(text)}</p></article>`;
}

function calculateStreak() {
  const days = new Set(state.entries.map((entry) => dateKey(entry.createdAt)));
  let streak = 0;
  const cursor = new Date();

  for (let i = 0; i < 365; i += 1) {
    const key = dateKey(cursor.toISOString());
    if (!days.has(key)) break;
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  return streak || (days.size ? 1 : 0);
}

function healthyStreakMessage() {
  if (!state.entries.length) return "Comece com uma frase simples";
  const lastEntry = state.entries[0];
  const daysSinceLast = Math.floor(daysBetween(lastEntry.createdAt, new Date()));
  if (daysSinceLast > 1) return "Tudo bem pausar. Vamos continuar de onde paramos?";
  const streak = calculateStreak();
  if (streak >= 7) return `Voce registrou ${streak} dias seguidos. Sem pressa, com constancia.`;
  return "Consistencia emocional, sem cobranca";
}

function uniqueDays(entries) {
  return new Set(entries.map((entry) => dateKey(entry.createdAt))).size;
}

function dateKey(value) {
  return new Date(value).toISOString().slice(0, 10);
}

function moodFromScore(score) {
  if (score >= 4.6) return "Elevado";
  if (score >= 3.7) return "Estavel";
  if (score >= 2.8) return "Oscilante";
  if (score > 0) return "Sensivel";
  return "Inicial";
}

function renderDashboard() {
  drawMoodChart();

  const avg = state.entries.length
    ? state.entries.reduce((total, entry) => total + entry.score, 0) / state.entries.length
    : 0;
  const ringValue = clamp(Math.round((avg / 5) * 100), 0, 100);
  $("#dominantMood").textContent = dominantMood();
  $("#moodRingValue").textContent = `${ringValue}%`;
  $("#moodRing").style.strokeDashoffset = String(302 - (302 * ringValue) / 100);

  const tagCounts = countTags();
  const habits = Object.entries(tagCounts).sort((a, b) => b[1] - a[1]).slice(0, 5);
  $("#habitBars").innerHTML = (habits.length ? habits : [["Reflexao", 1], ["Descanso", 1], ["Foco", 1]])
    .map(([tag, count]) => {
      const width = clamp(count * 22, 22, 100);
      return `
        <div class="habit-row">
          <span>${escapeHtml(tag)}</span>
          <div class="habit-track"><div class="habit-fill" style="width:${width}%"></div></div>
          <strong>${count}</strong>
        </div>
      `;
    })
    .join("");

  const consistency = clamp(calculateStreak() * 18, 20, 100);
  const clarity = clamp(Math.round(avg * 19), 20, 100);
  const progress = state.goals.length
    ? Math.round(state.goals.reduce((sum, goal) => sum + goalProgress(goal), 0) / state.goals.length)
    : 30;
  const rest = state.entries.some((entry) => hasTag(entry, "Saúde")) ? 72 : 46;

  $("#progressLanes").innerHTML = [
    ["Consistencia", consistency],
    ["Clareza emocional", clarity],
    ["Metas", progress],
    ["Recuperação", rest],
  ]
    .map(
      ([label, value]) => `
        <div class="lane-row">
          <span>${label}</span>
          <div class="lane-track"><div class="lane-fill" style="width:${value}%"></div></div>
          <strong>${value}%</strong>
        </div>
      `,
    )
    .join("");
}

function drawMoodChart() {
  const canvas = $("#moodChart");
  if (!canvas) return;
  const rect = canvas.getBoundingClientRect();
  const width = Math.max(rect.width, 320);
  const height = 320;
  const dpr = window.devicePixelRatio || 1;
  canvas.width = width * dpr;
  canvas.height = height * dpr;
  canvas.style.height = `${height}px`;

  const ctx = canvas.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, width, height);

  const padding = { top: 28, right: 22, bottom: 44, left: 42 };
  const data = [...state.entries]
    .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
    .slice(-8);
  const values = data.length ? data : defaultState().entries.slice(0, 5);

  ctx.strokeStyle = getCss("--line-strong");
  ctx.lineWidth = 1;
  ctx.font = "12px Inter, system-ui, sans-serif";
  ctx.fillStyle = getCss("--muted");

  for (let level = 1; level <= 5; level += 1) {
    const y = scaleY(level, height, padding);
    ctx.beginPath();
    ctx.moveTo(padding.left, y);
    ctx.lineTo(width - padding.right, y);
    ctx.stroke();
    ctx.fillText(String(level), 14, y + 4);
  }

  const points = values.map((entry, index) => {
    const x =
      padding.left +
      (index / Math.max(values.length - 1, 1)) * (width - padding.left - padding.right);
    const y = scaleY(entry.score, height, padding);
    return { x, y, entry };
  });

  const gradient = ctx.createLinearGradient(padding.left, 0, width - padding.right, 0);
  gradient.addColorStop(0, getCss("--blue"));
  gradient.addColorStop(0.55, getCss("--green"));
  gradient.addColorStop(1, getCss("--lilac"));

  ctx.beginPath();
  points.forEach((point, index) => {
    if (index === 0) ctx.moveTo(point.x, point.y);
    else {
      const previous = points[index - 1];
      const mid = (previous.x + point.x) / 2;
      ctx.bezierCurveTo(mid, previous.y, mid, point.y, point.x, point.y);
    }
  });
  ctx.strokeStyle = gradient;
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.lineTo(points.at(-1).x, height - padding.bottom);
  ctx.lineTo(points[0].x, height - padding.bottom);
  ctx.closePath();
  const fill = ctx.createLinearGradient(0, padding.top, 0, height - padding.bottom);
  fill.addColorStop(0, "rgba(91, 141, 239, 0.22)");
  fill.addColorStop(1, "rgba(123, 198, 164, 0.02)");
  ctx.fillStyle = fill;
  ctx.fill();

  points.forEach((point) => {
    ctx.beginPath();
    ctx.arc(point.x, point.y, 6, 0, Math.PI * 2);
    ctx.fillStyle = getCss("--panel");
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = gradient;
    ctx.stroke();
  });

  points.forEach((point) => {
    const label = new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "short" }).format(
      new Date(point.entry.createdAt),
    );
    ctx.fillStyle = getCss("--muted");
    ctx.fillText(label.replace(".", ""), point.x - 18, height - 16);
  });
}

function scaleY(value, height, padding) {
  return height - padding.bottom - ((value - 1) / 4) * (height - padding.top - padding.bottom);
}

function getCss(name) {
  return getComputedStyle(document.body).getPropertyValue(name).trim();
}

function countTags() {
  return state.entries.reduce((counts, entry) => {
    entry.tags.forEach((tag) => {
      counts[tag] = (counts[tag] || 0) + 1;
    });
    return counts;
  }, {});
}

function dominantMood() {
  const counts = state.entries.reduce((map, entry) => {
    map[entry.mood] = (map[entry.mood] || 0) + 1;
    return map;
  }, {});
  return Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0] || "Sereno";
}

function renderTimeline() {
  const now = new Date();
  const rangeDays = { day: 1, week: 7, month: 31, year: 365 }[state.filter] || 7;
  const entries = state.entries.filter((entry) => {
    const diff = (now - new Date(entry.createdAt)) / 86400000;
    return diff <= rangeDays;
  });
  const visibleEntries = entries.length ? entries : state.entries.slice(0, 4);

  $("#timelineList").innerHTML = visibleEntries
    .map(
      (entry) => `
      <article class="timeline-item">
        <span class="entry-dot" aria-hidden="true"></span>
        <div class="entry-date">${formatDate(entry.createdAt)}</div>
        <div class="entry-body">
          <h3>${escapeHtml(entry.analysis.emotions[0].name)} com ${escapeHtml(entry.mood.toLowerCase())}</h3>
          <p>${escapeHtml(entry.analysis.summary)}</p>
          <div class="entry-tags">
            ${entry.tags.map((tag) => `<span>${escapeHtml(tag)}</span>`).join("")}
            ${entry.attachments.map((item) => `<span>${escapeHtml(item)}</span>`).join("")}
          </div>
        </div>
        <span class="entry-mood">${escapeHtml(entry.mood)}</span>
      </article>
    `,
    )
    .join("");

  $$(".segmented button").forEach((button) => {
    button.classList.toggle("is-active", button.dataset.filter === state.filter);
    button.onclick = () => {
      state.filter = button.dataset.filter;
      saveState();
      renderTimeline();
    };
  });
}

function formatDate(value) {
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  })
    .format(new Date(value))
    .replace(".", "");
}

function bindChat() {
  const form = $("#chatForm");
  const input = $("#chatInput");
  const suggestions = $("#chatSuggestions");

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    await sendChatMessage(input, form);
  });

  suggestions?.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;
    input.value = button.textContent.trim();
    input.focus();
    form.requestSubmit();
  });
}

async function sendChatMessage(input, form) {
  const text = input.value.trim();
  if (!text || form.classList.contains("is-loading")) return;

  const history = chatHistoryForApi();
  const pendingId = uid();
  const submitButton = form.querySelector("button");

  state.chat.push({ role: "user", at: new Date().toISOString(), text });
  saveState();
  state.chat.push({
    id: pendingId,
    role: "ai",
    at: new Date().toISOString(),
    text: "Lumi esta pensando",
    pending: true,
  });

  input.value = "";
  input.disabled = true;
  submitButton.disabled = true;
  form.classList.add("is-loading");
  renderChat();

  try {
    if (window.location.protocol === "file:") {
      throw new Error("file-preview-mode");
    }

    const response = await fetch("/api/ai/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        message: text,
        history,
        userContext: chatUserContext(),
      }),
    });

    if (!response.ok) throw new Error("AI request failed");
    const data = await response.json();
    updatePendingChatMessage(pendingId, data.reply || makeChatReply(text));
  } catch (error) {
    console.warn("AI chat fallback", error);
    const reply =
      error?.message === "file-preview-mode"
        ? "Para conversar com a IA real, abra a previa pelo servidor local: http://localhost:3001/dashboard. Quando o app e aberto como arquivo, a tela aparece, mas a API do ChatGPT nao fica disponivel."
        : `Tive uma pequena dificuldade para conectar agora. Enquanto isso: ${makeChatReply(text)}`;
    updatePendingChatMessage(pendingId, reply);
  } finally {
    input.disabled = false;
    submitButton.disabled = false;
    form.classList.remove("is-loading");
    saveState();
    renderChat();
    renderMemory();
  }
}

function updatePendingChatMessage(id, text) {
  const message = state.chat.find((item) => item.id === id);
  if (message) {
    message.text = text;
    message.pending = false;
    message.at = new Date().toISOString();
    return;
  }

  state.chat.push({ role: "ai", at: new Date().toISOString(), text });
}

function chatHistoryForApi() {
  return state.chat
    .filter((message) => !message.pending)
    .slice(-10)
    .map((message) => ({
      role: message.role === "ai" ? "assistant" : "user",
      content: message.text,
    }));
}

function chatUserContext() {
  return {
    userId: currentAppUserId(),
    name: currentAppUserName(),
    currentMood: selectedMood?.mood,
    recentEntries: state.entries.slice(0, 5).map((entry) => entry.text),
    activeGoals: state.goals
      .filter((goal) => goalProgress(goal) < 100)
      .slice(0, 5)
      .map((goal) => goal.title),
  };
}

function renderChat() {
  const stream = $("#chatStream");
  stream.innerHTML = state.chat
    .map(
      (message) => `
        <div class="message ${message.role} ${message.pending ? "is-loading" : ""}">
          <span class="chat-time">${message.role === "ai" ? "Meu Diário IA" : "Você"} · ${formatTime(message.at)}</span>
          <p>${escapeHtml(message.text)}</p>
        </div>
      `,
    )
    .join("");
  stream.scrollTop = stream.scrollHeight;
}

function makeChatReply(text) {
  const normalized = cleanText(text);
  const latest = state.entries[0];

  if (/(memoria|lembra|evolucao|aprendeu|padrao|historico)/.test(normalized)) {
    const facts = learnedFacts();
    return `${contextualMemoryHeadline()} Também aprendi que seu melhor período tende a ser ${facts[0].value.toLowerCase()}, seus gatilhos principais envolvem ${facts[1].value.toLowerCase()} e ${facts[3].value.toLowerCase()} costuma reduzir ansiedade.`;
  }
  if (/(decidir|decisao|escolher)/.test(normalized)) {
    return "Vamos reduzir a decisão: qual opção protege melhor sua energia, seus valores e seu futuro de 30 dias? Escreva duas consequências boas e duas consequências custosas de cada caminho.";
  }
  if (/(ansiedade|ansioso|preocupado|medo)/.test(normalized)) {
    return "Faz sentido seu corpo tentar antecipar riscos. Agora separe em três linhas: fato verificável, história que sua mente contou e uma ação pequena que devolve controle.";
  }
  if (/(meta|objetivo|habito|rotina)/.test(normalized)) {
    return "Uma boa meta precisa ser pequena o bastante para repetir. Escolha uma ação de 10 minutos, um horário e um indicador simples. Depois medimos consistência, não perfeição.";
  }
  if (latest) {
    return `Pelo seu último registro, o tema mais forte foi ${latest.analysis.emotions[0].name.toLowerCase()}. Eu começaria por esta pergunta: ${latest.analysis.reflection}`;
  }
  return "Estou com você. Conte o que está mais alto na sua mente agora, e eu ajudo a organizar sem julgamento.";
}

function formatTime(value) {
  return new Intl.DateTimeFormat("pt-BR", { hour: "2-digit", minute: "2-digit" }).format(
    new Date(value),
  );
}

function renderMemory() {
  const latest = state.entries[0];
  const tags = mostCommonTags(state.entries);
  const memories = [
    latest ? `Ultima emocao dominante: ${latest.analysis.emotions[0].name}.` : "Aguardando primeiro registro.",
    tags[0] ? `Tema recorrente: ${tags[0]}.` : "Sem tema recorrente ainda.",
    `${calculateStreak()} dia(s) de sequencia ativa.`,
  ];

  $("#memoryList").innerHTML = memories
    .map((item) => `<div class="memory-item">${escapeHtml(item)}</div>`)
    .join("");
}

function renderLearnedAboutYou() {
  const hero = $("#learnedHero");
  const grid = $("#learnedGrid");
  const flow = $("#mentorFlow");
  if (!hero || !grid || !flow) return;

  const facts = learnedFacts();
  const balance = lifeBalanceScore();
  const strongest = facts.find((fact) => fact.kind === "developed")?.value || "autoconhecimento";
  const neglected = facts.find((fact) => fact.kind === "neglected")?.value || "nenhuma área crítica";

  hero.innerHTML = `
    <div>
      <span class="eyebrow">Memória contextual avançada</span>
      <h3>${escapeHtml(contextualMemoryHeadline())}</h3>
      <p>A IA cruza registros antigos, metas, emoções e áreas da vida para criar uma leitura contínua, não apenas uma análise isolada do dia.</p>
    </div>
    <div class="balance-dial" aria-label="Equilíbrio geral da vida">
      <strong>${balance}%</strong>
      <span>equilíbrio geral</span>
    </div>
  `;

  grid.innerHTML = facts
    .map(
      (fact) => `
        <article class="learned-card">
          <span>${escapeHtml(fact.label)}</span>
          <strong>${escapeHtml(fact.value)}</strong>
          <p>${escapeHtml(fact.detail)}</p>
        </article>
      `,
    )
    .join("");

  flow.innerHTML = [
    ["Registros", "Entradas alimentam memória, emoções e padrões."],
    ["Insights", "A IA detecta evolução, gatilhos e microvitórias."],
    ["Recomendações", "Sugestões mudam conforme humor, metas e histórico."],
    ["Evolução", `Foco forte: ${strongest}. Atenção pendente: ${neglected}.`],
    ["Relatórios", "Semanal, mensal e anual viram uma narrativa editorial."],
  ]
    .map(
      ([title, text]) => `
        <div class="flow-step">
          <strong>${escapeHtml(title)}</strong>
          <span>${escapeHtml(text)}</span>
        </div>
      `,
    )
    .join("");
}

function renderProactiveInsights() {
  const insights = proactiveInsightItems();
  const home = $("#homeProactiveInsights");
  const list = $("#proactiveInsights");

  if (home) {
    home.innerHTML = insights
      .slice(0, 3)
      .map((item) => `<article><span>${escapeHtml(item.label)}</span><strong>${escapeHtml(item.text)}</strong></article>`)
      .join("");
  }

  if (list) {
    list.innerHTML = insights
      .map(
        (item) => `
          <div class="proactive-item">
            <span>${escapeHtml(item.label)}</span>
            <p>${escapeHtml(item.text)}</p>
          </div>
        `,
      )
      .join("");
  }

  const coreTitle = $("#aiCoreTitle");
  const coreSummary = $("#aiCoreSummary");
  if (coreTitle && coreSummary) {
    coreTitle.textContent = contextualMemoryHeadline();
    coreSummary.textContent = insights[0]?.text || "A IA transforma registros em recomendações, metas, evolução e relatórios.";
  }
}

function renderLumiCompanion() {
  const message = $("#lumiMessage");
  const submessage = $("#lumiSubmessage");
  if (!message || !submessage) return;

  const latest = state.entries[0];
  const completedGoal = state.goals.some((goal) => goalProgress(goal) === 100);
  const hour = new Date().getHours();
  const daysSinceLast = latest ? Math.floor(daysBetween(latest.createdAt, new Date())) : 99;

  if (hour >= 23 || hour < 6) {
    message.textContent = "Lumi esta em modo descanso, mas deixou seu espaco pronto.";
    submessage.textContent = "Um registro curto amanha ja pode reacender o fio da sua jornada.";
    return;
  }

  if (completedGoal) {
    message.textContent = "Lumi percebeu uma meta concluida e esta celebrando com voce.";
    submessage.textContent = "Conquistas pequenas tambem merecem memoria, porque mostram caminho.";
    return;
  }

  if (daysSinceLast > 2) {
    message.textContent = "Senti sua falta por aqui. Quer registrar so uma frase hoje?";
    submessage.textContent = "Tudo bem pausar. O importante e continuar sem culpa.";
    return;
  }

  if (selectedMood.mood === "Ansioso") {
    message.textContent = "Hoje pode ser um bom dia para cuidar de voce com calma.";
    submessage.textContent = "Lumi sugere transformar a preocupacao em um proximo passo pequeno.";
    return;
  }

  if (selectedMood.mood === "Motivado") {
    message.textContent = "Voce esta construindo clareza aos poucos.";
    submessage.textContent = "Use essa energia para escolher uma acao realista, nao uma lista enorme.";
    return;
  }

  message.textContent = "Lumi esta acompanhando sua jornada com atencao.";
  submessage.textContent = "Cada registro alimenta memoria, relatorios, metas e perguntas melhores.";
}

function lumiEntryCelebration() {
  if (selectedMood.mood === "Ansioso") return "Registro salvo. Lumi vai te ajudar a transformar isso em clareza.";
  if (selectedMood.mood === "Motivado") return "Registro salvo. Lumi percebeu energia para progresso.";
  if (selectedMood.mood === "Cansado") return "Registro salvo. Lumi guardou esse sinal de energia para cuidar do seu ritmo.";
  return "Registro salvo. A IA esta refinando os insights com mais contexto.";
}

function renderSmartNotifications() {
  const target = $("#smartNotifications");
  if (!target) return;
  target.innerHTML = smartNotificationItems()
    .map(
      (item) => `
        <article class="notification-card">
          <span>${escapeHtml(item.label)}</span>
          <strong>${escapeHtml(item.text)}</strong>
        </article>
      `,
    )
    .join("");
}

function smartNotificationItems() {
  const latest = state.entries[0];
  const daysSinceLast = latest ? Math.floor(daysBetween(latest.createdAt, new Date())) : 99;
  const unlocked = unlockedInsightItems().find((item) => item.unlocked);
  const bestWindow = productivityWindow().toLowerCase();
  const items = [];

  if (daysSinceLast > 2) {
    items.push({
      label: "Convite gentil",
      text: "Lumi sentiu sua falta. Que tal registrar apenas uma frase?",
    });
  } else {
    items.push({
      label: "Ritmo pessoal",
      text: `Voce costuma se sentir melhor quando escreve pela ${bestWindow}. Quer registrar como foi hoje?`,
    });
  }

  items.push({
    label: "Pergunta pronta",
    text: "Sua IA preparou uma pergunta para te ajudar a fechar o dia.",
  });

  items.push(
    unlocked
      ? { label: "Novo desbloqueio", text: unlocked.title }
      : { label: "Relatorio", text: "Seu relatorio semanal fica mais preciso a cada novo registro." },
  );

  return items.slice(0, 3);
}

function renderJourney() {
  const hero = $("#journeyHero");
  const rail = $("#journeyRail");
  const unlock = $("#unlockGrid");
  if (!hero || !rail || !unlock) return;

  const chapters = journeyChapters();
  const first = chapters[0];
  const latest = chapters.at(-1);

  hero.innerHTML = `
    <div>
      <span class="eyebrow">Narrativa pessoal</span>
      <h3>${escapeHtml(latest?.title || "Comecando a me entender")}</h3>
      <p>${escapeHtml(latest?.description || "A IA transforma registros em capitulos de vida conforme sua jornada ganha contexto.")}</p>
    </div>
    <div class="journey-book">
      <span>Capitulo ${chapters.length}</span>
      <strong>${escapeHtml(first?.period || "Hoje")}</strong>
    </div>
  `;

  rail.innerHTML = chapters
    .map(
      (chapter, index) => `
        <article class="journey-chapter-card">
          <span>Capitulo ${index + 1} - ${escapeHtml(chapter.period)}</span>
          <h3>${escapeHtml(chapter.title)}</h3>
          <p>${escapeHtml(chapter.description)}</p>
          <small>${escapeHtml(chapter.highlight)}</small>
        </article>
      `,
    )
    .join("");

  unlock.innerHTML = unlockedInsightItems()
    .map(
      (item) => `
        <article class="unlock-card ${item.unlocked ? "is-unlocked" : ""}">
          <span>${escapeHtml(item.threshold)}</span>
          <strong>${escapeHtml(item.title)}</strong>
          <p>${escapeHtml(item.text)}</p>
        </article>
      `,
    )
    .join("");
}

function journeyChapters() {
  const ordered = [...state.entries].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
  if (!ordered.length) {
    return [
      {
        title: "Comecando a me entender",
        period: "Primeiro registro",
        description: "Seu primeiro capitulo aparece quando voce salvar um registro.",
        highlight: "A jornada comeca pequena.",
      },
    ];
  }

  const titles = [
    "Comecando a me entender",
    "Organizando minha rotina",
    "Reconstruindo minha confianca",
    "Evoluindo com mais clareza",
  ];
  const chapterCount = Math.min(4, Math.max(1, ordered.length));
  const size = Math.ceil(ordered.length / chapterCount);

  return Array.from({ length: chapterCount }, (_, index) => {
    const group = ordered.slice(index * size, index * size + size);
    const anchor = group.at(-1) || ordered.at(-1);
    const area = anchor?.analysis?.area || detectLifeArea(anchor);
    const mood = anchor?.analysis?.emotions?.[0]?.name || anchor?.mood || "Clareza";
    return {
      title: titles[index] || `Capitulo ${index + 1}`,
      period: group[0] && group.at(-1) ? `${formatDate(group[0].createdAt)} - ${formatDate(group.at(-1).createdAt)}` : "Agora",
      description: `Neste periodo, ${area.toLowerCase()} apareceu como tema central e ${mood.toLowerCase()} ganhou mais linguagem.`,
      highlight: anchor?.analysis?.reflection || "A IA vai destacar aprendizados importantes aqui.",
    };
  });
}

function unlockedInsightItems() {
  const days = uniqueDays(state.entries);
  return [
    {
      threshold: "7 dias",
      title: "Seu primeiro relatorio semanal foi liberado.",
      text: "A IA ja consegue observar sinais iniciais de ritmo, humor e temas recorrentes.",
      unlocked: days >= 7,
    },
    {
      threshold: "30 dias",
      title: "Seu mapa emocional foi criado.",
      text: "Com mais registros, o app passa a identificar ciclos e areas negligenciadas.",
      unlocked: days >= 30,
    },
    {
      threshold: "90 dias",
      title: "Sua evolucao trimestral esta pronta.",
      text: "A IA compara fases e mostra mudancas que talvez voce nao tenha percebido.",
      unlocked: days >= 90,
    },
    {
      threshold: "1 ano",
      title: "Sua jornada anual foi criada.",
      text: "Sua historia vira um relatorio editorial com capitulos, conquistas e padroes.",
      unlocked: days >= 365,
    },
  ];
}

async function refreshAIInsights(force = false) {
  const lastUpdate = state.aiInsightsAt ? new Date(state.aiInsightsAt).getTime() : 0;
  const isFresh = Date.now() - lastUpdate < 1000 * 60 * 8;
  if (!force && isFresh) return;

  try {
    const response = await fetch("/api/ai/insights", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userId: currentAppUserId(),
        recentEntries: state.entries.slice(0, 12).map((entry) => entry.text),
        emotionsHistory: state.entries.slice(0, 20).map((entry) => ({
          date: entry.createdAt,
          emotion: entry.analysis.emotions[0]?.name || entry.mood,
          intensity: entry.analysis.emotions[0]?.value || entry.score * 20,
        })),
        goals: state.goals.map((goal) => goal.title),
      }),
    });

    if (!response.ok) throw new Error("AI insights failed");
    const data = await response.json();
    const mapped = [
      ...(Array.isArray(data.insights) ? data.insights.map((text) => ({ label: "Insight", text })) : []),
      ...(Array.isArray(data.warnings) ? data.warnings.map((text) => ({ label: "Cuidado", text })) : []),
      ...(Array.isArray(data.opportunities) ? data.opportunities.map((text) => ({ label: "Oportunidade", text })) : []),
    ].filter((item) => item.text);

    if (mapped.length) {
      state.aiInsights = mapped.slice(0, 5);
      state.aiInsightsAt = new Date().toISOString();
      saveState();
      renderProactiveInsights();
      renderExperienceSuite();
    }
  } catch (error) {
    console.warn("AI insights fallback", error);
  }
}

function learnedFacts() {
  const bestHour = productivityWindow();
  const triggers = emotionalTriggers();
  const happy = happinessActivities();
  const reducers = anxietyReducers();
  const areas = lifeAreaCounts();
  const sortedAreas = Object.entries(areas).sort((a, b) => b[1] - a[1]);
  const developed = sortedAreas[0]?.[0] || "Autoconhecimento";
  const neglected = lifeAreas().find(({ area }) => !areas[area])?.area || sortedAreas.at(-1)?.[0] || "Equilíbrio";

  return [
    {
      kind: "productivity",
      label: "Horário de maior produtividade",
      value: bestHour,
      detail: "A IA cruza registros positivos, foco e conclusão de tarefas para estimar seu melhor período.",
    },
    {
      kind: "triggers",
      label: "Principais gatilhos emocionais",
      value: triggers.join(", "),
      detail: "Temas que aparecem próximos de ansiedade, frustração ou queda de energia.",
    },
    {
      kind: "happiness",
      label: "Atividades que aumentam felicidade",
      value: happy.join(", "),
      detail: "Padrões associados a humor alto, gratidão e sensação de leveza.",
    },
    {
      kind: "anxiety",
      label: "Hábitos que reduzem ansiedade",
      value: reducers.join(", "),
      detail: "Comportamentos que aparecem junto de mais clareza e recuperação emocional.",
    },
    {
      kind: "developed",
      label: "Áreas mais desenvolvidas",
      value: developed,
      detail: "Categoria com maior atenção registrada e mais sinais de evolução.",
    },
    {
      kind: "neglected",
      label: "Áreas negligenciadas",
      value: neglected,
      detail: "Espaço que pode receber um gesto pequeno de cuidado nos próximos dias.",
    },
  ];
}

function bindExperiences() {
  $("#saveFutureLetter").addEventListener("click", () => {
    const textarea = $("#futureLetterText");
    const text = textarea.value.trim();
    if (!text) {
      showToast("Escreva uma carta antes de guardar.");
      textarea.focus();
      return;
    }

    const months = Number($("#futureLetterDelay").value);
    state.futureLetters.unshift({
      id: uid(),
      createdAt: new Date().toISOString(),
      openAt: addMonths(new Date(), months).toISOString(),
      text,
    });
    textarea.value = "";
    saveState();
    renderExperienceSuite();
    showToast("Carta guardada. Ela ficará bloqueada até a data escolhida.");
  });

  $("#reflectionTime").addEventListener("change", (event) => {
    state.reflectionTime = event.target.value;
    saveState();
    renderNightQuestions();
  });

  $("#startNightReflection").addEventListener("click", () => {
    const textarea = $("#journalText");
    const questions = nightReflectionQuestions().map((item) => `\n\n${item}`).join("");
    textarea.value = `${textarea.value}${questions}`.trim();
    $("#draftStatus").textContent = "Rascunho salvo";
    switchView("home");
    textarea.focus();
  });

  $("#exportPremiumReport").addEventListener("click", () => {
    showToast("Revista premium pronta para exportação.");
    window.print();
  });
}

function renderExperienceSuite() {
  renderLongMemory();
  renderSmartMemories();
  renderGratitudeVault();
  renderFutureLetters();
  renderLifeMap();
  renderEvolutionTree();
  renderBurnoutPanel();
  renderAchievements();
  renderNightQuestions();
  renderReports();
  renderLumiCompanion();
  renderSmartNotifications();
  renderJourney();
}

function renderLongMemory() {
  const panel = $("#longMemoryPanel");
  if (!panel) return;
  const latest = state.entries[0];
  const older = state.entries.find((entry) => daysBetween(entry.createdAt, new Date()) >= 90);
  const olderArea = older ? older.analysis.area || detectLifeArea(older) : "";
  const sameArea = older && latest && detectLifeArea(latest) === olderArea;
  const memoryText = older
    ? sameArea
      ? `Percebo que esta situação conversa com algo que você registrou ${relativeTime(older.createdAt)} em ${olderArea.toLowerCase()}. Antes havia mais tensão; hoje aparece mais repertório para agir.`
      : `${relativeTime(older.createdAt)}, você escreveu sobre ${olderArea.toLowerCase()}. Hoje a IA consegue ligar esse ponto à sua evolução atual e mostrar que alguns desafios já foram atravessados.`
    : "A cada registro, sua IA constrói contexto para comparar semanas, meses e anos da sua jornada.";

  panel.innerHTML = `
    <div>
      <span class="eyebrow">Sinal de continuidade</span>
      <h3>${escapeHtml(memoryText)}</h3>
      <p>Esse tipo de memória ajuda o diário a parecer um mentor que realmente esteve presente ao longo do tempo.</p>
    </div>
    <div class="memory-orbit" aria-hidden="true">
      <span></span><span></span><span></span>
    </div>
  `;
}

function renderSmartMemories() {
  const list = $("#smartMemoryList");
  if (!list) return;
  const tagCounts = countTags();
  const topTag = Object.entries(tagCounts).sort((a, b) => b[1] - a[1])[0];
  const yearMemory = closestEntryByDays(365);
  const olderWin = state.entries.find((entry) => daysBetween(entry.createdAt, new Date()) > 30 && entry.analysis.microWins?.length);
  const memories = [
    yearMemory
      ? `Hoje faz quase 1 ano que você escreveu sobre ${yearMemory.analysis.area.toLowerCase()}. Essa promessa ainda aparece na sua evolução.`
      : "Quando houver registros antigos, a IA trará aniversários emocionais importantes.",
    topTag ? `Este tema apareceu ${topTag[1]} vezes: ${topTag[0]}. Vale observar o que ele pede de você.` : "Seus temas recorrentes aparecerão aqui.",
    olderWin
      ? `Você já comemorou algo parecido antes: ${olderWin.analysis.microWins[0]}`
      : "Conquistas semelhantes serão resgatadas automaticamente.",
  ];

  list.innerHTML = memories.map((item) => `<div class="memory-item">${escapeHtml(item)}</div>`).join("");
}

function renderGratitudeVault() {
  const vault = $("#gratitudeVault");
  if (!vault) return;
  const items = gratitudeVaultItems();
  $("#vaultCount").textContent = `${items.length} itens`;
  vault.innerHTML = items
    .map(
      (item) => `
        <article class="vault-item">
          <span>${escapeHtml(item.type)}</span>
          <strong>${escapeHtml(item.text)}</strong>
          <small>${escapeHtml(formatDate(item.date))}</small>
        </article>
      `,
    )
    .join("");
}

function renderFutureLetters() {
  const target = $("#futureLetters");
  if (!target) return;
  const now = new Date();
  target.innerHTML = state.futureLetters
    .map((letter) => {
      const openAt = new Date(letter.openAt);
      const locked = openAt > now;
      return `
        <article class="future-letter ${locked ? "is-locked" : "is-open"}">
          <div>
            <span class="eyebrow">${locked ? "Bloqueada" : "Aberta"}</span>
            <h4>${locked ? `Abre em ${formatDate(letter.openAt)}` : "Mensagem do seu eu anterior"}</h4>
          </div>
          <p>${escapeHtml(locked ? "Esta carta permanece preservada até a data escolhida." : letter.text)}</p>
        </article>
      `;
    })
    .join("");
}

function renderLifeMap() {
  const target = $("#lifeMap");
  if (!target) return;
  const counts = lifeAreaCounts();
  const total = Math.max(Object.values(counts).reduce((sum, value) => sum + value, 0), 1);
  target.innerHTML = lifeAreas()
    .map(({ area, icon }) => {
      const count = counts[area] || 0;
      const value = Math.round((count / total) * 100);
      return `
        <div class="life-area">
          <span>${icon} ${escapeHtml(area)}</span>
          <div class="life-track"><div style="width:${Math.max(value, count ? 12 : 4)}%"></div></div>
          <strong>${value}%</strong>
        </div>
      `;
    })
    .join("");
}

function renderEvolutionTree() {
  const progress = evolutionProgress();
  const stages = [
    ["🌱", "Início", 0],
    ["🌿", "Crescimento", 30],
    ["🌳", "Evolução", 62],
    ["🌲", "Maestria", 88],
  ];
  const current = stages.filter(([, , min]) => progress >= min).at(-1) || stages[0];
  $("#treeStage").textContent = current[1];
  $("#treeProgress").textContent = `${progress}%`;
  $("#evolutionTree").innerHTML = `
    <div class="tree-crown" style="transform:scale(${0.72 + progress / 260})"></div>
    <div class="tree-trunk"></div>
    <div class="tree-ground"></div>
  `;
  $("#treeStageList").innerHTML = stages
    .map(
      ([icon, label, min]) => `
        <span class="${progress >= min ? "is-active" : ""}">${icon} ${label}</span>
      `,
    )
    .join("");
}

function renderBurnoutPanel() {
  const panel = $("#burnoutPanel");
  if (!panel) return;
  const signal = burnoutSignal();
  panel.innerHTML = `
    <div>
      <span class="eyebrow">Sistema anti-burnout</span>
      <h3>${escapeHtml(signal.title)}</h3>
      <p>${escapeHtml(signal.text)}</p>
    </div>
    <span class="burnout-score ${signal.level}">${escapeHtml(signal.label)}</span>
  `;
}

function renderAchievements() {
  const target = $("#achievementList");
  if (!target) return;
  const wins = achievementItems();
  target.innerHTML = wins
    .map((item) => `<div class="achievement-item"><svg aria-hidden="true"><use href="#icon-check"></use></svg><span>${escapeHtml(item)}</span></div>`)
    .join("");
}

function renderNightQuestions() {
  const timeInput = $("#reflectionTime");
  if (!timeInput) return;
  timeInput.value = state.reflectionTime || "21:30";
  $("#nightQuestions").innerHTML = nightReflectionQuestions()
    .map((question) => `<button type="button">${escapeHtml(question)}</button>`)
    .join("");
  $$("#nightQuestions button").forEach((button) => {
    button.addEventListener("click", () => {
      $("#journalText").value = `${$("#journalText").value}\n\n${button.textContent}`.trim();
      $("#draftStatus").textContent = "Rascunho salvo";
      switchView("home");
      $("#journalText").focus();
    });
  });
}

function renderReports() {
  const weekly = $("#weeklyMagazine");
  const monthly = $("#monthlyMagazine");
  const annual = $("#annualReport");
  if (!weekly || !monthly || !annual) return;
  const recent = state.entries.filter((entry) => daysBetween(entry.createdAt, new Date()) <= 7);
  const monthEntries = state.entries.filter((entry) => daysBetween(entry.createdAt, new Date()) <= 31);
  const wins = achievementItems();
  const tag = mostCommonTags(state.entries)[0] || "clareza";

  weekly.innerHTML = `
    <article class="magazine-cover">
      <span class="eyebrow">Sua semana ficou pronta.</span>
      <h3>Uma semana de ${escapeHtml(dominantMood().toLowerCase())}, ${escapeHtml(tag.toLowerCase())} e pequenos ajustes.</h3>
      <p>${escapeHtml(recent[0]?.analysis.summary || "Sua revista semanal será preenchida conforme novos registros aparecem.")}</p>
    </article>
    <div class="magazine-grid">
      ${reportCard("Conquistas", wins.slice(0, 3))}
      ${reportCard("Desafios", state.entries.slice(0, 3).map((entry) => entry.analysis.challenges))}
      ${reportCard("Lições aprendidas", state.entries.slice(0, 3).map((entry) => entry.analysis.reflection))}
      ${reportCard("Recomendações da IA", state.entries.slice(0, 3).map((entry) => entry.analysis.suggestion))}
      ${reportCard("Frase do periodo", [weeklyPhrase()])}
      ${reportCard("Proxima acao sugerida", [nextActionSuggestion()])}
    </div>
  `;

  monthly.innerHTML = `
    <article class="magazine-cover monthly">
      <span class="eyebrow">Relatório mensal</span>
      <h3>${escapeHtml(monthlyHeadline(monthEntries))}</h3>
      <p>${escapeHtml(monthlyNarrative(monthEntries))}</p>
    </article>
    <div class="magazine-grid">
      ${reportCard("Evolução emocional", monthlyEmotionLines(monthEntries))}
      ${reportCard("Padrões detectados", proactiveInsightItems().map((item) => item.text))}
      ${reportCard("Equilíbrio da vida", lifeAreas().map(({ area }) => `${area}: ${lifeAreaCounts()[area] || 0} registro(s)`))}
      ${reportCard("Recomendações personalizadas", learnedFacts().slice(0, 4).map((fact) => `${fact.label}: ${fact.value}`))}
    </div>
  `;

  annual.innerHTML = `
    <section class="annual-card">
      <span class="eyebrow">Relatório anual</span>
      <h3>Carta da IA para você</h3>
      <p>${escapeHtml(annualLetter())}</p>
      <div class="annual-stats">
        <span>${state.entries.length}<small>registros</small></span>
        <span>${uniqueDays(state.entries)}<small>dias</small></span>
        <span>${state.goals.length}<small>objetivos</small></span>
        <span>${gratitudeVaultItems().length}<small>conquistas</small></span>
      </div>
    </section>
  `;
}

function monthlyHeadline(entries) {
  const count = entries.length;
  const mood = dominantMood().toLowerCase();
  const area = Object.entries(lifeAreaCounts()).sort((a, b) => b[1] - a[1])[0]?.[0] || "autoconhecimento";
  return `${count} registros revelam um mês de ${mood}, foco em ${area.toLowerCase()} e evolução acumulada.`;
}

function monthlyNarrative(entries) {
  if (!entries.length) {
    return "Seu relatório mensal ganha profundidade conforme novos registros são escritos.";
  }
  const first = entries.at(-1);
  const last = entries[0];
  const delta = last.score - first.score;
  const movement = delta >= 0 ? "mais estabilidade emocional" : "sinais de maior sensibilidade";
  return `Comparando o começo e o fim do período, a IA percebe ${movement}. O principal convite é proteger o que funcionou e reduzir atrito nos gatilhos recorrentes.`;
}

function monthlyEmotionLines(entries) {
  if (!entries.length) return ["Aguardando registros suficientes para análise mensal."];
  const avg = averageScore(entries).toFixed(1);
  const topEmotion = entries[0]?.analysis.emotions[0]?.name || "Clareza";
  return [
    `Humor médio do período: ${avg} de 5.`,
    `Emoção mais recente em destaque: ${topEmotion}.`,
    `Consistência atual: ${calculateStreak()} dia(s).`,
    `Equilíbrio geral estimado: ${lifeBalanceScore()}%.`,
  ];
}

function weeklyPhrase() {
  const mood = dominantMood().toLowerCase();
  const action = nextActionSuggestion().toLowerCase();
  return `Esta semana mostrou que ${mood} tambem pode virar direcao quando voce escolhe ${action}`;
}

function nextActionSuggestion() {
  const latest = state.entries[0];
  if (latest?.analysis?.suggestion) return latest.analysis.suggestion;
  const reducer = anxietyReducers()[0] || "uma pausa consciente";
  return `Fazer ${reducer} por 10 minutos e registrar como isso afetou sua energia.`;
}

function reportCard(title, items) {
  const cleanItems = items.filter(Boolean);
  return `
    <article class="report-card">
      <h4>${escapeHtml(title)}</h4>
      <ul>${cleanItems.slice(0, 4).map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>
    </article>
  `;
}

function productivityWindow() {
  const buckets = {
    Manhã: [5, 11, 0],
    Tarde: [12, 17, 0],
    Noite: [18, 23, 0],
  };

  state.entries.forEach((entry) => {
    const hour = new Date(entry.createdAt).getHours();
    Object.entries(buckets).forEach(([, bucket]) => {
      if (hour >= bucket[0] && hour <= bucket[1]) bucket[2] += entry.score;
    });
  });

  return Object.entries(buckets).sort((a, b) => b[1][2] - a[1][2])[0]?.[0] || "Manhã";
}

function emotionalTriggers() {
  const triggerMap = {};
  state.entries
    .filter((entry) => entry.score <= 2 || ["Ansioso", "Triste", "Frustrado", "Cansado"].includes(entry.mood))
    .forEach((entry) => {
      const area = normalizeLifeArea(entry.analysis.area || detectLifeArea(entry));
      triggerMap[area] = (triggerMap[area] || 0) + 1;
      entry.tags.forEach((tag) => {
        triggerMap[tag] = (triggerMap[tag] || 0) + 1;
      });
    });

  const triggers = Object.entries(triggerMap).sort((a, b) => b[1] - a[1]).map(([label]) => label);
  return triggers.length ? triggers.slice(0, 3) : ["Sobrecarga", "Pressa", "Cobrança interna"];
}

function happinessActivities() {
  const candidates = [];
  state.entries
    .filter((entry) => entry.score >= 4)
    .forEach((entry) => {
      const text = cleanText(entry.text);
      if (/(familia|amigo|jantar|conversa)/.test(text)) candidates.push("conexões próximas");
      if (/(caminhei|caminhada|corpo|saude|descanso)/.test(text)) candidates.push("cuidado físico");
      if (/(estudei|aprendi|li|curso)/.test(text)) candidates.push("aprendizado");
      if (/(terminei|entrega|trabalho|foco)/.test(text)) candidates.push("progresso no trabalho");
      if (/(gratidao|grato|presente)/.test(text)) candidates.push("prática de gratidão");
    });
  return [...new Set(candidates)].slice(0, 3).length
    ? [...new Set(candidates)].slice(0, 3)
    : ["pausas conscientes", "presença", "pequenas vitórias"];
}

function anxietyReducers() {
  const reducers = [];
  state.entries.forEach((entry) => {
    const text = cleanText(entry.text);
    if (/(respirei|respirar|pausa|parei)/.test(text)) reducers.push("pausas e respiração");
    if (/(terapia|conversei|pedi ajuda)/.test(text)) reducers.push("conversas seguras");
    if (/(organizei|planejei|clareza|decidi)/.test(text)) reducers.push("organização do próximo passo");
    if (/(descanso|sono|caminhei|alongamento)/.test(text)) reducers.push("recuperação física");
  });
  return [...new Set(reducers)].slice(0, 3).length
    ? [...new Set(reducers)].slice(0, 3)
    : ["respiração", "limites claros", "escrita guiada"];
}

function contextualMemoryHeadline() {
  const first = [...state.entries].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))[0];
  const latest = state.entries[0];
  const repeated = repeatedChallenge();

  if (repeated) {
    return `Esse desafio já apareceu antes em ${repeated.when}, e você construiu repertório para atravessá-lo.`;
  }
  if (first && latest && first.id !== latest.id) {
    return `Percebo evolução desde seus primeiros registros: hoje há mais linguagem emocional e escolhas mais claras.`;
  }
  return "A IA está formando uma memória permanente para acompanhar sua vida com mais precisão.";
}

function repeatedChallenge() {
  const latest = state.entries[0];
  if (!latest) return null;
  const latestArea = normalizeLifeArea(latest.analysis.area || detectLifeArea(latest));
  const older = state.entries.find((entry, index) => {
    if (index === 0) return false;
    return normalizeLifeArea(entry.analysis.area || detectLifeArea(entry)) === latestArea && daysBetween(entry.createdAt, latest.createdAt) > 21;
  });
  return older ? { entry: older, when: relativeTime(older.createdAt) } : null;
}

function proactiveInsightItems() {
  const aiInsights = Array.isArray(state.aiInsights)
    ? state.aiInsights.filter((item) => item && item.label && item.text)
    : [];
  const recent = state.entries.filter((entry) => daysBetween(entry.createdAt, new Date()) <= 7);
  const previous = state.entries.filter((entry) => {
    const days = daysBetween(entry.createdAt, new Date());
    return days > 7 && days <= 37;
  });
  const recentAvg = averageScore(recent);
  const previousAvg = averageScore(previous);
  const movement = recentAvg >= previousAvg ? "mais altos" : "mais sensíveis";
  const activity = happinessActivities()[0];
  const anxietyRecent = emotionAverage("Ansiedade", recent);
  const anxietyPrevious = emotionAverage("Ansiedade", previous);
  const anxietyText =
    anxietyPrevious && anxietyRecent < anxietyPrevious
      ? "Percebi uma redução na ansiedade nos últimos 30 dias."
      : "A IA está observando seus sinais de ansiedade para sugerir pausas antes da sobrecarga.";

  const localInsights = [
    {
      label: "Energia",
      text: `Você tem relatado níveis ${movement} de energia esta semana.`,
    },
    {
      label: "Humor",
      text: `Seu humor tende a melhorar após ${activity}.`,
    },
    {
      label: "Ansiedade",
      text: anxietyText,
    },
    {
      label: "Memória",
      text: contextualMemoryHeadline(),
    },
  ];

  return aiInsights.length ? [...aiInsights, ...localInsights].slice(0, 5) : localInsights;
}

function averageScore(entries) {
  if (!entries.length) return 0;
  return entries.reduce((sum, entry) => sum + entry.score, 0) / entries.length;
}

function emotionAverage(name, entries) {
  if (!entries.length) return 0;
  const values = entries.map((entry) => entry.analysis.emotions.find((emotion) => emotion.name === name)?.value || 0);
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function lifeBalanceScore() {
  const counts = lifeAreaCounts();
  const values = lifeAreas().map(({ area }) => counts[area] || 0);
  const active = values.filter(Boolean).length;
  const spread = active / lifeAreas().length;
  const consistency = Math.min(calculateStreak() / 7, 1);
  const mood = Math.min(averageScore(state.entries) / 5, 1);
  return Math.round((spread * 0.48 + consistency * 0.22 + mood * 0.3) * 100);
}

function daysBetween(value, other) {
  return Math.abs((new Date(other) - new Date(value)) / 86400000);
}

function relativeTime(value) {
  const days = Math.round(daysBetween(value, new Date()));
  if (days >= 365) return "há cerca de 1 ano";
  if (days >= 60) return `há ${Math.round(days / 30)} meses`;
  if (days >= 14) return `há ${Math.round(days / 7)} semanas`;
  return `há ${days} dias`;
}

function closestEntryByDays(targetDays) {
  return [...state.entries].sort(
    (a, b) => Math.abs(daysBetween(a.createdAt, new Date()) - targetDays) - Math.abs(daysBetween(b.createdAt, new Date()) - targetDays),
  )[0];
}

function gratitudeVaultItems() {
  const items = [];
  state.entries.forEach((entry) => {
    const normalized = cleanText(entry.text);
    if (hasTag(entry, "Gratidão") || /(feliz|grato|conquista|comemorei|orgulho)/.test(normalized)) {
      items.push({ type: "Momento feliz", text: entry.analysis.summary, date: entry.createdAt });
    }
    entry.analysis.microWins?.forEach((win) => {
      items.push({ type: "Pequena vitória", text: win, date: entry.createdAt });
    });
    if (/(aprendi|percebi|entendi)/.test(normalized)) {
      items.push({ type: "Lição aprendida", text: entry.analysis.reflection, date: entry.createdAt });
    }
  });

  state.goals.forEach((goal) => {
    if (goalProgress(goal) === 100) {
      items.push({ type: "Objetivo alcançado", text: goal.title, date: new Date().toISOString() });
    }
  });

  return items.slice(0, 12);
}

function lifeAreas() {
  return [
    { area: "Relacionamentos", icon: "❤️" },
    { area: "Trabalho", icon: "💼" },
    { area: "Finanças", icon: "💰" },
    { area: "Saúde Física", icon: "🏃" },
    { area: "Saúde Mental", icon: "🧠" },
    { area: "Aprendizado", icon: "📚" },
    { area: "Objetivos", icon: "🎯" },
  ];
}

function lifeAreaCounts() {
  return state.entries.reduce((counts, entry) => {
    const area = normalizeLifeArea(entry.analysis.area || detectLifeArea(entry));
    counts[area] = (counts[area] || 0) + 1;
    return counts;
  }, {});
}

function normalizeLifeArea(area) {
  if (area === "Carreira") return "Trabalho";
  return area || "Objetivos";
}

function evolutionProgress() {
  const entryScore = clamp(state.entries.length * 8, 0, 42);
  const streakScore = clamp(calculateStreak() * 8, 0, 24);
  const goalScore = clamp(state.goals.reduce((sum, goal) => sum + goalProgress(goal), 0) / Math.max(state.goals.length, 1) / 3, 0, 24);
  const memoryScore = clamp(state.futureLetters.length * 5, 0, 10);
  return Math.round(entryScore + streakScore + goalScore + memoryScore);
}

function burnoutSignal() {
  const recent = state.entries.slice(0, 5);
  const lowMood = recent.filter((entry) => entry.score <= 2).length;
  const stressWords = recent.filter((entry) => /(ansiedade|cansado|pressao|sobrecarga|sem energia|exagerei)/.test(cleanText(entry.text))).length;
  const score = lowMood + stressWords;

  if (score >= 5) {
    return {
      level: "high",
      label: "Atenção",
      title: "Sinais de desgaste emocional apareceram com força.",
      text: "Nas últimas semanas percebemos ansiedade, falta de descanso ou sobrecarga. Talvez seja um bom momento para desacelerar e pedir apoio.",
    };
  }
  if (score >= 3) {
    return {
      level: "medium",
      label: "Suave alerta",
      title: "Há sinais leves de sobrecarga.",
      text: "A IA percebe alguns ciclos de tensão. Uma pausa real e um limite claro podem proteger sua energia antes que o cansaço cresça.",
    };
  }
  return {
    level: "low",
    label: "Estável",
    title: "Seu ritmo parece emocionalmente sustentável.",
    text: "Continue observando sono, energia e repetição de preocupações. Prevenção também é evolução.",
  };
}

function achievementItems() {
  const wins = state.entries.flatMap((entry) => entry.analysis.microWins || []);
  if (calculateStreak() >= 3) wins.unshift("Você foi consistente esta semana.");
  if (calculateStreak() >= 7) wins.unshift("Primeira semana registrada.");
  if (uniqueDays(state.entries) >= 30) wins.unshift("Primeiro mes completo de registros.");
  if (state.goals.some((goal) => goalProgress(goal) === 100)) wins.unshift("Primeira meta concluida.");
  if (state.futureLetters.length) wins.unshift("Primeira carta para o futuro guardada.");
  if (state.entries.length >= 100) wins.unshift("100 registros salvos.");
  return [...new Set(wins)].slice(0, 8);
}

function nightReflectionQuestions() {
  const moodQuestion = updateQuestionForMood(selectedMood.mood);
  return [
    "O que aconteceu de mais importante hoje?",
    "O que você aprendeu hoje?",
    "Pelo que você sente gratidão?",
    "O que faria diferente amanhã?",
    moodQuestion,
  ];
}

function updateQuestionForMood(mood) {
  const questions = {
    Ansioso: "Que preocupação pode ser transformada em uma ação pequena?",
    Triste: "Que cuidado você gostaria de receber ou oferecer agora?",
    Frustrado: "Qual limite ficou mais claro hoje?",
    Motivado: "Qual ação merece continuidade amanhã?",
    Feliz: "Que momento positivo você quer guardar no cofre?",
    Tranquilo: "O que trouxe calma e pode ser repetido?",
  };
  return questions[mood] || questions.Tranquilo;
}

function annualLetter() {
  const area = Object.entries(lifeAreaCounts()).sort((a, b) => b[1] - a[1])[0]?.[0] || "autoconhecimento";
  const win = achievementItems()[0] || "você continuou voltando para si mesmo";
  return `Ao olhar sua jornada, vejo um padrão bonito: ${win.toLowerCase()} A área mais presente foi ${area.toLowerCase()}, e isso mostra onde sua vida pediu mais atenção. Você não evoluiu em linha reta; evoluiu porque registrou, percebeu e escolheu pequenos próximos passos.`;
}

function bindGoals() {
  $("#createGoal").addEventListener("click", () => {
    const input = $("#goalInput");
    const title = input.value.trim();
    if (!title) {
      showToast("Digite uma meta para gerar um plano.");
      input.focus();
      return;
    }
    const goal = makeGoal(title);
    state.goals.unshift(goal);
    input.value = "";
    saveState();
    renderGoals();
    renderExperienceSuite();
    void enhanceGoalWithAI(goal.id);
    showToast("Meta criada com plano de ação.");
  });
}

async function enhanceGoalWithAI(goalId) {
  const goal = state.goals.find((item) => item.id === goalId);
  if (!goal) return;

  try {
    const response = await fetch("/api/ai/goals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userId: currentAppUserId(),
        goal: goal.title,
        diaryContext: state.entries.slice(0, 6).map((entry) => entry.text),
      }),
    });

    if (!response.ok) throw new Error("AI goal failed");
    const plan = await response.json();
    goal.title = plan.title || goal.title;
    goal.horizon = "Plano semanal";
    goal.steps = Array.isArray(plan.steps) && plan.steps.length
      ? plan.steps.slice(0, 6).map((text) => ({ text, done: false }))
      : goal.steps;
    goal.aiDescription = plan.description;
    goal.weeklyPlan = plan.weeklyPlan;
    goal.successMetrics = plan.successMetrics;
    saveState();
    renderGoals();
    renderExperienceSuite();
    showToast("Plano da meta atualizado pela IA.");
  } catch (error) {
    console.warn("AI goal fallback", error);
  }
}

function makeGoal(title, seeded = false) {
  const normalized = cleanText(title);
  let steps;

  if (/(saude|corpo|energia|sono|exercicio)/.test(normalized)) {
    steps = [
      "Definir um horário fixo de descanso por três dias.",
      "Fazer uma caminhada curta ou alongamento de 12 minutos.",
      "Registrar energia de 1 a 5 no fim do dia.",
      "Revisar o que aumentou disposicao no domingo.",
    ];
  } else if (/(estudo|aprender|curso|ler)/.test(normalized)) {
    steps = [
      "Escolher um bloco diário de 25 minutos.",
      "Separar uma unica fonte de estudo para a semana.",
      "Anotar uma ideia aplicada apos cada sessao.",
      "Revisar progresso e ajustar dificuldade.",
    ];
  } else {
    steps = [
      "Transformar a meta em uma ação de 10 minutos.",
      "Escolher tres dias da semana para repetir.",
      "Definir um indicador simples de progresso.",
      "Fazer uma revisão curta no fim da semana.",
    ];
  }

  return {
    id: uid(),
    title,
    createdAt: seeded ? daysAgo(cleanText(title).includes("saude") ? 9 : 3) : new Date().toISOString(),
    horizon: "30 dias",
    steps: steps.map((text, index) => ({ text, done: seeded && index === 0 })),
  };
}

function renderGoals() {
  $("#goalGrid").innerHTML = state.goals
    .map((goal) => {
      const progress = goalProgress(goal);
      return `
        <article class="goal-card" data-goal-id="${goal.id}">
          <header>
            <div>
              <h3>${escapeHtml(goal.title)}</h3>
              <span class="goal-meta">Cronograma: ${escapeHtml(goal.horizon)} · criado em ${formatDate(goal.createdAt)}</span>
              ${goal.aiDescription ? `<p class="goal-ai-description">${escapeHtml(goal.aiDescription)}</p>` : ""}
              <p class="goal-diary-insight">${escapeHtml(goalDiaryInsight(goal))}</p>
            </div>
            <span class="entry-mood">${progress}%</span>
          </header>
          <div class="goal-progress"><div class="goal-progress-fill" style="width:${progress}%"></div></div>
          <div class="step-list">
            ${goal.steps
              .map(
                (step, index) => `
                  <label class="step-item">
                    <input type="checkbox" data-goal="${goal.id}" data-step="${index}" ${step.done ? "checked" : ""} />
                    <span>${escapeHtml(step.text)}</span>
                  </label>
                `,
              )
              .join("")}
          </div>
        </article>
      `;
    })
    .join("");

  $$(".step-item input").forEach((input) => {
    input.addEventListener("change", () => {
      const goal = state.goals.find((item) => item.id === input.dataset.goal);
      if (!goal) return;
      goal.steps[Number(input.dataset.step)].done = input.checked;
      saveState();
      renderGoals();
      renderDashboard();
      renderExperienceSuite();
    });
  });
}

function goalDiaryInsight(goal) {
  const title = cleanText(goal.title);
  const recent = state.entries.filter((entry) => daysBetween(entry.createdAt, new Date()) <= 7);
  const tiredCount = recent.filter((entry) => /(cansado|sem energia|sono|exausto|sobrecarga)/.test(cleanText(entry.text))).length;
  const plannedCount = recent.filter((entry) => /(planejei|organizei|manha|foco|rotina)/.test(cleanText(entry.text))).length;

  if (/(produtividade|trabalho|estudo|foco|rotina)/.test(title) && tiredCount >= 2) {
    return `Voce mencionou cansaco ${tiredCount} vezes esta semana. Isso pode estar afetando esta meta.`;
  }

  if (plannedCount >= 2) {
    return "Voce avancou mais nos dias em que planejou a manha ou organizou o proximo passo.";
  }

  if (/(ansiedade|calma|mental|emocao)/.test(title)) {
    return "Essa meta conversa com seu perfil emocional. Dividir em passos menores tende a reduzir atrito.";
  }

  return "A IA vai relacionar esta meta aos proximos registros para detectar o que ajuda ou atrapalha.";
}

function goalProgress(goal) {
  const done = goal.steps.filter((step) => step.done).length;
  return Math.round((done / goal.steps.length) * 100);
}

function renderPremiumMatrix() {
  $("#premiumMatrix").innerHTML = premiumItems
    .map(
      ([title, text]) => `
        <article class="matrix-item">
          <strong>${escapeHtml(title)}</strong>
          <span>${escapeHtml(text)}</span>
        </article>
      `,
    )
    .join("");
}

function bindOnboarding() {
  $("#restartOnboarding").addEventListener("click", showOnboarding);
  $("#closeOnboarding").addEventListener("click", completeOnboarding);
  $("#prevOnboarding").addEventListener("click", () => {
    onboardingIndex = Math.max(0, onboardingIndex - 1);
    renderOnboarding();
  });
  $("#nextOnboarding").addEventListener("click", () => {
    if (onboardingIndex === onboardingSlides.length - 1) {
      completeOnboarding();
      return;
    }
    onboardingIndex += 1;
    renderOnboarding();
  });
}

function showOnboarding() {
  onboardingIndex = 0;
  renderOnboarding();
  $("#onboarding").classList.add("is-visible");
}

function completeOnboarding() {
  localStorage.setItem(onboardingKey, "done");
  $("#onboarding").classList.remove("is-visible");
}

function renderOnboarding() {
  const slide = onboardingSlides[onboardingIndex];
  $("#onboardingStep").textContent = `Passo ${onboardingIndex + 1} de ${onboardingSlides.length}`;
  $("#onboardingTitle").textContent = slide.title;
  $("#onboardingText").textContent = slide.text;
  $("#prevOnboarding").style.visibility = onboardingIndex === 0 ? "hidden" : "visible";
  $("#nextOnboarding").textContent =
    onboardingIndex === onboardingSlides.length - 1 ? "Começar Agora" : "Continuar";
  $("#onboardingDots").innerHTML = onboardingSlides
    .map((_, index) => `<span class="${index === onboardingIndex ? "is-active" : ""}"></span>`)
    .join("");
}

function bindTopbar() {
  $("#themeToggle").addEventListener("click", () => {
    const next = document.body.dataset.theme === "dark" ? "light" : "dark";
    applyTheme(next);
    localStorage.setItem(themeKey, next);
    renderDashboard();
  });

  $("#exportReport").addEventListener("click", () => {
    showToast("Relatório pronto para exportar em PDF.");
    window.print();
  });

  $("#monthlyReportButton").addEventListener("click", () => {
    showToast("Relatório mensal preparado.");
    switchView("dashboard");
  });

  window.addEventListener("resize", () => {
    if ($("#view-dashboard").classList.contains("is-active")) {
      drawMoodChart();
    }
  });
}

function applyTheme(theme) {
  document.body.dataset.theme = theme;
  const icon = theme === "dark" ? "sun" : "moon";
  $("#themeToggle").innerHTML = `<svg aria-hidden="true"><use href="#icon-${icon}"></use></svg>`;
}

function updateDateAndGreeting() {
  $("#todayLabel").textContent = new Intl.DateTimeFormat("pt-BR", {
    weekday: "long",
    day: "2-digit",
    month: "long",
  }).format(new Date());

  const hour = new Date().getHours();
  let greeting = "Bom dia";
  let icon = "sun";
  if (hour >= 12 && hour < 18) {
    greeting = "Boa tarde";
    icon = "sun";
  }
  if (hour >= 18 || hour < 5) {
    greeting = "Boa noite";
    icon = "moon";
  }

  $("#greetingText").textContent = greeting;
  $("#timeIcon").innerHTML = `<svg aria-hidden="true"><use href="#icon-${icon}"></use></svg>`;
}

function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 2600);
}

init();
