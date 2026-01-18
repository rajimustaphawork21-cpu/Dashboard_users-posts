<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useToast } from 'vue-toast-notification'
import type { VForm } from 'vuetify/components/VForm'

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
   FORM
================================ */
const form = ref<VForm>()

const title = ref('')
const body = ref('')
const status = ref('')
const user = ref<any>(null)

/* ===============================
   IMAGE
================================ */
const imageFile = ref<File | null>(null)
const imagePreview = ref<string | null>(null)

const onImageSelect = (file: File) => {
  imageFile.value = file
  imagePreview.value = URL.createObjectURL(file)
}

const handleDrop = (e: DragEvent) => {
  e.preventDefault()
  const file = e.dataTransfer?.files[0]
  if (!file || !file.type.startsWith('image/')) {
    showToast('Only image files allowed', 'error')
    return
  }
  onImageSelect(file)
}

const handleFileInput = (e: Event) => {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (file) onImageSelect(file)
}

const removeImage = () => {
  imageFile.value = null
  imagePreview.value = null
}

/* ===============================
   OPTIONS
================================ */
const statusOptions = ['Draft', 'Published']
const users = ref<any[]>([])
const loadingUsers = ref(false)

/* ===============================
   API
================================ */
const fetchUsers = async () => {
  loadingUsers.value = true
  const res = await fetch('https://jsonplaceholder.typicode.com/users')
  const data = await res.json()

  users.value = data.map((u: any) => ({
    ...u,
    avatar: `https://i.pravatar.cc/150?img=${u.id}`,
  }))

  loadingUsers.value = false
}

/* ===============================
   SUBMIT
================================ */
const submitForm = async () => {
  const { valid } = await form.value!.validate()
  if (!valid) {
    showToast('Fill all required fields', 'error')
    return
  }

  const payload = {
    title: title.value,
    body: body.value,
    status: status.value,
    userId: user.value.id,
    image: imageFile.value,
  }

  console.log('POST DATA:', payload)

  showToast('Post created successfully')
  form.value?.reset()
  removeImage()
}

onMounted(fetchUsers)
</script>


<template>
  <VCard class="pa-6 max-w-900 mx-auto">
    <h4 class="text-h5 font-weight-bold mb-6">
      Add New Post
    </h4>

    <VForm ref="form" lazy-validation>
      <VRow>

        <!-- TITLE -->
        <VCol cols="12">
          <AppTextField
            v-model="title"
            label="Post Title"
            :rules="[requiredValidator]"
          />
        </VCol>

        <!-- BODY -->
        <VCol cols="12">
          <AppTextarea
            v-model="body"
            label="Description"
            rows="4"
            :rules="[requiredValidator]"
          />
        </VCol>

        <!-- IMAGE DROP -->
        <VCol cols="12">
          <div
            class="drop-zone"
            @dragover.prevent
            @drop="handleDrop"
            @click="$refs.file.click()"
          >
            <input
              ref="file"
              type="file"
              hidden
              accept="image/*"
              @change="handleFileInput"
            />

            <template v-if="!imagePreview">
              <VIcon size="36">mdi-cloud-upload</VIcon>
              <p class="mt-2">Drag image or click to upload</p>
            </template>

            <template v-else>
              <div class="image-preview">
                <img :src="imagePreview" />
                <VBtn
                  icon
                  size="small"
                  color="error"
                  class="remove-btn"
                  @click.stop="removeImage"
                >
                  <VIcon>mdi-close</VIcon>
                </VBtn>
              </div>
            </template>
          </div>
        </VCol>

        <!-- STATUS -->
        <VCol cols="12" md="6">
          <VAutocomplete
            v-model="status"
            label="Status"
            :items="statusOptions"
            clearable
          >
            <template #item="{ item, props }">
              <VListItem v-bind="props">
                <VChip
                  size="small"
                  :color="item.value === 'Published' ? 'success' : 'secondary'"
                >
                  {{ item.value }}
                </VChip>
              </VListItem>
            </template>
          </VAutocomplete>
        </VCol>

        <!-- USER -->
        <VCol cols="12" md="6">
          <VAutocomplete
            v-model="user"
            label="Author"
            :items="users"
            item-title="name"
            return-object
            :loading="loadingUsers"
            clearable
          >
            <template #selection="{ item }">
              <div class="d-flex align-center gap-2">
                <VAvatar size="24" :image="item.raw.avatar" />
                {{ item.raw.name }}
              </div>
            </template>

            <template #item="{ item, props }">
              <VListItem v-bind="props">
                <template #prepend>
                  <VAvatar size="32" :image="item.raw.avatar" />
                </template>
                <VListItemTitle>{{ item.raw.name }}</VListItemTitle>
                <VListItemSubtitle>{{ item.raw.email }}</VListItemSubtitle>
              </VListItem>
            </template>
          </VAutocomplete>
        </VCol>

        <!-- ACTIONS -->
        <VCol cols="12" class="d-flex gap-4">
          <VBtn color="success" @click="submitForm">
            Save Post
          </VBtn>
          <VBtn variant="outlined" @click="form?.reset(); removeImage()">
            Reset
          </VBtn>
        </VCol>

      </VRow>
    </VForm>
  </VCard>
</template>


<style scoped>


.drop-zone {
  border: 2px dashed #cfd3d8;
  border-radius: 10px;
  padding: 30px;
  text-align: center;
  cursor: pointer;
  transition: 0.2s;
}

.drop-zone:hover {
  border-color: #7367f0;
}

.image-preview {
  position: relative;
  display: inline-block;
}

.image-preview img {
  max-height: 180px;
  border-radius: 8px;
}

.remove-btn {
  position: absolute;
  top: -10px;
  right: -10px;
}
</style>
