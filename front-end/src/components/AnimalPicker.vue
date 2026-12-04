<template>
  <!-- MiniProj2: escolha de animais por grupo (v-model = lista de identificadores) -->
  <div>
    <p v-if="loading" class="text-muted">A carregar animais…</p>
    <p v-else-if="groups.length === 0" class="text-muted">
      Não há animais registados.
    </p>
    <div v-for="group in groups" :key="group.name" class="mb-2">
      <strong class="text-capitalize">{{ group.name }}</strong>
      <b-form-checkbox-group
        :checked="value"
        @input="$emit('input', $event)"
        :options="group.options"
        :state="state"
      ></b-form-checkbox-group>
    </div>
  </div>
</template>

<script>
import { FETCH_ANIMALS } from "@/store/animals/animal.constants";
import { mapGetters } from "vuex";

export default {
  name: "AnimalPicker",
  props: {
    value: { type: Array, default: () => [] },
    state: { type: Boolean, default: null }
  },
  data: function() {
    return { loading: false };
  },
  computed: {
    ...mapGetters("animal", ["getAnimals"]),
    groups() {
      const groups = {};
      for (const animal of this.getAnimals) {
        if (!groups[animal.group]) groups[animal.group] = [];
        groups[animal.group].push({ value: animal._id, text: animal.name });
      }
      return Object.keys(groups)
        .sort()
        .map(name => ({
          name,
          options: groups[name].sort((a, b) => a.text.localeCompare(b.text))
        }));
    }
  },
  created() {
    if (this.getAnimals.length === 0) {
      this.loading = true;
      this.$store
        .dispatch(`animal/${FETCH_ANIMALS}`)
        .catch(err => this.$alert(`${err.message}`, "Erro", "error"))
        .finally(() => (this.loading = false));
    }
  }
};
</script>
