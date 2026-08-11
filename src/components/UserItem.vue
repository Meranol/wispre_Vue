<template>
  <div class="user-item" @click="handleClick">
    <img :src="user.avatar" class="avatar" />
    <div class="info">
      <div class="name">{{ user.nickname }}</div>
      <div class="desc">{{ user.email }}</div>
    </div>
  </div>
</template>



<style scoped>
.user-item{
    display: flex;
    align-items: center;
    padding: 10px ;
    cursor: pointer;
}
.avatar {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  margin-right: 12px;
  object-fit: cover;
}

.info {
  display: flex;
  flex-direction: column;     /* 文字纵向 */
}

.name {
  font-size: 15px;
  font-weight: 500;
}

.desc {
  font-size: 12px;
  color: #999;
}
</style>
<script setup>
const props = defineProps({
  user: {
    type: Object,
    required: true
  }
})

const emit = defineEmits(['click'])

function handleClick() {
  emit('click', props.user)
}
</script>
