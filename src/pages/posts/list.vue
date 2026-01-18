<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useToast } from 'vue-toast-notification'

const toast = useToast()

/* ===============================
   STATE
================================ */
const posts = ref<any[]>([])
const loading = ref(false)
const search = ref('')

/* dialogs */
const viewDialog = ref(false)
const editedItem = ref<any>(null)

/* ===============================
   TABLE HEADERS
================================ */
const headers = [
  { title: 'Post', key: 'title' },
  { title: 'User', key: 'user' },
  { title: 'Description', key: 'body' },
  { title: 'Status', key: 'status' },
  { title: 'Actions', key: 'actions', sortable: false },
]

/* ===============================
   API
================================ */
const fetchPosts = async () => {
  loading.value = true
  try {
    const [postsRes, usersRes] = await Promise.all([
      fetch('https://jsonplaceholder.typicode.com/posts'),
      fetch('https://jsonplaceholder.typicode.com/users'),
    ])

    const postsData = await postsRes.json()
    const usersData = await usersRes.json()

    posts.value = postsData.map((post: any) => {
      const user = usersData.find((u: any) => u.id === post.userId)

      return {
        ...post,
        user: user?.username || 'Unknown',
        avatar: `https://i.pravatar.cc/150?u=${post.userId}`,
        image: `https://picsum.photos/seed/${post.id}/100/70`,
        status: post.id % 2 === 0 ? 'Published' : 'Draft',
      }
    })
  } finally {
    loading.value = false
  }
}

/* ===============================
   ACTIONS
================================ */
const openView = (item: any) => {
  editedItem.value = item
  viewDialog.value = true
}

const deletePost = (id: number) => {
  posts.value = posts.value.filter(p => p.id !== id)
  toast.error('Post deleted')
}

/* ===============================
   LIFECYCLE
================================ */
onMounted(fetchPosts)
</script>
<template>
  <VCard>

    <!-- HEADER -->
    <VCardItem>
      <div class="d-flex align-center justify-space-between w-100">
        <h4 class="text-h5 font-weight-bold">Posts</h4>

         <VTextField
          v-model="search"
          placeholder="Search user..."
          prepend-inner-icon="tabler-search"
          density="compact"
          hide-details
          clearable
          style="max-width: 260px"
        />
        
         <VBtn
        color="primary"
        prepend-icon="tabler-plus"
        @click="$router.push('/posts/add')"
      >
        Add Post
      </VBtn>
      </div>
    </VCardItem>

    <!-- TABLE -->
    <VDataTable
      :headers="headers"
      :items="posts"
      :loading="loading"
      :search="search"
      item-key="id"
      class="text-no-wrap font-weight-bold-headers"
    >

      <!-- POST (IMAGE + TITLE) -->
      <template #item.title="{ item }">
        <div class="d-flex align-center gap-3">
          <VAvatar size="38" rounded :image="item.image" />
          <span class="font-weight-medium">
            {{ item.title }}
          </span>
        </div>
      </template>

      <!-- USER -->
      <template #item.user="{ item }">
        <div class="d-flex align-center gap-2">
          <VAvatar size="28" :image="item.avatar" />
          <span>{{ item.user }}</span>
        </div>
      </template>

      <!-- DESCRIPTION -->
      <template #item.body="{ item }">
  <span
    class="text-truncate d-inline-block"
    style="max-width: 260px"
    :title="item.body"
  >
    {{ item.body }}
  </span>
</template>

      <!-- STATUS -->
      <template #item.status="{ item }">
        <VChip
          :color="item.status === 'Published' ? 'success' : 'warning'"
          variant="tonal"
          size="small"
        >
          {{ item.status }}
        </VChip>
      </template>

      <!-- ACTIONS -->
      <template #item.actions="{ item }">
        <IconBtn @click="openView(item)">
          <VIcon icon="tabler-eye"
           color="success" />
        </IconBtn>

        <IconBtn @click="deletePost(item.id)">
          <VIcon icon="tabler-trash" color="error" />
        </IconBtn>
      </template>

    </VDataTable>
  </VCard>

  <!-- VIEW DIALOG -->
  <VDialog v-model="viewDialog" max-width="600">
    <VCard title="Post Details">
      <VCardText>
        <VImg
          :src="editedItem?.image"
          height="180"
          class="mb-4 rounded"
          cover
        />

        <h5 class="font-weight-bold mb-2">
          {{ editedItem?.title }}
        </h5>

        <p class="text-body-2">
          {{ editedItem?.body }}
        </p>
      </VCardText>

      <VCardActions class="justify-end">
        <VBtn @click="viewDialog = false">Close</VBtn>
      </VCardActions>
    </VCard>
  </VDialog>
</template>
