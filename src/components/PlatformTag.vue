<template>
  <a-tag :color="p.color" :bordered="false" class="platform-tag">{{ p.en }}</a-tag>
</template>

<script setup>
import { computed } from 'vue'
import { PLATFORMS } from '@/mock/constants'

const props = defineProps({ platform: { type: String, required: true } })
const p = computed(
  () => PLATFORMS.find((x) => x.value === props.platform) || { en: props.platform, color: 'default' }
)
</script>

<style scoped>
.platform-tag { color: #fff !important; font-size: 11px; }
</style>
