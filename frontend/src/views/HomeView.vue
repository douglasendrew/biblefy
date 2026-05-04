<template>
  <div class="home-container">

    <!-- Background radial glow -->
    <div class="bg-glow bg-glow--top-right" aria-hidden="true"></div>
    <div class="bg-glow bg-glow--bottom-left" aria-hidden="true"></div>

    <!-- Logo / Brand -->
    <div class="brand" v-motion-fade :delay="0">
      <span class="brand-icon">✦</span>
      <span class="brand-name">Biblefy</span>
    </div>

    <!-- Hero -->
    <div class="hero" v-motion-fade :delay="100">
      <div class="badge">Estudo Bíblico com Inteligência Artificial</div>
      <h1 class="hero-title">
        Entenda as<br/>
        <em>Escrituras</em> em<br/>
        profundidade
      </h1>
      <p class="hero-subtitle">
        Pesquise qualquer versículo ou tema bíblico e receba uma análise completa em minutos.
      </p>
    </div>

    <!-- Search -->
    <div class="search-section" v-motion-slide-visible-bottom :delay="200">
      <div class="search-wrapper">
        <div class="version-select-wrapper">
          <VersionSelect v-model="selectedVersion" :options="versions" />
        </div>
        <div class="input-group">
          <Search class="search-icon" :size="18" />
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Ex: João 3:16 ou Volta de Jesus..."
            @keyup.enter="handleSearch"
          />
        </div>
        <button class="btn-primary" @click="handleSearch">
          Estudar <ChevronRight :size="16" />
        </button>
      </div>

      <div class="suggestions">
        <span class="suggestions-label">Sugestões:</span>
        <button
          v-for="s in suggestions"
          :key="s"
          class="suggestion-chip"
          @click="searchQuery = s; handleSearch()"
        >
          {{ s }}
        </button>
      </div>
    </div>

    <!-- Feature Cards -->
    <div class="features" v-motion-fade :delay="300">
      <div class="feature-card" v-for="f in features" :key="f.label">
        <div class="feature-icon-wrap">
          <component :is="f.icon" :size="18" />
        </div>
        <div>
          <p class="feature-title">{{ f.title }}</p>
          <p class="feature-desc">{{ f.desc }}</p>
        </div>
      </div>
    </div>

  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { Search, ChevronRight, BookOpen, Eye, BookMarked } from 'lucide-vue-next';
import VersionSelect from '../components/VersionSelect.vue';

const router = useRouter();
const searchQuery = ref('');
const selectedVersion = ref('NVI');
const versions = ['ARC', 'ARA', 'NVI', 'NAA', 'NTLH'];

const suggestions = ['Gênesis 1:1', 'Fruto do Espírito', 'Graça de Deus'];

const features = [
  { icon: BookOpen, label: 'exegese', title: 'Contexto & Exegese',  desc: 'Análise histórica e do texto original' },
  { icon: Eye, label: 'hermeneutica', title: 'Hermenêutica', desc: 'Interpretação para hoje' },
  { icon: BookMarked, label: 'teologia', title: 'Teologia & Aplicação', desc: 'Doutrina e prática diária' },
];

const handleSearch = () => {
  if (searchQuery.value.trim()) {
    router.push({ 
      name: 'study', 
      query: { q: searchQuery.value, v: selectedVersion.value } 
    });
  }
};
</script>

<style scoped>
/* ── Layout ──────────────────────────────── */
.home-container {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 3rem;
  padding: 4rem 2rem;
  position: relative;
  overflow: hidden;
}

/* ── Background glows ─────────────────────── */
.bg-glow {
  position: absolute;
  width: 500px;
  height: 500px;
  border-radius: 50%;
  pointer-events: none;
  z-index: 0;
}
.bg-glow--top-right {
  top: -150px;
  right: -150px;
  background: radial-gradient(circle, rgba(255,255,255,0.035) 0%, transparent 70%);
}
.bg-glow--bottom-left {
  bottom: -150px;
  left: -150px;
  background: radial-gradient(circle, rgba(255,255,255,0.025) 0%, transparent 70%);
}

/* ── Brand ───────────────────────────────── */
.brand {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  z-index: 1;
}
.brand-icon {
  font-size: 1rem;
  color: var(--text-secondary);
}
.brand-name {
  font-family: 'Playfair Display', serif;
  font-size: 1.1rem;
  font-weight: 700;
  color: var(--text-secondary);
  letter-spacing: 0.05em;
}

/* ── Hero ────────────────────────────────── */
.hero {
  text-align: center;
  max-width: 680px;
  z-index: 1;
}

.badge {
  display: inline-block;
  padding: 0.35rem 1rem;
  border: 1px solid var(--border-hover);
  border-radius: 99px;
  font-size: 0.75rem;
  font-weight: 500;
  color: var(--text-secondary);
  letter-spacing: 0.05em;
  text-transform: uppercase;
  margin-bottom: 1.75rem;
}

.hero-title {
  font-size: clamp(2.75rem, 6vw, 4.5rem);
  font-weight: 700;
  color: var(--text-primary);
  line-height: 1.1;
  margin-bottom: 1.25rem;
  letter-spacing: -0.02em;
}
.hero-title em {
  font-style: italic;
  color: var(--accent);
}

.hero-subtitle {
  font-size: 1.1rem;
  color: var(--text-secondary);
  max-width: 480px;
  margin: 0 auto;
  line-height: 1.7;
}

/* ── Search ──────────────────────────────── */
.search-section {
  width: 100%;
  max-width: 680px;
  z-index: 10;
  position: relative;
}

.search-wrapper {
  display: flex;
  gap: 0.75rem;
  background: var(--bg-surface);
  padding: 0.6rem 0.6rem 0.6rem 0;
  border-radius: var(--radius-lg);
  border: 1px solid var(--border);
  transition: var(--transition);
}
.search-wrapper:focus-within {
  border-color: var(--border-hover);
  box-shadow: 0 0 0 4px var(--accent-ghost);
}

.version-select-wrapper {
  border-right: 1px solid var(--border);
  display: flex;
  align-items: stretch;
  align-self: stretch;
}

.input-group {
  flex: 1;
  display: flex;
  align-items: center;
  position: relative;
}

.search-icon {
  position: absolute;
  left: 1.25rem;
  color: var(--text-muted);
  flex-shrink: 0;
}

.input-group input {
  padding-left: 3.25rem;
  border: none;
  border-radius: 0;
  background: transparent;
  font-size: 1rem;
}
.input-group input:focus {
  border-color: transparent;
  background: transparent;
  box-shadow: none;
}

/* ── Suggestions ─────────────────────────── */
.suggestions {
  margin-top: 1rem;
  display: flex;
  align-items: center;
  gap: 0.625rem;
  flex-wrap: wrap;
}

.suggestions-label {
  font-size: 0.8rem;
  color: var(--text-muted);
  flex-shrink: 0;
}

.suggestion-chip {
  background: var(--accent-ghost);
  border: 1px solid var(--border);
  border-radius: 99px;
  padding: 0.3rem 0.875rem;
  font-size: 0.8rem;
  font-family: 'Inter', sans-serif;
  color: var(--text-secondary);
  cursor: pointer;
  transition: var(--transition);
}
.suggestion-chip:hover {
  background: var(--accent-glow);
  border-color: var(--border-hover);
  color: var(--text-primary);
}

/* ── Feature Cards ───────────────────────── */
.features {
  display: flex;
  gap: 1rem;
  z-index: 1;
  flex-wrap: wrap;
  justify-content: center;
  max-width: 680px;
  width: 100%;
}

.feature-card {
  display: flex;
  align-items: flex-start;
  gap: 0.875rem;
  flex: 1;
  min-width: 180px;
  background: var(--bg-surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  padding: 1.125rem 1.25rem;
  transition: var(--transition);
}
.feature-card:hover {
  border-color: var(--border-hover);
  background: var(--bg-elevated);
}

.feature-icon-wrap {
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
  margin-top: 1px;
}
.feature-title {
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 0.2rem;
}
.feature-desc {
  font-size: 0.8rem;
  color: var(--text-muted);
  line-height: 1.5;
}

/* ── Responsive ──────────────────────────── */
@media (max-width: 640px) {
  .search-wrapper { flex-direction: column; padding: 0.75rem; }
  .input-group input { padding-left: 3.25rem; }
  .features { flex-direction: column; }
  .feature-card { min-width: unset; }
}
</style>
