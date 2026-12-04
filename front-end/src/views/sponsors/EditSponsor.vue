<template>
  <section class="page-section">
    <b-container>
      <HeaderPage title="Editar Patrocinador" />
      <b-row>
        <b-col cols="2"></b-col>
        <b-col cols="8">
          <p v-if="!sponsor" class="text-center text-muted">A carregar…</p>
          <SponsorForm v-else :sponsor="sponsor" submitText="ATUALIZAR" submitIcon="fa-edit" @submit="update" />
        </b-col>
        <b-col cols="2"></b-col>
      </b-row>
    </b-container>
  </section>
</template>

<script>
import { EDIT_SPONSOR, FETCH_SPONSORS } from "@/store/sponsors/sponsor.constants";
import HeaderPage from "@/components/HeaderPage.vue";
import SponsorForm from "@/components/SponsorForm.vue";
import router from "@/router";
import { mapGetters } from "vuex";

export default {
  name: "EditSponsor",
  components: {
    HeaderPage,
    SponsorForm
  },
  data: () => {
    return {
      sponsor: null
    };
  },
  computed: {
    ...mapGetters("sponsor", ["getSponsorById", "getMessage"])
  },
  methods: {
    // PUT com o registo completo (o formulário envia todos os campos)
    update(sponsor) {
      this.$store.dispatch(`sponsor/${EDIT_SPONSOR}`, sponsor).then(
        () => {
          this.$alert(this.getMessage, "Patrocinador atualizado!", "success");
          router.push({ name: "listSponsors" });
        },
        err => {
          this.$alert(`${err.message}`, "Erro", "error");
        }
      );
    }
  },
  created() {
    const id = this.$route.params.sponsorId;
    const found = this.getSponsorById(id);
    if (found) {
      this.sponsor = found;
      return;
    }
    // Página aberta diretamente (ou recarregada): obtém a lista primeiro
    this.$store.dispatch(`sponsor/${FETCH_SPONSORS}`).then(
      () => {
        this.sponsor = this.getSponsorById(id);
        if (!this.sponsor) {
          this.$alert("O registo não foi encontrado!", "Erro", "error");
          router.push({ name: "listSponsors" });
        }
      },
      err => this.$alert(`${err.message}`, "Erro", "error")
    );
  }
};
</script>
