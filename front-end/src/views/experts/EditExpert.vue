<template>
  <section class="page-section">
    <b-container>
      <HeaderPage title="Editar Especialista" />
      <b-row>
        <b-col cols="2"></b-col>
        <b-col cols="8">
          <p v-if="!expert" class="text-center text-muted">A carregar…</p>
          <ExpertForm v-else :expert="expert" submitText="ATUALIZAR" submitIcon="fa-edit" @submit="update" />
        </b-col>
        <b-col cols="2"></b-col>
      </b-row>
    </b-container>
  </section>
</template>

<script>
import { EDIT_EXPERT, FETCH_EXPERTS } from "@/store/experts/expert.constants";
import HeaderPage from "@/components/HeaderPage.vue";
import ExpertForm from "@/components/ExpertForm.vue";
import router from "@/router";
import { mapGetters } from "vuex";

export default {
  name: "EditExpert",
  components: {
    HeaderPage,
    ExpertForm
  },
  data: () => {
    return {
      expert: null
    };
  },
  computed: {
    ...mapGetters("expert", ["getExpertById", "getMessage"])
  },
  methods: {
    // PUT com o registo completo (o formulário envia todos os campos)
    update(expert) {
      this.$store.dispatch(`expert/${EDIT_EXPERT}`, expert).then(
        () => {
          this.$alert(this.getMessage, "Especialista atualizado!", "success");
          router.push({ name: "listExperts" });
        },
        err => {
          this.$alert(`${err.message}`, "Erro", "error");
        }
      );
    }
  },
  created() {
    const id = this.$route.params.expertId;
    const found = this.getExpertById(id);
    if (found) {
      this.expert = found;
      return;
    }
    // Página aberta diretamente (ou recarregada): obtém a lista primeiro
    this.$store.dispatch(`expert/${FETCH_EXPERTS}`).then(
      () => {
        this.expert = this.getExpertById(id);
        if (!this.expert) {
          this.$alert("O registo não foi encontrado!", "Erro", "error");
          router.push({ name: "listExperts" });
        }
      },
      err => this.$alert(`${err.message}`, "Erro", "error")
    );
  }
};
</script>
