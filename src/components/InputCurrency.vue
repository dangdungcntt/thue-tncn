<script setup lang="ts">
import { vMaska } from 'maska/vue';
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from './ui/input-group';

const model = defineModel<string>();
defineProps<{ id?: string; describedBy?: string }>();

const maskaOption = {
  mask: "#,###,###,###,###,###,###",
  reversed: true
}

</script>
<template>
  <InputGroup>
    <InputGroupInput :id="id" :aria-describedby="describedBy" inputmode="numeric" placeholder="0" v-model="model"
      v-maska="maskaOption" />
    <InputGroupAddon align="inline-end">
      <InputGroupText>VND</InputGroupText>
    </InputGroupAddon>
  </InputGroup>
</template>
