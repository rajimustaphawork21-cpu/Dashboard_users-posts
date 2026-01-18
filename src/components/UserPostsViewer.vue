<script setup lang="ts">
import { ref, watch } from 'vue'

interface Props {
  user: any
  modelValue: boolean
}

const props = defineProps<Props>()
const emit = defineEmits(['update:modelValue'])

const posts = ref<any[]>([])
const loading = ref(false)

/* ===============================
   FETCH POSTS
================================ */
const fetchPosts = async () => {
  if (!props.user) return

  loading.value = true
  try {
    const res = await fetch(
      `https://jsonplaceholder.typicode.com/posts?userId=${props.user.id}`
    )
    posts.value = await res.json()
  } finally {
    loading.value = false
  }
}

/* ===============================
   WATCH OPEN
================================ */
watch(
  () => props.modelValue,
  value => {
    if (value) fetchPosts()
  }
)

/* ===============================
   CLOSE
================================ */
const close = () => {
  emit('update:modelValue', false)
}
</script>

<template>
  <div v-if="modelValue" class="posts-overlay">
    <VCard class="posts-card">

      <!-- HEADER -->
      <div class="posts-header">
        <div class="d-flex align-center gap-3">
          <VAvatar size="42" :image="user.avatar" />
          <div>
            <div class="font-weight-bold">{{ user.name }}</div>
            <div class="text-sm text-disabled">{{ user.email }}</div>
          </div>
        </div>

        <!-- CLOSE -->
        <VBtn
          icon
          variant="text"
          @click="close"
        >
          <VIcon icon="tabler-x" />
        </VBtn>
      </div>

      <!-- CONTENT -->
      <VCardText>
        <VProgressLinear
          v-if="loading"
          indeterminate
          color="primary"
          class="mb-4"
        />

        <div
          v-for="post in posts"
          :key="post.id"
          class="post-item"
        >
          <VCard class="mb-6">

            <!-- POST HEADER -->
            <VCardItem>
              <template #prepend>
                <VAvatar size="36" :image="user.avatar" />
              </template>

              <template #title>
                {{ post.title }}
              </template>
            </VCardItem>

            <!-- POST IMAGE -->
            <VImg
              :src="`https://picsum.photos/seed/${post.id}/900/400`"
              height="280"
              cover
            />

            <!-- POST BODY -->
            <VCardText>
              {{ post.body }}
            </VCardText>
          </VCard>
        </div>

        <div v-if="!loading && posts.length === 0" class="text-center text-disabled">
          No posts found
        </div>
      </VCardText>
    </VCard>
  </div>
</template>

<style scoped>
/* OVERLAY */
.posts-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.45);
  z-index: 999;
  display: flex;
  justify-content: center;
  align-items: flex-start;
  overflow-y: auto;
  padding: 40px 16px;
}

/* MAIN CARD */
.posts-card {
  width: 100%;
  max-width: 900px;
  border-radius: 16px;
}

/* HEADER */
.posts-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  border-bottom: 1px solid rgba(0,0,0,0.08);
}

/* POST */
.post-item {
  max-width: 100%;
}
</style>
