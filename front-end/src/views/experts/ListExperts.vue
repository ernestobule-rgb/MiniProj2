<template>
  <section class="page-section">
    <b-container>
      <HeaderPage title="Gestão de Especialistas" />
      <!--MENU TOPO-->
      <b-row class="mb-4">
        <b-col cols="1"></b-col>
        <b-col>
          <router-link :to="{ name: 'addExpert' }" tag="button" class="btn btn-outline-success mr-2 mt-2">
            <i class="fas fa-plus-square"></i> ADICIONAR ESPECIALISTA
          </router-link>
          <router-link :to="{ name: 'admin' }" tag="button" class="btn btn-outline-info mr-2 mt-2">
            <i class="fas fa-bars"></i> MENU PRINCIPAL
          </router-link>
        </b-col>
        <b-col cols="1"></b-col>
      </b-row>

      <!--PESQUISA E FILTRO POR GRUPO-->
      <b-row class="mb-3">
        <b-col cols="1"></b-col>
        <b-col md="6">
          <label for="txtSearch" class="sr-only">Pesquisar</label>
          <input id="txtSearch" v-model="search" type="search" class="form-control" placeholder="pesquisar por nome, especialidade ou instituição" />
        </b-col>
        <b-col md="3">
          <label for="sltGroup" class="sr-only">Grupo</label>
          <select id="sltGroup" v-model="group" class="form-control">
            <option value="">Todos os grupos</option>
            <option v-for="name in groups" :key="name" :value="name">{{ name }}</option>
          </select>
        </b-col>
        <b-col class="pt-2 text-muted">{{ filtered.length }} de {{ experts.length }}</b-col>
      </b-row>

      <!--TABLE-->
      <b-row>
        <b-col cols="1"></b-col>
        <b-col>
          <table class="table table-striped">
            <caption class="sr-only">Lista de especialistas</caption>
            <thead class="thead-dark">
              <tr>
                <th scope="col" :aria-sort="sortType === 1 ? 'ascending' : 'descending'">
                  NOME
                  <i class="fas fa-arrow-up" v-if="sortType === 1" @click="sort()"></i>
                  <i class="fas fa-arrow-down" v-else @click="sort()"></i>
                </th>
                <th scope="col">ESPECIALIDADE</th>
                <th scope="col">ÂMBITO</th>
                <th scope="col">AÇÕES</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="expert of filtered" :key="expert._id">
                <td class="pt-3">
                  <RecordAvatar :src="expert.photo" :name="expert.name" :size="36" class="mr-2" />
                  {{ expert.name }}
                </td>
                <td class="pt-4">{{ expert.specialty }}</td>
                <td class="pt-4">{{ scopeText(expert) }}</td>
                <td>
                  <router-link
                    :to="{ name: 'editExpert', params: { expertId: expert._id } }"
                    tag="button"
                    class="btn btn-outline-success mr-2 mt-2"
                  >
                    <i class="fas fa-edit"></i> EDITAR
                  </router-link>
                  <button @click="viewExpert(expert._id)" type="button" class="btn btn-outline-success mr-2 mt-2">
                    <i class="fas fa-search"></i> VER
                  </button>
                  <button @click="removeExpert(expert._id)" type="button" class="btn btn-outline-danger mr-2 mt-2">
                    <i class="fas fa-trash-alt"></i> REMOVER
                  </button>
                </td>
              </tr>
              <tr v-if="filtered.length === 0">
                <td colspan="4" class="text-center text-muted">
                  {{ experts.length === 0 ? "Ainda não há especialistas." : "Nenhum registo corresponde à pesquisa." }}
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
import { FETCH_EXPERTS, REMOVE_EXPERT } from "@/store/experts/expert.constants";
import HeaderPage from "@/components/HeaderPage.vue";
import RecordAvatar from "@/components/RecordAvatar.vue";
import { EXPERT_TITLES, EXPERT_SCOPES, escapeHtml } from "@/labels";
import { mapGetters } from "vuex";

export default {
  name: "ListExperts",
  components: {
    HeaderPage,
    RecordAvatar
  },
  data: function() {
    return {
      experts: [],
      sortType: 1,
      search: "",
      group: ""
    };
  },
  computed: {
    ...mapGetters("expert", ["getExperts", "getMessage"]),
    // Grupos abrangidos: o do âmbito "grupo" ou os dos animais escolhidos
    groups() {
      const names = new Set();
      for (const expert of this.experts) this.groupsOf(expert).forEach(name => names.add(name));
      return [...names].sort();
    },
    filtered() {
      const text = this.search.trim().toLowerCase();
      return this.experts.filter(expert => {
        if (this.group && !this.groupsOf(expert).includes(this.group)) return false;
        if (!text) return true;
        return [expert.name, expert.specialty, expert.institution, expert.email].join(" ").toLowerCase().includes(text);
      });
    }
  },
  methods: {
    fetchExperts() {
      this.$store.dispatch(`expert/${FETCH_EXPERTS}`).then(
        () => {
          this.experts = [...this.getExperts];
          this.experts.sort(this.compareNames);
        },
        err => {
          this.$alert(`${err.message}`, "Erro", "error");
        }
      );
    },
    groupsOf(expert) {
      if (expert.scope === "group") return [expert.group];
      return expert.animals.map(animal => animal.group);
    },
    scopeText(expert) {
      if (expert.scope === "group") return `${EXPERT_SCOPES.group}: ${expert.group}`;
      return `${EXPERT_SCOPES.animals}: ${expert.animals.map(animal => animal.name).join(", ")}`;
    },
    sort() {
      this.sortType *= -1;
      this.experts.sort(this.compareNames);
    },
    compareNames(e1, e2) {
      return e1.name.localeCompare(e2.name) * this.sortType;
    },
    viewExpert(id) {
      const expert = this.experts.find(expert => expert._id === id);
      this.$fire({
        title: escapeHtml(expert.name),
        html: this.generateTemplate(expert),
        imageUrl: expert.photo || undefined,
        imageWidth: 120,
        imageAlt: "Fotografia"
      });
    },
    generateTemplate(expert) {
      let response = `
        <h5>${EXPERT_TITLES[expert.title]} · ${escapeHtml(expert.specialty)}</h5>
        <p>${escapeHtml(expert.institution)}${expert.country ? " (" + escapeHtml(expert.country) + ")" : ""}</p>
        <p><b>Âmbito:</b> ${escapeHtml(this.scopeText(expert))}</p>
        <p><b>E-mail:</b> <a href="mailto:${escapeHtml(expert.email)}">${escapeHtml(expert.email)}</a></p>
      `;
      if (expert.profile) {
        response += `<p><b>Perfil científico:</b> <a href="${escapeHtml(expert.profile)}" target="_blank" rel="noopener">${escapeHtml(expert.profile)}</a></p>`;
      }
      if (expert.biography) response += `<p>${escapeHtml(expert.biography)}</p>`;
      return response;
    },
    removeExpert(id) {
      this.$confirm("Se sim, clique em OK", "Deseja mesmo remover o especialista?", "warning", {
        confirmButtonText: "OK",
        cancelButtonText: "Cancelar"
      }).then(
        () => {
          this.$store.dispatch(`expert/${REMOVE_EXPERT}`, id).then(
            () => {
              this.$alert(this.getMessage, "Especialista removido!", "success");
              this.fetchExperts();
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
    this.fetchExperts();
  }
};
</script>
