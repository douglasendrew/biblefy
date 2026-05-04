<template>
  <div class="custom-select" :class="{ open: isOpen }" ref="selectRef">
    <!-- Trigger -->
    <button class="select-trigger" @click="isOpen = !isOpen" type="button">
      <span>{{ modelValue }}</span>
      <ChevronDown :size="13" class="select-chevron" />
    </button>

    <!-- Dropdown -->
    <Transition name="dropdown">
      <div class="select-dropdown" v-if="isOpen">
        <button
          v-for="opt in options"
          :key="opt"
          class="select-option"
          :class="{ selected: opt === modelValue }"
          type="button"
          @click="select(opt)"
        >
          <span class="option-label">{{ opt }}</span>
          <Check v-if="opt === modelValue" :size="12" class="option-check" />
        </button>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { ChevronDown, Check } from 'lucide-vue-next';
import { onClickOutside } from '@vueuse/core';

const props = defineProps<{
  modelValue: string;
  options: string[];
}>();

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void;
}>();

const isOpen = ref(false);
const selectRef = ref<HTMLElement | null>(null);

const select = (opt: string) => {
  emit('update:modelValue', opt);
  isOpen.value = false;
};

onClickOutside(selectRef, () => {
  isOpen.value = false;
});
</script>

<style scoped>
.custom-select {
  position: relative;
  z-index: 50;
  display: flex;
  align-self: stretch;
  align-items: center;
}

/* ── Trigger Button ───────────────────────── */
.select-trigger {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  background: transparent;
  border: none;
  color: var(--text-primary);
  font-size: 0.9rem;
  font-weight: 700;
  font-family: 'Inter', sans-serif;
  cursor: pointer;
  padding: 0 0.875rem;
  height: 100%;
  min-height: 44px;
  white-space: nowrap;
  transition: color 0.2s ease;
}

.select-trigger:hover {
  color: var(--text-secondary);
}

.select-chevron {
  color: var(--text-muted);
  transition: transform 0.2s ease;
}
.open .select-chevron {
  transform: rotate(180deg);
}

/* ── Dropdown ─────────────────────────────── */
.select-dropdown {
  position: absolute;
  top: calc(100% + 10px);
  left: 50%;
  transform: translateX(-50%);
  min-width: 140px;
  background: var(--bg-surface);
  border: 1px solid var(--border-hover);
  border-radius: var(--radius-md);
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.7), 0 4px 12px rgba(0, 0, 0, 0.5);
  padding: 0.375rem;
  display: flex;
  flex-direction: column;
  gap: 2px;
  overflow: visible;
  z-index: 9999;
}

/* ── Options ──────────────────────────────── */
.select-option {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  background: transparent;
  border: none;
  border-radius: var(--radius-sm);
  padding: 0.6rem 0.875rem;
  font-size: 0.85rem;
  font-weight: 500;
  font-family: 'Inter', sans-serif;
  color: var(--text-secondary);
  cursor: pointer;
  transition: all 0.15s ease;
  text-align: left;
  width: 100%;
}

.select-option:hover {
  background: var(--accent-ghost);
  color: var(--text-primary);
}

.select-option.selected {
  color: var(--text-primary);
  background: var(--accent-ghost);
  font-weight: 700;
}

.option-label {
  letter-spacing: 0.04em;
}

.option-check {
  color: var(--text-primary);
  flex-shrink: 0;
}

/* ── Transition ───────────────────────────── */
.dropdown-enter-active {
  animation: dropdown-in 0.18s cubic-bezier(0.16, 1, 0.3, 1);
}
.dropdown-leave-active {
  animation: dropdown-in 0.15s cubic-bezier(0.4, 0, 0.2, 1) reverse;
}

@keyframes dropdown-in {
  from {
    opacity: 0;
    transform: translateX(-50%) translateY(-8px) scale(0.97);
  }
  to {
    opacity: 1;
    transform: translateX(-50%) translateY(0) scale(1);
  }
}
</style>
