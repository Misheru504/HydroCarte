<script setup>
import { nextTick, onMounted, onUnmounted, ref, useId } from 'vue';
import AppIcon from '/src/components/AppIcon.vue';

defineProps({
  title: { type: String, required: true },
  subtitle: { type: String, default: '' },
  wide: { type: Boolean, default: false },
});
const emit = defineEmits(['close']);

const titleId = useId();
const dialog = ref(null);
const closeButton = ref(null);
let previousFocus = null;

function onKeydown(event) {
  if (event.key === 'Escape') {
    event.preventDefault();
    emit('close');
    return;
  }
  if (event.key !== 'Tab' || !dialog.value) return;

  const focusable = [...dialog.value.querySelectorAll(
    'button:not(:disabled), a[href], input:not(:disabled), [tabindex]:not([tabindex="-1"])',
  )];
  if (!focusable.length) return;
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}

onMounted(async () => {
  previousFocus = document.activeElement;
  document.addEventListener('keydown', onKeydown);
  await nextTick();
  closeButton.value?.focus();
});

onUnmounted(() => {
  document.removeEventListener('keydown', onKeydown);
  previousFocus?.focus?.();
});
</script>

<template>
  <Teleport to="body">
    <div class="modal-backdrop" @mousedown.self="emit('close')">
      <section
        ref="dialog"
        class="modal surface"
        :class="{ 'modal--wide': wide }"
        role="dialog"
        aria-modal="true"
        :aria-labelledby="titleId"
        tabindex="-1"
      >
        <header class="modal__header">
          <div>
            <h2 :id="titleId">{{ title }}</h2>
            <p v-if="subtitle">{{ subtitle }}</p>
          </div>
          <button ref="closeButton" class="icon-button icon-button--bordered" aria-label="Fermer" @click="emit('close')">
            <AppIcon name="x" />
          </button>
        </header>
        <div class="modal__content">
          <slot />
        </div>
      </section>
    </div>
  </Teleport>
</template>

<style scoped>
.modal-backdrop {
  position: fixed;
  z-index: 200;
  inset: 0;
  display: grid;
  place-items: center;
  padding: 18px;
  background: rgba(10, 34, 51, 0.34);
  -webkit-backdrop-filter: blur(3px);
  backdrop-filter: blur(3px);
}

.modal {
  width: min(520px, 100%);
  max-height: min(820px, calc(100dvh - 36px));
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border-radius: 20px;
  box-shadow: 0 28px 90px rgba(10, 34, 51, 0.28);
}

.modal--wide {
  width: min(680px, 100%);
}

.modal__header {
  display: flex;
  flex: 0 0 auto;
  align-items: flex-start;
  justify-content: space-between;
  gap: 14px;
  padding: 18px 20px 14px;
  border-bottom: 1px solid var(--line);
}

.modal__header h2 {
  margin: 0;
  font-family: 'Quicksand', sans-serif;
  font-size: 23px;
  font-weight: 600;
  letter-spacing: -0.025em;
  line-height: 1.15;
}

.modal__header p {
  margin: 5px 0 0;
  color: var(--muted);
  font-size: 12px;
  line-height: 1.4;
}

.modal__content {
  overflow-y: auto;
  padding: 16px 20px 20px;
  overscroll-behavior: contain;
}

@media (max-width: 767px) {
  .modal-backdrop {
    place-items: end center;
    padding: 0;
  }

  .modal,
  .modal--wide {
    width: 100%;
    max-height: 88dvh;
    border-radius: 20px 20px 0 0;
  }

  .modal__header {
    padding: 16px 14px 12px;
  }

  .modal__header h2 {
    font-size: 21px;
  }

  .modal__content {
    padding: 14px 14px calc(20px + env(safe-area-inset-bottom));
  }
}
</style>
