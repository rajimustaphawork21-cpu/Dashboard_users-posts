<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useToast } from 'vue-toast-notification'

/* ===============================
   TOAST
================================ */
const toast = useToast()


const showToast = (
  message: string,
  type: 'success' | 'error' | 'info' = 'success'
) => {
  toast[type](message, {
    position: 'top-right',
    duration: 4000,
    dismissible: true,
  })
}

/* ===============================
   STATE
================================ */
const users = ref<any[]>([])
const loading = ref(false)
const search = ref('')
const itemsPerPage = ref(5)
const page = ref(1)



/* dialogs */
const viewDialog = ref(false)
const editDialog = ref(false)

const viewedItem = ref<any>(null)
const editedItem = ref<any>(null)

/* ===============================
   TABLE HEADERS
================================ */
const headers = [
  { title: 'Username', key: 'username' },
  { title: 'Email', key: 'email' },
  { title: 'Phone', key: 'phone' },
  { title: 'Posts Count', key: 'postsCount' },
  { title: 'Actions', key: 'actions', sortable: false },
]

/* ===============================
   API
================================ */
const fetchUsers = async () => {
  loading.value = true
  try {
    const [usersRes, postsRes] = await Promise.all([
      fetch('https://jsonplaceholder.typicode.com/users'),
      fetch('https://jsonplaceholder.typicode.com/posts'),
    ])

    const usersData = await usersRes.json()
    const postsData = await postsRes.json()

   users.value = usersData.map((user: any) => ({
  ...user,
  avatar: `https://i.pravatar.cc/150?img=${user.id}`,
  postsCount: postsData.filter(
    (post: any) => post.userId === user.id
  ).length,
}))
  } catch (err) {
    showToast('Failed to load users', 'error')
  } finally {
    loading.value = false
  }
}

/* ===============================
   ACTIONS
================================ */
const openView = (item: any) => {
  viewedItem.value = item
  viewDialog.value = true
}

const openEdit = (item: any) => {
  editedItem.value = { ...item }
  editDialog.value = true
}

const saveEdit = () => {
  const index = users.value.findIndex(
    u => u.id === editedItem.value.id
  )

  if (index !== -1) {
    users.value[index] = editedItem.value
    showToast('User updated successfully', 'success')
  }

  editDialog.value = false
}

const deleteUser = (id: number) => {
  users.value = users.value.filter(u => u.id !== id)
  showToast('User deleted', 'error')
}

const imageFile = ref<File | null>(null)

const onImageUpload = (files: File[]) => {
  const file = files?.[0]
  if (!file) return

  imageFile.value = file
  editedItem.value.avatar = URL.createObjectURL(file)
}

const removeAvatar = () => {
  editedItem.value.avatar = ''
  imageFile.value = null
}


/* ===============================
   LIFECYCLE
================================ */
onMounted(fetchUsers)
</script>



<template>
  <VCard>
  <!-- HEADER -->
  <VCardItem>
    <div class="d-flex align-center justify-space-between w-100 gap-4">

      <!-- LEFT: TITLE -->
      <h4 class="text-h5 font-weight-bold">
        Users
      </h4>

      <!-- RIGHT: SEARCH + ADD -->
      <div class="d-flex align-center gap-3">

        <!-- SEARCH -->
        <VTextField
          v-model="search"
          placeholder="Search user..."
          prepend-inner-icon="tabler-search"
          density="compact"
          hide-details
          clearable
          style="width: 240px"
        />

        <!-- ADD USER -->
        <VBtn
          color="primary"
          prepend-icon="tabler-plus"
          @click="openCreate"
        >
          Add User
        </VBtn>

      </div>
    </div>
  </VCardItem>

  <!-- TABLE -->
  <VDataTable
    :headers="headers"
    :items="users"
    :loading="loading"
    item-key="id"
    :search="search"
    class="text-no-wrap font-weight-bold-headers"
  >
    <!-- table slots -->
 
      <!-- USERNAME and avatr  -->
      <template #item.username="{ item }">
  <div class="d-flex align-center gap-3">
    <VAvatar size="36">
  <VImg
    :src="item.avatar"
    @error="item.avatar = ''"
  >
    <template #placeholder>
      <VAvatar color="primary">
        {{ item.username.charAt(0).toUpperCase() }}
      </VAvatar>
    </template>
  </VImg>
</VAvatar>

    <span class="font-weight-medium">
      {{ item.username }}
    </span>
  </div>
</template>

      <!-- EMAIL -->
      <template #item.email="{ item }">
        {{ item.email }}
      </template>

      <!-- PHONE -->
      <template #item.phone="{ item }">
        {{ item.phone }}
      </template>

      <!-- POSTS COUNT -->
      <template #item.postsCount="{ item }">
        <VChip
          color="primary"
          variant="tonal"
          size="small"
        >
          {{ item.postsCount }}
        </VChip>
      </template>

      <!-- ACTIONS -->
      <template #item.actions="{ item }">
        <IconBtn @click="openView(item)">
          <VIcon icon="tabler-eye" />
        </IconBtn>

        <IconBtn @click="openEdit(item)">
          <VIcon icon="tabler-edit" />
        </IconBtn>

        <IconBtn @click="deleteUser(item.id)">
          <VIcon icon="tabler-trash" />
        </IconBtn>
      </template>

    </VDataTable>
  </VCard>

  <!-- VIEW USER DIALOG -->
  <VDialog v-model="viewDialog" max-width="500">
    <VCard title="User Details">
      <VCardText class="text-center">
  <VAvatar
    size="80"
    :image="viewedItem?.avatar"
    class="mb-4"
  />

  <VList density="compact">
    <VListItem title="Username" :subtitle="viewedItem?.username" />
    <VListItem title="Email" :subtitle="viewedItem?.email" />
    <VListItem title="Phone" :subtitle="viewedItem?.phone" />
  </VList>
</VCardText>

      <VCardActions class="justify-end">
        <VBtn variant="outlined" @click="viewDialog = false">
          Close
        </VBtn>
      </VCardActions>
    </VCard>
  </VDialog>

  <!-- EDIT USER DIALOG -->
  <VDialog v-model="editDialog" max-width="500">
    <VCard class="mb-6">
  <VCardItem>
    <template #title>User Photo</template>

    <template #append>
      <span
        v-if="editedItem?.avatar"
        class="text-error cursor-pointer text-sm"
        @click="removeAvatar"
      >
        Remove
      </span>
    </template>
  </VCardItem>

  <VCardText>
    <div v-if="editedItem?.avatar" class="mb-4 text-center">
      <VAvatar
        size="96"
        :image="editedItem.avatar"
      />
    </div>

    <DropZone
      label="Drop image here or click to upload"
      @update:model-value="onImageUpload"
    />
  </VCardText>
</VCard>

    <VCard title="Edit User">
      <VCardText>
        <VRow>
          <VCol cols="12">
            <AppTextField
              v-model="editedItem.username"
              label="Username"
            />
          </VCol>

          <VCol cols="12">
            <AppTextField
              v-model="editedItem.email"
              label="Email"
            />
          </VCol>

          <VCol cols="12">
            <AppTextField
              v-model="editedItem.phone"
              label="Phone"
            />
          </VCol>
        </VRow>
      </VCardText>

      <VCardActions class="justify-end gap-2">
        <VBtn
          variant="outlined"
          @click="editDialog = false"
        >
          Cancel
        </VBtn>

        <VBtn
          color="success"
          @click="saveEdit"
        >
          Save
        </VBtn>
      </VCardActions>
    </VCard>
  </VDialog>
</template>


<style scoped>
.font-weight-bold-headers th {
  font-weight: 900;
}
</style>

