<template>
  <div class="study-page">

    <!-- Navbar -->
    <nav class="navbar glass">
      <div class="nav-content container">
        <router-link to="/" class="logo">
          <span class="logo-icon">✦</span>
          Biblefy
        </router-link>

        <div class="nav-center">
          <div class="nav-search-group">
            <VersionSelect v-model="selectedVersion" :options="versions" />
            <Search :size="15" class="nav-search-icon" />
            <input
              v-model="newQuery"
              @keyup.enter="refreshStudy"
              placeholder="Nova pesquisa..."
            />
            <button class="nav-search-btn" @click="refreshStudy">
              <ChevronRight :size="15" />
            </button>
          </div>
        </div>
      </div>
    </nav>

    <main class="container main-content">

      <!-- Page Header -->
      <header class="study-header">
        <div class="header-badge">Estudo Bíblico</div>
        <h1 class="study-title">{{ analysis?.title || query }}</h1>
        <div class="step-pipeline">
          <span v-for="(s, i) in stepLabels" :key="s" class="pipeline-item">
            {{ s }}
            <span v-if="i < stepLabels.length - 1" class="pipeline-sep">→</span>
          </span>
        </div>
      </header>

      <!-- Loader -->
      <div v-if="loading" class="loader-wrapper">
        <div class="loader-ring"></div>
        <p class="loader-text">Analisando as Escrituras...</p>
      </div>

      <!-- Error -->
      <div v-else-if="error" class="error-card">
        <AlertTriangle :size="18" />
        <p>{{ error }}</p>
      </div>

      <!-- Results -->
      <div v-else-if="analysis" class="results-wrapper">

        <!-- General Summary -->
        <section class="card summary-card" v-if="analysis.summary" v-motion-fade>
          <div class="card-header">
            <span class="card-icon-wrap"><AlignLeft :size="18" /></span>
            <h2 class="card-title">Resumo Geral (Visão Bíblica)</h2>
          </div>
          <p class="summary-content">{{ analysis.summary }}</p>
        </section>

        <!-- Verse Graph -->
        <section class="card" v-if="analysis.relatedVerses?.length">
          <div class="card-header">
            <span class="card-icon-wrap"><GitBranch :size="18" /></span>
            <h2 class="card-title">Conexões das Escrituras</h2>
          </div>
          <div class="verse-graph-container">
            <div class="verse-graph">
              <div
                v-for="(v, index) in analysis.relatedVerses"
                :key="v.id"
                class="verse-flow-item"
              >
                <div class="verse-node">
                  <div class="verse-header">
                    <span class="verse-ref">{{ v.reference }}</span>
                    <span class="verse-author" v-if="v.author">{{ v.author }}</span>
                  </div>
                  <p class="verse-text">{{ v.text }}</p>
                  
                  <div class="verse-overlay" v-if="v.text.length > 150" @click="openVerseModal(v)">
                    <span class="read-more">Ler tudo</span>
                  </div>
                </div>
                <div
                  v-if="index < analysis.relatedVerses.length - 1"
                  class="verse-arrow"
                >
                  <ArrowRight :size="18" />
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- Analysis Steps -->
        <section
          v-for="(step, i) in analysis.steps"
          :key="step.title"
          class="card step-card"
        >
          <div class="step-badge-row">
            <span class="step-num">{{ String(i + 1).padStart(2, '0') }}</span>
            <span class="step-divider"></span>
          </div>
          <div class="card-header">
            <span class="card-icon-wrap">
              <component :is="stepIcons[i]" :size="18" />
            </span>
            <h2 class="card-title">{{ step.title }}</h2>
          </div>
          <p class="step-content">{{ step.content }}</p>
        </section>

      </div>

    </main>

    <!-- Verse Modal -->
    <Transition name="fade">
      <div v-if="showVerseModal" class="modal-overlay" @click.self="showVerseModal = false">
        <div class="modal-card glass" v-motion-pop>
          <button class="modal-close" @click="showVerseModal = false">×</button>
          <div class="verse-header">
            <span class="verse-ref">{{ selectedVerseForModal?.reference }}</span>
            <span class="verse-author">{{ selectedVerseForModal?.author }}</span>
          </div>
          <div class="modal-body">
            <p class="verse-text-full">{{ selectedVerseForModal?.text }}</p>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import {
  ArrowRight, Search, ChevronRight,
  AlignLeft, GitBranch, AlertTriangle,
  Landmark, BookOpen, Compass, BookMarked, Sprout
} from 'lucide-vue-next';
import VersionSelect from '../components/VersionSelect.vue';

const props = defineProps<{ query: string, v?: string }>();
const loading = ref(true);
const error = ref('');
const analysis = ref<any>(null);
const newQuery = ref('');
const selectedVersion = ref(props.v || 'NVI');
const versions = ['ARC', 'ARA', 'NVI', 'NAA', 'NTLH'];

const showVerseModal = ref(false);
const selectedVerseForModal = ref<any>(null);

const openVerseModal = (v: any) => {
  selectedVerseForModal.value = v;
  showVerseModal.value = true;
};

const stepLabels = ['Contexto', 'Exegese', 'Hermenêutica', 'Teologia', 'Aplicação'];
// Lucide icon components for each step
const stepIcons = [Landmark, BookOpen, Compass, BookMarked, Sprout];

const fetchAnalysis = async (q: string, ver: string) => {
  loading.value = true;
  error.value = '';
  analysis.value = null;

  try {
    const response = await fetch('http://localhost:3000/api/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: q, version: ver })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Erro desconhecido');
    analysis.value = data;
  } catch (err: any) {
    error.value = err.message || 'Falha ao conectar com o servidor.';
  } finally {
    loading.value = false;
  }
};

const refreshStudy = () => {
  if (newQuery.value.trim()) fetchAnalysis(newQuery.value, selectedVersion.value);
};

onMounted(() => { if (props.query) fetchAnalysis(props.query, selectedVersion.value); });
watch(() => props.query, (q) => { if (q) fetchAnalysis(q, selectedVersion.value); });
watch(selectedVersion, (ver) => { if (props.query) fetchAnalysis(props.query, ver); });
</script>

<style scoped>
/* ── Layout ──────────────────────────────── */
.study-page {
  min-height: 100vh;
  padding-top: 65px;
}

/* ── Navbar ──────────────────────────────── */
.navbar {
  position: fixed;
  top: 0; left: 0; right: 0;
  height: 65px;
  z-index: 100;
  display: flex;
  align-items: center;
}

.nav-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  gap: 2rem;
}

.logo {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  font-family: 'Playfair Display', serif;
  font-size: 1.25rem;
  font-weight: 700;
  color: var(--text-primary);
  text-decoration: none;
  letter-spacing: 0.02em;
  flex-shrink: 0;
}
.logo-icon {
  font-size: 0.75rem;
  color: var(--text-muted);
}

.nav-center {
  flex: 1;
  max-width: 420px;
  margin: 0 auto;
}

.nav-search-group {
  display: flex;
  align-items: center;
  background: var(--bg-elevated);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  overflow: visible;
  transition: var(--transition);
  position: relative;
}
.nav-search-group:focus-within {
  border-color: var(--border-hover);
}

.nav-version-select {
  background: var(--bg-subtle);
  border: none;
  border-right: 1px solid var(--border);
  color: var(--text-primary);
  font-size: 0.75rem;
  font-weight: 700;
  padding: 0 0.5rem 0 0.875rem;
  height: 38px;
  outline: none;
  cursor: pointer;
  font-family: 'Inter', sans-serif;
}

.nav-version-select option {
  background: var(--bg-surface);
  color: var(--text-primary);
}

.nav-search-icon {
  flex-shrink: 0;
  margin-left: 0.875rem;
  color: var(--text-muted);
}

.nav-search-group input {
  flex: 1;
  padding: 0.6rem 0.75rem;
  border: none;
  border-radius: 0;
  font-size: 0.875rem;
  background: transparent;
  color: var(--text-primary);
}
.nav-search-group input:focus {
  box-shadow: none;
  background: transparent;
}

.nav-search-btn {
  background: transparent;
  border: none;
  border-left: 1px solid var(--border);
  padding: 0 0.875rem;
  height: 100%;
  cursor: pointer;
  color: var(--text-secondary);
  display: flex;
  align-items: center;
  transition: var(--transition);
}
.nav-search-btn:hover {
  color: var(--text-primary);
  background: var(--accent-ghost);
}

/* ── Page Header ─────────────────────────── */
.main-content {
  padding-top: 3.5rem;
  padding-bottom: 6rem;
}

.study-header {
  text-align: center;
  margin-bottom: 3.5rem;
}

.header-badge {
  display: inline-block;
  padding: 0.3rem 0.875rem;
  border: 1px solid var(--border-hover);
  border-radius: 99px;
  font-size: 0.7rem;
  font-weight: 600;
  color: var(--text-secondary);
  letter-spacing: 0.08em;
  text-transform: uppercase;
  margin-bottom: 1.25rem;
}

.study-title {
  font-size: clamp(2rem, 5vw, 3rem);
  color: var(--text-primary);
  letter-spacing: -0.02em;
  margin-bottom: 1.5rem;
}

.step-pipeline {
  display: flex;
  justify-content: center;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.4rem;
}
.pipeline-item {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  font-size: 0.8rem;
  color: var(--text-muted);
  font-weight: 500;
}
.pipeline-sep {
  color: var(--text-muted);
  opacity: 0.4;
}

/* ── Card (shared) ───────────────────────── */
.card {
  background: var(--bg-surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  padding: 2rem;
  transition: var(--transition);
}
.card:hover {
  border-color: var(--border-hover);
}

.card-header {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-bottom: 1.5rem;
}

.card-icon-wrap {
  width: 36px;
  height: 36px;
  background: var(--accent-ghost);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  color: var(--text-secondary);
}

.card-title {
  font-size: 1.375rem;
  color: var(--text-primary);
  font-weight: 700;
}

/* ── Results wrapper ─────────────────────── */
.results-wrapper {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

/* ── Verse Graph ─────────────────────────── */
.verse-graph-container {
  position: relative;
  width: 100%;
}

.verse-graph {
  display: flex;
  align-items: stretch;
  gap: 1.5rem;
  overflow-x: auto;
  padding: 1rem 0.5rem 1.5rem 0.5rem;
  margin: 0 -0.5rem;
  scroll-behavior: smooth;
  -webkit-overflow-scrolling: touch;
  /* Esconde scrollbar padrão em alguns browsers */
  scrollbar-width: thin;
  scrollbar-color: var(--border-hover) transparent;
}

.verse-graph::-webkit-scrollbar {
  height: 5px;
}

.verse-graph::-webkit-scrollbar-track {
  background: var(--accent-ghost);
  border-radius: 10px;
}

.verse-graph::-webkit-scrollbar-thumb {
  background: var(--border-hover);
  border-radius: 10px;
  transition: background 0.2s;
}

.verse-graph::-webkit-scrollbar-thumb:hover {
  background: var(--accent-muted);
}

.verse-flow-item {
  display: flex;
  align-items: center;
  gap: 1rem;
  flex-shrink: 0;
}

.verse-node {
  background: var(--bg-elevated);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  padding: 1.125rem 1.25rem 2.5rem; /* Mais padding em baixo para o botão */
  min-width: 220px;
  max-width: 260px;
  width: 260px;
  max-height: 300px; /* Limite de altura */
  min-height: 180px;
  display: flex;
  flex-direction: column;
  transition: var(--transition);
  position: relative;
  overflow: hidden;
}

.verse-node:hover {
  border-color: var(--border-hover);
  background: var(--bg-subtle);
}

.verse-overlay {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 100px;
  background: linear-gradient(transparent, var(--bg-elevated) 80%);
  display: flex;
  align-items: flex-end;
  justify-content: center;
  padding-bottom: 0.75rem;
  cursor: pointer;
  transition: var(--transition);
  z-index: 2;
}

.verse-node:hover .verse-overlay {
  background: linear-gradient(transparent, var(--bg-subtle) 80%);
}

.read-more {
  font-size: 0.75rem;
  font-weight: 700;
  color: var(--accent);
  text-transform: uppercase;
  letter-spacing: 0.05em;
  background: var(--bg-base);
  padding: 0.35rem 0.75rem;
  border-radius: 99px;
  border: 1px solid var(--border);
}

/* ── Modal ───────────────────────────────── */
.modal-overlay {
  position: fixed;
  top: 0; left: 0; right: 0; bottom: 0;
  background: rgba(0,0,0,0.85);
  backdrop-filter: blur(8px);
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2rem;
}

.modal-card {
  width: 100%;
  max-width: 600px;
  background: var(--bg-surface);
  border: 1px solid var(--border-hover);
  border-radius: var(--radius-lg);
  padding: 2.5rem;
  position: relative;
  max-height: 80vh;
  overflow-y: auto;
}

.modal-close {
  position: absolute;
  top: 1.25rem;
  right: 1.25rem;
  background: transparent;
  border: none;
  color: var(--text-muted);
  font-size: 1.5rem;
  cursor: pointer;
  transition: var(--transition);
}
.modal-close:hover { color: var(--text-primary); }

.verse-text-full {
  font-size: 1.1rem;
  line-height: 1.8;
  color: var(--text-secondary);
  font-style: italic;
}

.summary-card {
  border-left: 4px solid var(--accent);
  background: linear-gradient(135deg, var(--bg-surface) 0%, var(--bg-elevated) 100%);
  position: relative;
  overflow: hidden;
}

.summary-card::after {
  content: '"';
  position: absolute;
  top: 10px;
  right: 20px;
  font-family: 'Playfair Display', serif;
  font-size: 8rem;
  color: var(--accent-ghost);
  line-height: 1;
  pointer-events: none;
}

.summary-content {
  font-size: 1.2rem;
  color: var(--text-primary);
  line-height: 1.85;
  font-style: italic;
  font-family: 'Playfair Display', serif;
  position: relative;
  z-index: 1;
  white-space: pre-line; /* Mantém quebras de linha se a IA enviar */
}

.verse-header {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  margin-bottom: 0.875rem;
}

.verse-ref {
  display: block;
  font-size: 0.8rem;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--text-primary);
}

.verse-author {
  font-size: 0.7rem;
  color: var(--accent-muted);
  font-weight: 500;
  text-transform: capitalize;
}

.verse-text {
  font-size: 0.875rem;
  color: var(--text-secondary);
  font-style: italic;
  line-height: 1.6;
}

.verse-arrow {
  color: var(--text-muted);
  flex-shrink: 0;
}

/* ── Step Cards ──────────────────────────── */
.step-card {
  position: relative;
}

.step-badge-row {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1.25rem;
}

.step-num {
  font-size: 0.7rem;
  font-weight: 800;
  letter-spacing: 0.1em;
  color: var(--text-muted);
  font-family: 'Inter', sans-serif;
  flex-shrink: 0;
}

.step-divider {
  flex: 1;
  height: 1px;
  background: var(--border);
}

.step-content {
  font-size: 1rem;
  color: var(--text-secondary);
  line-height: 1.85;
}

/* ── Loader ──────────────────────────────── */
.loader-wrapper {
  text-align: center;
  padding: 6rem 0;
}

.loader-ring {
  width: 44px;
  height: 44px;
  border: 2px solid var(--border);
  border-top-color: var(--text-primary);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
  margin: 0 auto 1.5rem;
}

@keyframes spin { to { transform: rotate(360deg); } }

.loader-text {
  font-size: 0.9rem;
  color: var(--text-muted);
}

/* ── Error ───────────────────────────────── */
.error-card {
  display: flex;
  align-items: center;
  gap: 1rem;
  background: var(--bg-surface);
  border: 1px solid rgba(255, 80, 80, 0.2);
  border-radius: var(--radius-md);
  padding: 1.5rem 2rem;
  color: rgba(255, 120, 120, 0.9);
  margin-top: 2rem;
}
.error-icon { font-size: 1.25rem; }

/* ── Responsive ──────────────────────────── */
@media (max-width: 768px) {
  .nav-center { display: none; }
  .verse-graph { flex-direction: column; align-items: stretch; }
  .verse-flow-item { flex-direction: column; align-items: flex-start; }
  .verse-arrow { transform: rotate(90deg); align-self: center; }
  .verse-node { min-width: unset; max-width: unset; width: 100%; }
  .card { padding: 1.5rem; }
}
</style>
