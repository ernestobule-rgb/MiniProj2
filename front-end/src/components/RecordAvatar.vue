<template>
  <!-- MiniProj2: logótipo ou fotografia; sem imagem (ou se falhar), mostra as iniciais -->
  <img
    v-if="src && !failed"
    :src="src"
    :alt="'Imagem de ' + name"
    class="record-avatar"
    :style="{ width: size + 'px', height: size + 'px' }"
    @error="failed = true"
  />
  <span
    v-else
    class="record-avatar record-avatar--initials"
    :style="{ width: size + 'px', height: size + 'px', lineHeight: size + 'px', fontSize: size / 2.6 + 'px' }"
    :title="name"
    >{{ letters }}</span
  >
</template>

<script>
import { initials } from "@/labels";

export default {
  name: "RecordAvatar",
  props: {
    src: { type: String, default: "" },
    name: { type: String, default: "" },
    size: { type: Number, default: 40 }
  },
  data: function() {
    return { failed: false };
  },
  computed: {
    letters() {
      return initials(this.name);
    }
  },
  watch: {
    src() {
      this.failed = false;
    }
  }
};
</script>

<style scoped>
.record-avatar {
  display: inline-block;
  border-radius: 50%;
  object-fit: cover;
  vertical-align: middle;
}
.record-avatar--initials {
  background-color: #2c3e50;
  color: #fff;
  text-align: center;
  font-weight: 700;
}
</style>
