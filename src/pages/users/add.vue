<script setup lang="ts">
import { ref } from 'vue'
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
   FORM STATE
================================ */
const form = ref<VForm>()

const fullName = ref('')
const email = ref('')
const phone = ref('')
const website = ref('')
const status = ref('')

/* ===============================
   STATUS AUTOCOMPLETE
================================ */
const statusOptions = ['Active', 'Inactive']

/* ===============================
   ACTIONS
================================ */
const submitForm = async () => {
  const { valid } = await form.value!.validate()

  if (!valid) {
    showToast('Please fill all required fields', 'error')
    return
  }

  // simulate API save
  console.log({
    fullName: fullName.value,
    email: email.value,
    phone: phone.value,
    website: website.value,
    status: status.value,
  })

  showToast('User added successfully', 'success')
  form.value?.reset()
}
</script>


<template>
  <VCard class="pa-6 max-w-700 mx-auto">
    <h4 class="text-h5 font-weight-bold mb-6">
      Add New User
    </h4>

    <VForm ref="form" lazy-validation>
      <VRow>
        <!-- FULL NAME -->
        <VCol cols="12">
          <AppTextField
            v-model="fullName"
            label="Full Name"
            placeholder="John Doe"
            :rules="[requiredValidator]"
          />
        </VCol>

        <!-- EMAIL -->
        <VCol cols="12">
          <AppTextField
            v-model="email"
            label="Email"
            placeholder="john@email.com"
            :rules="[requiredValidator, emailValidator]"
          />
        </VCol>

        <!-- PHONE -->
        <VCol cols="12">
          <AppTextField
            v-model="phone"
            label="Phone"
            placeholder="+1 234 567 890"
            :rules="[requiredValidator]"
          />
        </VCol>

        <!-- WEBSITE -->
        <VCol cols="12">
          <AppTextField
            v-model="website"
            label="Website"
            placeholder="example.com"
          />
        </VCol>

        <!-- STATUS (AUTOCOMPLETE INPUT) -->
        <VCol cols="12">
          <VAutocomplete
            v-model="status"
            label="Status"
            placeholder="Type status..."
            :items="statusOptions"
            clearable
          >
            <template #item="{ item, props }">
              <VListItem v-bind="props">
                <VChip
                  :color="item.value === 'Active' ? 'success' : 'error'"
                  size="small"
                >
                  {{ item.value }}
                </VChip>
              </VListItem>
            </template>
          </VAutocomplete>
        </VCol>

        <!-- ACTIONS -->
        <VCol cols="12" class="d-flex gap-4">
          <VBtn color="success" @click="submitForm">
            Save
          </VBtn>

          <VBtn
            variant="outlined"
            color="secondary"
            @click="form?.reset()"
          >
            Reset
          </VBtn>
        </VCol>
      </VRow>
    </VForm>
  </VCard>
</template>
