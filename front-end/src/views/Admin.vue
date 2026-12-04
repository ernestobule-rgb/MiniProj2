<template>
  <section class="page-section">
    <b-container fluid>
      <HeaderPage title="Gestão do Animalec"/>

      <b-row>
        <b-col cols="4"></b-col>
        <b-col cols="4">
          <b-card-group deck>
            <AdminOptionBox routeName="listUsers" iconName="users" title="Utilizadores"/>
            <AdminOptionBox routeName="listAnimals" iconName="dog"  title="Animais"/>
          </b-card-group>
          <b-card-group deck class="mt-3">
            <AdminOptionBox routeName="listQuizzes" iconName="file-alt"  title="Quizzes"/>
            <AdminOptionBox routeName="listQuestions" iconName="question-circle"  title="Questões"/>
          </b-card-group>
          <!-- MiniProj2: novas entidades -->
          <b-card-group deck class="mt-3">
            <AdminOptionBox routeName="listSponsors" iconName="handshake" title="Patrocinadores" :count="sponsorCount"/>
            <AdminOptionBox routeName="listExperts" iconName="user-graduate" title="Especialistas" :count="expertCount"/>
          </b-card-group>
        </b-col>
        <b-col cols="4"></b-col>
      </b-row>
    </b-container>
  </section>
</template>
<script>
import HeaderPage from "@/components/HeaderPage.vue";
import AdminOptionBox from "@/components/AdminOptionBox.vue";

import { FETCH_SPONSORS } from "@/store/sponsors/sponsor.constants";
import { FETCH_EXPERTS } from "@/store/experts/expert.constants";

export default {
  components: {
    HeaderPage,
    AdminOptionBox
  },
  data: function() {
    return {
      sponsorCount: null,
      expertCount: null
    };
  },
  created() {
    // MiniProj2: número de patrocinadores e de especialistas nos cartões
    this.$store
      .dispatch(`sponsor/${FETCH_SPONSORS}`)
      .then(res => (this.sponsorCount = res.body.length), () => {});
    this.$store
      .dispatch(`expert/${FETCH_EXPERTS}`)
      .then(res => (this.expertCount = res.body.length), () => {});
  }
};
</script>