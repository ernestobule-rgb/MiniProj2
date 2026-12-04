<template>
  <section class="page-section">
    <b-container>
      <HeaderPage title="Gestão de Patrocinadores" />
      <!--MENU TOPO-->
      <b-row class="mb-4">
        <b-col cols="1"></b-col>
        <b-col>
          <router-link :to="{ name: 'addSponsor' }" tag="button" class="btn btn-outline-success mr-2 mt-2">
            <i class="fas fa-plus-square"></i> ADICIONAR PATROCINADOR
          </router-link>
          <router-link :to="{ name: 'admin' }" tag="button" class="btn btn-outline-info mr-2 mt-2">
            <i class="fas fa-bars"></i> MENU PRINCIPAL
          </router-link>
        </b-col>
        <b-col cols="1"></b-col>
      </b-row>

      <!--PESQUISA E FILTRO-->
      <b-row class="mb-3">
        <b-col cols="1"></b-col>
        <b-col md="6">
          <label for="txtSearch" class="sr-only">Pesquisar</label>
          <input id="txtSearch" v-model="search" type="search" class="form-control" placeholder="pesquisar por nome, e-mail ou animal" />
        </b-col>
        <b-col md="3">
          <label for="sltLevel" class="sr-only">Nível</label>
          <select id="sltLevel" v-model="level" class="form-control">
            <option value="">Todos os níveis</option>
            <option v-for="(label, code) in levels" :key="code" :value="code">{{ label }}</option>
          </select>
        </b-col>
        <b-col class="pt-2 text-muted">{{ filtered.length }} de {{ sponsors.length }}</b-col>
      </b-row>

      <!--TABLE-->
      <b-row>
        <b-col cols="1"></b-col>
        <b-col>
          <table class="table table-striped">
            <caption class="sr-only">Lista de patrocinadores</caption>
            <thead class="thead-dark">
              <tr>
                <th scope="col" :aria-sort="sortType === 1 ? 'ascending' : 'descending'">
                  NOME
                  <i class="fas fa-arrow-up" v-if="sortType === 1" @click="sort()"></i>
                  <i class="fas fa-arrow-down" v-else @click="sort()"></i>
                </th>
                <th scope="col">TIPO</th>
                <th scope="col">NÍVEL</th>
                <th scope="col">ANIMAIS</th>
                <th scope="col">AÇÕES</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="sponsor of filtered" :key="sponsor._id">
                <td class="pt-3">
                  <RecordAvatar :src="sponsor.logo" :name="sponsor.name" :size="36" class="mr-2" />
                  {{ sponsor.name }}
                </td>
                <td class="pt-4">{{ types[sponsor.type] }}</td>
                <td class="pt-4">
                  <span :class="'badge level-' + sponsor.level">{{ levels[sponsor.level] }}</span>
                </td>
                <td class="pt-4">{{ animalNames(sponsor) }}</td>
                <td>
                  <router-link
                    :to="{ name: 'editSponsor', params: { sponsorId: sponsor._id } }"
                    tag="button"
                    class="btn btn-outline-success mr-2 mt-2"
                  >
                    <i class="fas fa-edit"></i> EDITAR
                  </router-link>
                  <button @click="viewSponsor(sponsor._id)" type="button" class="btn btn-outline-success mr-2 mt-2">
                    <i class="fas fa-search"></i> VER
                  </button>
                  <button @click="removeSponsor(sponsor._id)" type="button" class="btn btn-outline-danger mr-2 mt-2">
                    <i class="fas fa-trash-alt"></i> REMOVER
                  </button>
                </td>
              </tr>
              <tr v-if="filtered.length === 0">
                <td colspan="5" class="text-center text-muted">
                  {{ sponsors.length === 0 ? "Ainda não há patrocinadores." : "Nenhum registo corresponde à pesquisa." }}
                </td>
              </tr>
            </tbody>
          </table>
        </b-col>
        <b-col cols="1"></b-col>
      </b-row>
    </b-container>
  </section>
</template>

<script>
import { FETCH_SPONSORS, REMOVE_SPONSOR } from "@/store/sponsors/sponsor.constants";
import HeaderPage from "@/components/HeaderPage.vue";
import RecordAvatar from "@/components/RecordAvatar.vue";
import { SPONSOR_TYPES, SPONSOR_LEVELS, escapeHtml } from "@/labels";
import { mapGetters } from "vuex";

export default {
  name: "ListSponsors",
  components: {
    HeaderPage,
    RecordAvatar
  },
  data: function() {
    return {
      sponsors: [],
      sortType: 1,
      search: "",
      level: "",
      types: SPONSOR_TYPES,
      levels: SPONSOR_LEVELS
    };
  },
  computed: {
    ...mapGetters("sponsor", ["getSponsors", "getMessage"]),
    filtered() {
      const text = this.search.trim().toLowerCase();
      return this.sponsors.filter(sponsor => {
        if (this.level && sponsor.level !== this.level) return false;
        if (!text) return true;
        return [sponsor.name, sponsor.email, this.animalNames(sponsor)].join(" ").toLowerCase().includes(text);
      });
    }
  },
  methods: {
    fetchSponsors() {
      this.$store.dispatch(`sponsor/${FETCH_SPONSORS}`).then(
        () => {
          this.sponsors = [...this.getSponsors];
          this.sponsors.sort(this.compareNames);
        },
        err => {
          this.$alert(`${err.message}`, "Erro", "error");
        }
      );
    },
    animalNames(sponsor) {
      return sponsor.animals.map(animal => animal.name).join(", ");
    },
    sort() {
      this.sortType *= -1;
      this.sponsors.sort(this.compareNames);
    },
    compareNames(s1, s2) {
      return s1.name.localeCompare(s2.name) * this.sortType;
    },
    viewSponsor(id) {
      const sponsor = this.sponsors.find(sponsor => sponsor._id === id);
      this.$fire({
        title: escapeHtml(sponsor.name),
        html: this.generateTemplate(sponsor),
        imageUrl: sponsor.logo || undefined,
        imageWidth: 120,
        imageAlt: "Logótipo"
      });
    },
    generateTemplate(sponsor) {
      const date = new Date(sponsor.start_date).toLocaleDateString("pt-PT");
      let response = `
        <h5>${this.types[sponsor.type]} · nível ${this.levels[sponsor.level]}</h5>
        <p>Patrocinador desde ${date}</p>
        <p><b>Animais apoiados:</b> ${escapeHtml(this.animalNames(sponsor))}</p>
        <p><b>E-mail:</b> <a href="mailto:${escapeHtml(sponsor.email)}">${escapeHtml(sponsor.email)}</a></p>
      `;
      if (sponsor.website) {
        response += `<p><b>Website:</b> <a href="${escapeHtml(sponsor.website)}" target="_blank" rel="noopener">${escapeHtml(sponsor.website)}</a></p>`;
      }
      if (sponsor.message) {
        response += `<blockquote class="blockquote"><p>«${escapeHtml(sponsor.message)}»</p></blockquote>`;
      }
      return response;
    },
    removeSponsor(id) {
      this.$confirm("Se sim, clique em OK", "Deseja mesmo remover o patrocinador?", "warning", {
        confirmButtonText: "OK",
        cancelButtonText: "Cancelar"
      }).then(
        () => {
          this.$store.dispatch(`sponsor/${REMOVE_SPONSOR}`, id).then(
            () => {
              this.$alert(this.getMessage, "Patrocinador removido!", "success");
              this.fetchSponsors();
            },
            err => this.$alert(`${err.message}`, "Erro", "error")
          );
        },
        () => {
          this.$alert("Remoção cancelada!", "Informação", "info");
        }
      );
    }
  },
  created() {
    this.fetchSponsors();
  }
};
</script>

<style scoped>
.level-bronze {
  background-color: #8c5a2b;
  color: #fff;
}
.level-silver {
  background-color: #6c757d;
  color: #fff;
}
.level-gold {
  background-color: #7a5c00;
  color: #fff;
}
</style>
