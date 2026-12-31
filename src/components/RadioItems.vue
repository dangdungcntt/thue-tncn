<script setup lang="ts">
import { useId } from 'vue';
import Label from './ui/label/Label.vue';
import { RadioGroup, RadioGroupItem } from './ui/radio-group';

const model = defineModel<string>();
defineProps<{ items: { value: string, label: string }[] }>();

const id = useId();

</script>
<template>
  <RadioGroup v-model="model" class="flex min-w-0 flex-wrap gap-x-3 gap-y-2 sm:gap-x-4">
    <div v-for="item in items" :key="item.value" class="flex min-h-5 items-center gap-1 whitespace-nowrap">
      <RadioGroupItem :id="`${id}-${item.value}`" :value="item.value" />
      <Label :for="`${id}-${item.value}`">{{ item.label }}</Label>
    </div>
  </RadioGroup>
</template>
