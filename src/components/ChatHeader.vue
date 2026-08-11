<template>
  <div class="chat-header">
    <span class="chat-title">{{ title }}</span>

    <button class="setting-btn" @click="onSetting">
      ⚙ 设置
    </button>
  </div>
</template>

<script setup>
const props = defineProps({
  title: {
    type: String,
    required: true
  }
})

const emit = defineEmits(['setting'])

function onSetting() {
  emit('setting')
}
</script>

<style scoped>
.chat-header {
  height: 50px;
  border-bottom: 1px solid #ddd;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 10px;
}

.chat-title {
  font-weight: bold;
  font-size: 16px;
}

.setting-btn {
  background: none;
  border: none;
  cursor: pointer;
  font-size: 14px;
  color: #555;
  padding: 4px 8px;
}

.setting-btn:hover {
  color: #409eff;
}
</style>
