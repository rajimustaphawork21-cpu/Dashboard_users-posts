<script setup lang="ts">
import { computed } from 'vue'
import { useAttrs, useId } from 'vue'

defineOptions({
  name: 'AppStatusInput',
  inheritAttrs: false,
})

const attrs = useAttrs()

const elementId = computed(() => {
  const _elementIdToken = attrs.id
  const _id = useId()

  return _elementIdToken ? `app-status-${_elementIdToken}` : _id
})

const label = computed(() => attrs.label as string | undefined)
</script>


<template>
  <div
    class="app-select flex-grow-1"
    :class="$attrs.class"
  >
    <!-- LABEL -->
    <VLabel
      v-if="label"
      :for="elementId"
      class="mb-1 text-body-2"
      style="line-height: 15px"
      :text="label"
    />

    <!-- AUTOCOMPLETE INPUT -->
    <VAutocomplete
      v-bind="{
        ...$attrs,
        class: null,
        label: undefined,
        variant: 'outlined',
        id: elementId,
        clearable: true,
        'hide-no-data': true,
      }"
    >
      <!-- OPTIONS -->
      <template #item="{ props, item }">
        <VListItem v-bind="props">
          <VChip
            :color="item.raw.color"
            size="small"
          >
            {{ item.raw.title }}
          </VChip>
        </VListItem>
      </template>

      <!-- SELECTED VALUE (WITH X) -->
      <template #selection="{ item, index }">
        <VChip
          :color="item.raw.color"
          size="small"
          closable
          @click:close="$emit('update:modelValue', null)"
        >
          {{ item.raw.title }}
        </VChip>
      </template>
    </VAutocomplete>
  </div>
</template>
