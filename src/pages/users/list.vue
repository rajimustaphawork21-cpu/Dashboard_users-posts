<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useToast } from 'vue-toast-notification'
import ConfirmDialog from '@/components/dialogs/ConfirmDialog.vue'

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

/* delete confirm */
const isDeleteDialogVisible = ref(false)
const selectedUser = ref<any>(null)

const viewedItem = ref<any>(null)
const editedItem = ref<any>(null)

/* ===============================
   TABLE HEADERS
================================ */
const headers = [
  { title: 'Full Name', key: 'name' },
  { title: 'Email', key: 'email' },
  { title: 'Phone', key: 'phone' },
  { title: 'Website', key: 'website' },
  { title: 'Status', key: 'status' },
  { title: 'Actions', key: 'actions', sortable: false },
]

/* ===============================
   API
================================ */
const fetchUsers = async () => {
  loading.value = true
  try {
    const res = await fetch('https://jsonplaceholder.typicode.com/users')
    const data = await res.json()

   users.value = data.map((user: any) => ({
  ...user,
  avatar: `https://i.pravatar.cc/150?img=${user.id}`,
  status: Math.random() > 0.5 ? 'Active' : 'Inactive',
}))

  } catch (error) {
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
    showToast('User updated successfully')
  }

  editDialog.value = false
}

/* DELETE */
const openDeleteDialog = (item: any) => {
  selectedUser.value = item
  isDeleteDialogVisible.value = true
}

const confirmDelete = (confirmed: boolean) => {
  if (confirmed && selectedUser.value) {
    users.value = users.value.filter(
      u => u.id !== selectedUser.value.id
    )
  }

  selectedUser.value = null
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
      <div class="d-flex align-center justify-space-between w-100">
        <h4 class="text-h5 font-weight-bold">
          Users List
        </h4>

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
        @click="$router.push('/users/add')"
      >
        Add User
      </VBtn>
      </div>
    </VCardItem>

    <!-- TABLE -->
    <VDataTable
      :headers="headers"
      :items="users"
      :loading="loading"
      :search="search"
      item-key="id"
      class="text-no-wrap font-weight-bold-headers"
    >

     <!-- FULL NAME + AVATAR -->
<template #item.name="{ item }">
  <div class="d-flex align-center gap-3">
    <VAvatar size="36">
      <VImg
        :src="item.avatar"
        @error="item.avatar = ''"
      >
        <template #placeholder>
          <VAvatar color="primary">
            {{ item.name.charAt(0).toUpperCase() }}
          </VAvatar>
        </template>
      </VImg>
    </VAvatar>

    <span class="font-weight-medium">
      {{ item.name }}
    </span>
  </div>
</template>


      <!-- WEBSITE -->
      <template #item.website="{ item }">
        <a
          :href="`https://${item.website}`"
          target="_blank"
          class="text-primary"
        >
          {{ item.website }}
        </a>
      </template>

      <!-- STATUS -->
      <template #item.status="{ item }">
        <VChip
          :color="item.status === 'Active' ? 'success' : 'error'"
          size="small"
          variant="tonal"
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

        <IconBtn @click="openEdit(item)">
          <VIcon icon="tabler-edit" color="info" />
        </IconBtn>

        <IconBtn @click="openDeleteDialog(item)">
          <VIcon icon="tabler-trash" color="error" />
        </IconBtn>
      </template>
    </VDataTable>
  </VCard>

  <!-- VIEW DIALOG -->
  <VDialog v-model="viewDialog" max-width="500">
    <VCard title="User Details">
      <VCardText>
        <VList density="compact">
          <VListItem title="Full Name" :subtitle="viewedItem?.name" />
          <VListItem title="Email" :subtitle="viewedItem?.email" />
          <VListItem title="Phone" :subtitle="viewedItem?.phone" />
          <VListItem title="Website" :subtitle="viewedItem?.website" />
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
  <VDialog v-model="editDialog" max-width="500">
    <VCard title="Edit User">
      <VCardText>
        <VTextField v-model="editedItem.name" label="Full Name" />
        <VTextField v-model="editedItem.email" label="Email" />
        <VTextField v-model="editedItem.phone" label="Phone" />
        <VTextField v-model="editedItem.website" label="Website" />
      </VCardText>

      <VCardActions class="justify-end gap-2">
        <VBtn variant="outlined" @click="editDialog = false">
          Cancel
        </VBtn>
        <VBtn color="success" @click="saveEdit">
          Save
        </VBtn>
      </VCardActions>
    </VCard>
  </VDialog>

  <!-- CONFIRM DELETE -->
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
