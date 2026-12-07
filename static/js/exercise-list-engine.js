/* Compositor determinístico v1. Reutiliza geração/avaliação da bancada; não carrega soluções. */
(function (root, factory) {
  const registry = typeof module === "object" && module.exports ? require("./exercise-list-registry.js") : root.NetStudyExerciseListRegistry;
  const api = factory(registry);
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.NetStudyExerciseListEngine = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (registry) {
  "use strict";
  const VERSION = "1";
  const MAX_SEED_TRIES = 32;
  const MAX_GENERATION_ATTEMPTS = 256;
  const MAX_GENERATION_MS = 2500;
  const DIFFICULTIES = Object.freeze(["foundations","intermediate","advanced","progressive"]);
  const MODALITIES = Object.freeze(["diagnostic","conceptual","multidisciplinary"]);
  const MODES = Object.freeze(["bench","operational"]);
  const copy = value => JSON.parse(JSON.stringify(value));
  function hash(text) {
    let value=2166136261;
    for (const char of String(text)) { value^=char.charCodeAt(0); value=Math.imul(value,16777619); }
    return value>>>0;
  }
  function derivedSeed(seed, patternId, index, retry=0) {
    return String(hash(`exercise-list-v${VERSION}:${seed}:${patternId}:${index}:${retry}`));
  }
  function canonical(value) {
    if (Array.isArray(value)) return `[${value.map(canonical).join(",")}]`;
    if (value && typeof value === "object") return `{${Object.keys(value).filter(key=>key!=="name").sort().map(key=>`${JSON.stringify(key)}:${canonical(value[key])}`).join(",")}}`;
    return JSON.stringify(value);
  }
  function signature(value) { return `i1-${hash(canonical(value)).toString(16).padStart(8,"0")}`; }
  function validateConfig(config) {
    if (!config || typeof config!=="object" || Array.isArray(config)) throw new TypeError("Configuração da lista inválida.");
    if (!registry.LIST_COUNTS.includes(config.count)) throw new TypeError("Escolha 10, 20, 30 ou 50 exercícios.");
    if (!DIFFICULTIES.includes(config.difficulty)) throw new TypeError("Nível de lista inválido.");
    if (!MODALITIES.includes(config.modality)) throw new TypeError("Modalidade inválida.");
    if (!MODES.includes(config.mode)) throw new TypeError("Modo de resolução inválido.");
    if (config.difficulty==="foundations") throw new Error("Fundamentos ainda não possui gerador dedicado; selecione Intermediário, Avançado ou Progressivo.");
    if (config.modality!=="diagnostic") throw new Error(config.modality==="conceptual" ? "A modalidade Conceitual/visual ainda não tem patterns avaliados para composição." : "A atividade multidisciplinar com Orchestrator ainda está em desenvolvimento.");
    if (!Array.isArray(config.contents)||!config.contents.length||config.contents.length>registry.TOPICS.length||new Set(config.contents).size!==config.contents.length)
      throw new TypeError("Selecione ao menos um conteúdo disponível, sem repetições.");
    const validTopics=new Set(registry.TOPICS.filter(topic=>topic.status==="available").map(topic=>topic.id));
    if (config.contents.some(id=>!validTopics.has(id))) throw new Error("Um ou mais conteúdos selecionados ainda não possuem um gerador para esta modalidade.");
    return {contents:[...config.contents].sort(),count:config.count,difficulty:config.difficulty,modality:config.modality,mode:config.mode};
  }
  function eligiblePatterns(contents) {
    const selected=new Set(contents);
    return registry.PATTERNS.filter(pattern=>pattern.curricular&&pattern.contents.length&&pattern.contents.every(id=>selected.has(id)));
  }
  function difficultyAt(configDifficulty,index,count) {
    if (configDifficulty==="intermediate"||configDifficulty==="advanced") return configDifficulty;
    return index < Math.ceil(count*.6) ? "intermediate" : "advanced";
  }
  function compose(configValue, listSeed, exerciseEngine, options = {}) {
    const config=validateConfig(configValue);
    if (typeof listSeed!=="string"&&typeof listSeed!=="number"||!String(listSeed).trim()||String(listSeed).length>40)
      throw new TypeError("Seed da lista inválida.");
    if (!exerciseEngine||typeof exerciseEngine.generateExercise!=="function") throw new TypeError("Exercise Engine indisponível.");
    const patterns=eligiblePatterns(config.contents);
    if (!patterns.length) throw new Error("A seleção não possui pattern gerativo compatível. Reveja os conteúdos ou escolha uma modalidade disponível.");
    const seed=String(listSeed), seenInstances=new Set(), recent=new Set(options.excludeInstanceSignatures||[]), activities=[];
    const rotation=hash(seed)%patterns.length;
    const startedAt=typeof performance!="undefined"&&performance.now?performance.now():Date.now();
    let generationAttempts=0;
    for(let index=0;index<config.count;index++){
      let selected=null;
      for(let offset=0;offset<patterns.length;offset++){
        const pattern=patterns[(rotation+index+offset)%patterns.length];
        const difficulty=difficultyAt(config.difficulty,index,config.count);
        if(!pattern.difficulties.includes(difficulty))continue;
        for(let retry=0;retry<MAX_SEED_TRIES;retry++){
          const now=typeof performance!="undefined"&&performance.now?performance.now():Date.now();
          if(generationAttempts>=MAX_GENERATION_ATTEMPTS||now-startedAt>MAX_GENERATION_MS)
            throw new Error(`Composição interrompida pelo limite de segurança (${generationAttempts} gerações). Nenhuma lista parcial foi salva.`);
          const itemSeed=derivedSeed(seed,pattern.id,index,retry);
          let instance;
          generationAttempts++;
          try{instance=exerciseEngine.generateExercise(pattern.exerciseId,itemSeed,{difficulty,mode:config.mode});}
          catch(error){if(retry===MAX_SEED_TRIES-1)throw new Error(`Não foi possível gerar ${pattern.label}: ${error.message}`);continue;}
          if(!instance?.scenario||instance.exerciseId!==pattern.exerciseId||instance.seed!==itemSeed||instance.difficulty!==difficulty)
            throw new Error(`O gerador ${pattern.exerciseId} devolveu uma instância fora do contrato.`);
          const instanceSignature=signature({exerciseId:instance.exerciseId,difficulty:instance.difficulty,mode:instance.mode||config.mode,scenario:instance.scenario});
          if(seenInstances.has(instanceSignature)||recent.has(instanceSignature))continue;
          seenInstances.add(instanceSignature);
          selected={activityId:`activity-${String(index+1).padStart(2,"0")}`,patternId:pattern.id,patternVersion:pattern.version,
            exerciseId:pattern.exerciseId,generatorVersion:"1",seed:itemSeed,difficulty,mode:instance.mode||config.mode,
            instanceSignature,pedagogicalSignature:pattern.diversitySignature,status:"pending",attemptId:null};
          break;
        }
        if(selected)break;
      }
      if(!selected)throw new Error(`Combinações válidas esgotadas no item ${index+1}/${config.count}; nenhuma atividade duplicada foi inserida.`);
      activities.push(selected);
    }
    return {schemaVersion:1,listGeneratorVersion:VERSION,seed,configuration:config,status:"not_started",activities};
  }
  return Object.freeze({VERSION,MAX_SEED_TRIES,MAX_GENERATION_ATTEMPTS,MAX_GENERATION_MS,DIFFICULTIES,MODALITIES,MODES,validateConfig,eligiblePatterns,difficultyAt,compose,derivedSeed,signature});
});
