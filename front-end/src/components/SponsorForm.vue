<template>
  <!-- MiniProj2: formulário de patrocinador, usado em AddSponsor e EditSponsor -->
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
          <label for="sltType">Tipo *</label>
          <select id="sltType" v-model="form.type" class="form-control form-control-lg" required>
            <option value="">-- SELECIONA TIPO --</option>
            <option v-for="(label, code) in types" :key="code" :value="code">{{ label }}</option>
          </select>
        </div>
        <div class="form-group col-md-6">
          <label for="sltLevel">Nível *</label>
          <select id="sltLevel" v-model="form.level" class="form-control form-control-lg" required>
            <option value="">-- SELECIONA NÍVEL --</option>
            <option v-for="(label, code) in levels" :key="code" :value="code">{{ label }}</option>
          </select>
        </div>
      </div>
    </fieldset>

    <fieldset class="mb-3">
      <legend class="h5">Patrocínio</legend>
      <div class="form-group">
        <label>Animais apoiados * (pelo menos um)</label>
        <AnimalPicker v-model="form.animals" :state="animalsState" />
      </div>
      <div class="form-group">
        <label for="dteStart">Patrocinador desde *</label>
        <input v-model="form.start_date" type="date" class="form-control form-control-lg" id="dteStart" required />
      </div>
      <div class="form-group">
        <label for="txtMessage">Mensagem (até 300 caracteres)</label>
        <textarea v-model="form.message" id="txtMessage" class="form-control" rows="3" maxlength="300"></textarea>
      </div>
    </fieldset>

    <fieldset class="mb-3">
      <legend class="h5">Contactos</legend>
      <div class="form-group">
        <label for="txtEmail">E-mail *</label>
        <input v-model.trim="form.email" type="email" class="form-control form-control-lg" id="txtEmail" required />
      </div>
      <div class="form-group">
        <label for="txtWebsite">Website</label>
        <input v-model.trim="form.website" type="url" class="form-control form-control-lg" id="txtWebsite" placeholder="https://" />
      </div>
      <div class="form-group">
        <label for="txtLogo">Logótipo (URL de imagem)</label>
        <input v-model.trim="form.logo" type="url" class="form-control form-control-lg" id="txtLogo" placeholder="https://" />
      </div>
    </fieldset>

    <button type="submit" class="btn btn-outline-success btn-lg mr-2">
      <i :class="'fas ' + submitIcon"></i> {{ submitText }}
    </button>
    <router-link :to="{ name: 'listSponsors' }" tag="button" class="btn btn-outline-danger btn-lg">
      <i class="fas fa-window-close"></i> CANCELAR
    </router-link>
  </form>
</template>

<script>
import AnimalPicker from "@/components/AnimalPicker.vue";
import { SPONSOR_TYPES, SPONSOR_LEVELS } from "@/labels";

export default {
  name: "SponsorForm",
  components: { AnimalPicker },
  props: {
    sponsor: { type: Object, default: () => ({}) },
    submitText: { type: String, default: "ADICIONAR" },
    submitIcon: { type: String, default: "fa-plus-square" }
  },
  data: function() {
    const s = this.sponsor;
    return {
      types: SPONSOR_TYPES,
      levels: SPONSOR_LEVELS,
      submitted: false,
      errors: [],
      form: {
        _id: s._id,
        name: s.name || "",
        type: s.type || "",
        level: s.level || "",
        // A API devolve os animais com nome e grupo; no formulário guardam-se só os identificadores
        animals: (s.animals || []).map(animal => animal._id || animal),
        start_date: s.start_date ? String(s.start_date).substr(0, 10) : "",
        email: s.email || "",
        website: s.website || "",
        logo: s.logo || "",
        message: s.message || ""
      }
    };
  },
  computed: {
    animalsState() {
      return this.submitted && this.form.animals.length === 0 ? false : null;
    }
  },
  methods: {
    // Validação no navegador: campos do HTML (required, type, maxlength) e a regra "pelo menos um animal"
    validate() {
      const errors = [];
      const labels = { txtName: "Nome", sltType: "Tipo", sltLevel: "Nível", dteStart: "Patrocinador desde", txtEmail: "E-mail", txtWebsite: "Website", txtLogo: "Logótipo", txtMessage: "Mensagem" };
      for (const field of this.$refs.form.querySelectorAll("input, select, textarea")) {
        if (field.id && labels[field.id] && !field.checkValidity()) {
          errors.push(`${labels[field.id]}: ${field.validationMessage}`);
        }
      }
      if (this.form.animals.length === 0) errors.push("Animais apoiados: escolha pelo menos um animal");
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
      this.$emit("submit", { ...this.form, animals: [...this.form.animals] });
    }
  }
};
</script>
