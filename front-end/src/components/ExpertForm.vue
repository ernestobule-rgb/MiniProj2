<template>
  <!-- MiniProj2: formulário de especialista, usado em AddExpert e EditExpert -->
  <form @submit.prevent="submit" novalidate ref="form">
    <b-alert :show="errors.length > 0" variant="danger" tabindex="-1" ref="summary">
      <strong>Corrija os seguintes campos:</strong>
      <ul class="mb-0">
        <li v-for="error in errors" :key="error">{{ error }}</li>
      </ul>
    </b-alert>

    <fieldset class="mb-3">
      <legend class="h5">Identificação</legend>
      <div class="form-group">
        <label for="txtName">Nome *</label>
        <input v-model.trim="form.name" type="text" class="form-control form-control-lg" id="txtName" maxlength="80" required />
      </div>
      <div class="form-row">
        <div class="form-group col-md-6">
          <label for="sltTitle">Título académico *</label>
          <select id="sltTitle" v-model="form.title" class="form-control form-control-lg" required>
            <option value="">-- SELECIONA TÍTULO --</option>
            <option v-for="(label, code) in titles" :key="code" :value="code">{{ label }}</option>
          </select>
        </div>
        <div class="form-group col-md-6">
          <label for="txtSpecialty">Especialidade *</label>
          <input v-model.trim="form.specialty" type="text" class="form-control form-control-lg" id="txtSpecialty" list="specialties" required />
          <datalist id="specialties">
            <option v-for="specialty in specialties" :key="specialty" :value="specialty"></option>
          </datalist>
        </div>
      </div>
    </fieldset>

    <fieldset class="mb-3">
      <legend class="h5">Âmbito *</legend>
      <b-form-radio-group v-model="form.scope" :options="scopeOptions" name="scope" class="mb-3"></b-form-radio-group>

      <div v-if="form.scope === 'group'" class="form-group">
        <label for="sltGroup">Grupo *</label>
        <select id="sltGroup" v-model="form.group" class="form-control form-control-lg" required>
          <option value="">-- SELECIONA GRUPO --</option>
          <option v-for="group in groups" :key="group" :value="group">{{ group }}</option>
        </select>
        <small v-if="form.group" class="form-text text-muted">
          Animais do grupo: {{ animalsOfGroup.join(", ") || "nenhum" }}. Os animais que venham a ser registados neste grupo ficam também associados.
        </small>
      </div>

      <div v-if="form.scope === 'animals'" class="form-group">
        <label>Animais acompanhados * (pelo menos um)</label>
        <AnimalPicker v-model="form.animals" :state="animalsState" />
      </div>
    </fieldset>

    <fieldset class="mb-3">
      <legend class="h5">Instituição e contactos</legend>
      <div class="form-row">
        <div class="form-group col-md-8">
          <label for="txtInstitution">Instituição *</label>
          <input v-model.trim="form.institution" type="text" class="form-control form-control-lg" id="txtInstitution" required />
        </div>
        <div class="form-group col-md-4">
          <label for="txtCountry">País</label>
          <input v-model.trim="form.country" type="text" class="form-control form-control-lg" id="txtCountry" />
        </div>
      </div>
      <div class="form-group">
        <label for="txtEmail">E-mail *</label>
        <input v-model.trim="form.email" type="email" class="form-control form-control-lg" id="txtEmail" required />
      </div>
      <div class="form-group">
        <label for="txtProfile">Perfil científico (ORCID ou página)</label>
        <input v-model.trim="form.profile" type="url" class="form-control form-control-lg" id="txtProfile" placeholder="https://" />
      </div>
      <div class="form-group">
        <label for="txtPhoto">Fotografia (URL de imagem)</label>
        <input v-model.trim="form.photo" type="url" class="form-control form-control-lg" id="txtPhoto" placeholder="https://" />
      </div>
      <div class="form-group">
        <label for="txtBiography">Biografia (até 400 caracteres)</label>
        <textarea v-model="form.biography" id="txtBiography" class="form-control" rows="4" maxlength="400"></textarea>
      </div>
    </fieldset>

    <button type="submit" class="btn btn-outline-success btn-lg mr-2">
      <i :class="'fas ' + submitIcon"></i> {{ submitText }}
    </button>
    <router-link :to="{ name: 'listExperts' }" tag="button" class="btn btn-outline-danger btn-lg">
      <i class="fas fa-window-close"></i> CANCELAR
    </router-link>
  </form>
</template>

<script>
import AnimalPicker from "@/components/AnimalPicker.vue";
import { EXPERT_TITLES, EXPERT_SCOPES } from "@/labels";
import { FETCH_ANIMALS } from "@/store/animals/animal.constants";
import { mapGetters } from "vuex";

export default {
  name: "ExpertForm",
  components: { AnimalPicker },
  props: {
    expert: { type: Object, default: () => ({}) },
    submitText: { type: String, default: "ADICIONAR" },
    submitIcon: { type: String, default: "fa-plus-square" }
  },
  data: function() {
    const e = this.expert;
    return {
      titles: EXPERT_TITLES,
      scopeOptions: Object.keys(EXPERT_SCOPES).map(code => ({ value: code, text: EXPERT_SCOPES[code] })),
      specialties: ["Primatologia", "Ornitologia", "Herpetologia", "Ictiologia", "Mastozoologia", "Grandes felinos", "Conservação"],
      submitted: false,
      errors: [],
      form: {
        _id: e._id,
        name: e.name || "",
        title: e.title || "",
        specialty: e.specialty || "",
        scope: e.scope || "group",
        group: e.group || "",
        animals: (e.animals || []).map(animal => animal._id || animal),
        institution: e.institution || "",
        country: e.country || "",
        email: e.email || "",
        profile: e.profile || "",
        photo: e.photo || "",
        biography: e.biography || ""
      }
    };
  },
  computed: {
    ...mapGetters("animal", ["getAnimals"]),
    // Grupos existentes nos animais: assim o valor gravado coincide com o campo group de cada animal
    groups() {
      return [...new Set(this.getAnimals.map(animal => animal.group))].sort();
    },
    animalsOfGroup() {
      return this.getAnimals.filter(animal => animal.group === this.form.group).map(animal => animal.name);
    },
    animalsState() {
      return this.submitted && this.form.animals.length === 0 ? false : null;
    }
  },
  methods: {
    validate() {
      const errors = [];
      const labels = { txtName: "Nome", sltTitle: "Título académico", txtSpecialty: "Especialidade", sltGroup: "Grupo", txtInstitution: "Instituição", txtEmail: "E-mail", txtProfile: "Perfil científico", txtPhoto: "Fotografia", txtBiography: "Biografia" };
      for (const field of this.$refs.form.querySelectorAll("input, select, textarea")) {
        if (field.id && labels[field.id] && !field.checkValidity()) {
          errors.push(`${labels[field.id]}: ${field.validationMessage}`);
        }
      }
      if (this.form.scope === "animals" && this.form.animals.length === 0) {
        errors.push("Animais acompanhados: escolha pelo menos um animal");
      }
      return errors;
    },
    submit() {
      this.submitted = true;
      this.errors = this.validate();
      if (this.errors.length > 0) {
        this.$nextTick(() => {
          const summary = this.$refs.summary && this.$refs.summary.$el;
          if (summary && summary.focus) summary.focus();
        });
        return;
      }
      // Envia só a ligação do âmbito escolhido: o grupo ou a lista de animais
      const payload = { ...this.form };
      if (payload.scope === "group") payload.animals = [];
      else {
        payload.group = "";
        payload.animals = [...payload.animals];
      }
      this.$emit("submit", payload);
    }
  },
  created() {
    if (this.getAnimals.length === 0) {
      this.$store.dispatch(`animal/${FETCH_ANIMALS}`).catch(err => this.$alert(`${err.message}`, "Erro", "error"));
    }
  }
};
</script>
