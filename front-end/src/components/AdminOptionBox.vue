<template>
  <b-card bg-variant="secondary" text-variant="white" :header="title.toUpperCase()" class="text-center">
    <router-link :to="{name: routeName}">
      <i :class="'fas fa-' + iconName + ' fa-5x'"></i>
    </router-link>
    <!-- MiniProj2: número de registos (opcional) -->
    <div v-if="count !== undefined && count !== null" class="mt-2">{{ count }} registo(s)</div>
  </b-card>
</template>

<script>
export default {
  name: "AdminOptionBox",
  props: ["routeName", "iconName", "title", "count"]
};
</script>
