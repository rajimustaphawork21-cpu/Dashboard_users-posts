<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useToast } from 'vue-toast-notification'
import ConfirmDialog from '@/components/dialogs/ConfirmDialog.vue'
import UserPostsViewer from '@/components/UserPostsViewer.vue'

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

/* dialogs */
const viewDialog = ref(false)
const editDialog = ref(false)

/* selected */
const viewedItem = ref<any>(null)
const editedItem = ref<any>(null)

/* posts viewer */
const showPostsViewer = ref(false)
const selectedUser = ref<any>(null)

/* delete confirm */
const isDeleteDialogVisible = ref(false)
const userToDelete = ref<any>(null)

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
  } catch {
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
  const index = users.value.findIndex(u => u.id === editedItem.value.id)
  if (index !== -1) {
    users.value[index] = editedItem.value
    showToast('User updated successfully', 'success')
  }
  editDialog.value = false
}

const openUserPosts = (user: any) => {
  selectedUser.value = user
  showPostsViewer.value = true
}

/* ===============================
   DELETE CONFIRM
================================ */
const openDeleteDialog = (item: any) => {
  userToDelete.value = item
  isDeleteDialogVisible.value = true
}

const confirmDelete = (confirmed: boolean) => {
  if (confirmed && userToDelete.value) {
    users.value = users.value.filter(
      u => u.id !== userToDelete.value.id
    )
    showToast('User deleted successfully', 'success')
  }
  userToDelete.value = null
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
        <h4 class="text-h5 font-weight-bold">Users and Posts</h4>
        

        <VTextField
          v-model="search"
          placeholder="Search user..."
          prepend-inner-icon="tabler-search"
          density="compact"
          hide-details
          clearable
          style="max-width: 260px"
        />
        
      </div>

      
    </VCardItem>

    <!-- TABLE -->
    <VDataTable
      :headers="headers"
      :items="users"
      :search="search"
      :loading="loading"
      item-key="id"
      class="font-weight-bold-headers"
      :header-props="{ style: 'font-weight: bold; font-size: 16px' }"
    >
      <!-- USER -->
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

      <!-- POSTS COUNT -->
      <template #item.postsCount="{ item }">
        <VChip
          color="success"
          variant="tonal"
          size="small"
          class="cursor-pointer"
          @click="openUserPosts(item)"
        >
          {{ item.postsCount }}
        </VChip>
      </template>

      <!-- ACTIONS -->
      <template #item.actions="{ item }">
        <IconBtn @click="openView(item)">
          <VIcon icon="tabler-eye"
          color="success" />
        </IconBtn>

        <IconBtn @click="openEdit(item)">
          <VIcon icon="tabler-edit"
          color="info" />
        </IconBtn>

        <IconBtn @click="openDeleteDialog(item)">
          <VIcon icon="tabler-trash"
          color="error" />
        </IconBtn>
      </template>
    </VDataTable>
  </VCard>

  <!-- POSTS VIEWER -->
  <UserPostsViewer
    v-model="showPostsViewer"
    :user="selectedUser"
  />

  <!-- VIEW DIALOG -->
  <VDialog v-model="viewDialog" max-width="450">
    <VCard title="User Details">
      <VCardText class="text-center">
        <VAvatar size="80" :image="viewedItem?.avatar" class="mb-4" />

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

  <!-- EDIT DIALOG -->
  <VDialog v-model="editDialog" max-width="450">
    <VCard title="Edit User">
      <VCardText>
        <VTextField v-model="editedItem.username" label="Username" />
        <VTextField v-model="editedItem.email" label="Email" />
        <VTextField v-model="editedItem.phone" label="Phone" />
      </VCardText>

      <VCardActions class="justify-end">
        <VBtn variant="outlined" @click="editDialog = false">
          Cancel
        </VBtn>
        <VBtn color="success" @click="saveEdit">
          Save
        </VBtn>
      </VCardActions>
    </VCard>
  </VDialog>

  <!-- DELETE CONFIRM -->
  <ConfirmDialog
    v-model:isDialogVisible="isDeleteDialogVisible"
    confirmation-question="Are you sure you want to delete this user?"
    confirm-title="Deleted!"
    confirm-msg="The user has been deleted successfully."
    cancel-title="Cancelled"
    cancel-msg="Delete operation cancelled."
    @confirm="confirmDelete"
  />
</template>


<style scoped>
.font-weight-bold-headers th {
  font-weight: 900;
}
</style>

