/* Compositor v2; combina patterns conceituais puros com famílias existentes da bancada. */
(function(root,factory){
  const registry=typeof module==="object"&&module.exports?require("./exercise-list-registry.js"):root.NetStudyExerciseListRegistry;
  const concepts=typeof module==="object"&&module.exports?require("./exercise-list-concept-engine.js"):root.NetStudyExerciseListConceptEngine;
  const api=factory(registry,concepts);
  if(typeof module==="object"&&module.exports)module.exports=api;else root.NetStudyExerciseListEngine=api;
})(typeof globalThis!=="undefined"?globalThis:this,function(registry,concepts){
  "use strict";
  const VERSION="2",MAX_SEED_TRIES=32,MAX_GENERATION_ATTEMPTS=256,MAX_GENERATION_MS=2500;
  const DIFFICULTIES=Object.freeze(["foundations","intermediate","advanced","progressive"]),MODALITIES=Object.freeze(["diagnostic","conceptual","combined","multidisciplinary"]),MODES=Object.freeze(["bench","operational"]);
  function hash(text){let value=2166136261;for(const char of String(text)){value^=char.charCodeAt(0);value=Math.imul(value,16777619);}return value>>>0;}
  function derivedSeed(seed,patternId,index,retry=0){return String(hash(`exercise-list-v${VERSION}:${seed}:${patternId}:${index}:${retry}`));}
  function canonical(value,stripSeed=false){if(Array.isArray(value))return`[${value.map(item=>canonical(item,stripSeed)).join(",")}]`;if(value&&typeof value==="object")return`{${Object.keys(value).filter(key=>key!=="name"&&(!stripSeed||key!=="seed")).sort().map(key=>`${JSON.stringify(key)}:${canonical(value[key],stripSeed)}`).join(",")}}`;return JSON.stringify(value);}
  function signature(value){return`i1-${hash(canonical(value)).toString(16).padStart(8,"0")}`;}
  function conceptSignature(value){return`i2-${hash(canonical(value,true)).toString(16).padStart(8,"0")}`;}
  function patternsFor(contents,modality){const selected=new Set(contents),kinds=modality==="diagnostic"?["diagnostic"]:modality==="conceptual"?["conceptual"]:modality==="combined"?["conceptual","diagnostic"]:[];
    return registry.PATTERNS.filter(pattern=>pattern.curricular&&kinds.includes(pattern.kind)&&pattern.contents.length&&pattern.contents.every(id=>selected.has(id)));}
  function validateConfig(config){
    if(!config||typeof config!=="object"||Array.isArray(config))throw new TypeError("Configuração da lista inválida.");
    if(!registry.LIST_COUNTS.includes(config.count))throw new TypeError("Escolha 10, 20, 30 ou 50 exercícios.");
    if(!DIFFICULTIES.includes(config.difficulty))throw new TypeError("Nível de lista inválido.");
    if(!MODALITIES.includes(config.modality))throw new TypeError("Modalidade inválida.");
    if(!MODES.includes(config.mode))throw new TypeError("Modo de resolução inválido.");
    if(config.modality==="multidisciplinary")throw new Error("A integração multidisciplinar completa com Orchestrator fica para o EXL-04; escolha Combinada para intercalar atividades independentes.");
    if(config.difficulty==="foundations"&&config.modality==="diagnostic")throw new Error("Fundamentos ainda não está disponível para diagnóstico da bancada.");
    if(!Array.isArray(config.contents)||!config.contents.length||config.contents.length>registry.TOPICS.length||new Set(config.contents).size!==config.contents.length)throw new TypeError("Selecione ao menos um conteúdo, sem repetições.");
    const valid=new Set(registry.TOPICS.filter(topic=>config.modality==="combined"?topic.modalities?.length:topic.modalities?.includes(config.modality)).map(topic=>topic.id));
    if(config.contents.some(id=>!valid.has(id)))throw new Error("A seleção contém conteúdo sem cobertura nesta modalidade. Confira os indicadores de cobertura.");
    if(config.difficulty==="foundations"&&!config.contents.some(id=>patternsFor([id],"conceptual").length))throw new Error("Fundamentos requer ao menos um conteúdo com pattern conceitual disponível.");
    return{contents:[...config.contents].sort(),count:config.count,difficulty:config.difficulty,modality:config.modality,mode:config.mode};
  }
  function eligiblePatterns(contents,modality="diagnostic"){return patternsFor(contents,modality);}
  function difficultyAt(value,index,count){if(value!=="progressive")return value;return index<Math.ceil(count*.2)?"foundations":index<Math.ceil(count*.6)?"intermediate":"advanced";}
  function signatureFor(pattern,instance,config){return pattern.kind==="conceptual"?conceptSignature({patternId:pattern.id,definition:instance}):signature({exerciseId:instance.exerciseId,difficulty:instance.difficulty,mode:instance.mode||config.mode,scenario:instance.scenario});}
  function generate(pattern,seed,difficulty,config,engine){if(pattern.kind==="conceptual")return concepts.generate(pattern.id,seed,difficulty);
    if(!engine||typeof engine.generateExercise!=="function")throw new TypeError("Exercise Engine indisponível.");
    return engine.generateExercise(pattern.exerciseId,seed,{difficulty,mode:config.mode});}
  function validInstance(pattern,instance,seed,difficulty){if(pattern.kind==="conceptual")return Boolean(instance?.interaction&&instance.patternId===pattern.id&&instance.generatorVersion===concepts.VERSION&&instance.seed===seed&&instance.difficulty===difficulty);
    return Boolean(instance?.scenario&&instance.exerciseId===pattern.exerciseId&&instance.seed===seed&&instance.difficulty===difficulty);}
  function compose(configValue,listSeed,exerciseEngine,options={}){
    const config=validateConfig(configValue);if(typeof listSeed!=="string"&&typeof listSeed!=="number"||!String(listSeed).trim()||String(listSeed).length>40)throw new TypeError("Seed da lista inválida.");
    if(config.modality!=="conceptual"&&(!exerciseEngine||typeof exerciseEngine.generateExercise!=="function"))throw new TypeError("Exercise Engine indisponível.");
    if(config.modality!=="diagnostic"&&(!concepts||typeof concepts.generate!=="function"))throw new TypeError("Motor conceitual indisponível.");
    const patterns=patternsFor(config.contents,config.modality);if(!patterns.length)throw new Error("A seleção não possui patterns compatíveis; nenhum conteúdo foi incluído silenciosamente.");
    const seed=String(listSeed),seenInstances=new Set(),recent=new Set(options.excludeInstanceSignatures||[]),activities=[],rotation=hash(seed)%patterns.length;
    const started=typeof performance!=="undefined"&&performance.now?performance.now():Date.now();let attempts=0;
    for(let index=0;index<config.count;index++){
      const wanted=difficultyAt(config.difficulty,index,config.count),difficultyPatterns=patterns.filter(p=>p.difficulties.includes(wanted));
      let pool=difficultyPatterns;
      if(!pool.length&&config.difficulty==="progressive")pool=patterns.filter(p=>p.difficulties.includes(wanted==="foundations"?"intermediate":"advanced"));
      if(!pool.length)throw new Error(`Não há pattern com cobertura para a dificuldade do item ${index+1}; reduza a dificuldade ou altere os conteúdos.`);
      const order=pool.map((_,offset)=>pool[(rotation+index+offset)%pool.length]);let selected=null;
      for(const pattern of order){const difficulty=pattern.difficulties.includes(wanted)?wanted:wanted==="foundations"?"intermediate":"advanced";
        for(let retry=0;retry<MAX_SEED_TRIES;retry++){
          const now=typeof performance!=="undefined"&&performance.now?performance.now():Date.now();if(attempts>=MAX_GENERATION_ATTEMPTS||now-started>MAX_GENERATION_MS)throw new Error(`Composição interrompida pelo limite de segurança (${attempts} gerações). Nenhuma lista parcial foi salva.`);
          const itemSeed=derivedSeed(seed,pattern.id,index,retry);attempts++;let instance;
          try{instance=generate(pattern,itemSeed,difficulty,config,exerciseEngine);}catch(error){if(retry===MAX_SEED_TRIES-1)throw new Error(`Não foi possível gerar ${pattern.label}: ${error.message}`);continue;}
          if(!validInstance(pattern,instance,itemSeed,difficulty))throw new Error(`O gerador ${pattern.id} devolveu uma instância fora do contrato.`);
          const instanceSignature=signatureFor(pattern,instance,config);if(seenInstances.has(instanceSignature)||recent.has(instanceSignature))continue;
          seenInstances.add(instanceSignature);selected={activityId:`activity-${String(index+1).padStart(2,"0")}`,patternId:pattern.id,patternVersion:pattern.version,exerciseId:pattern.exerciseId,
            generatorVersion:pattern.kind==="conceptual"?concepts.VERSION:"1",kind:pattern.kind,seed:itemSeed,difficulty,mode:config.mode,instanceSignature,
            pedagogicalSignature:pattern.diversitySignature,status:"pending",attemptId:null,conceptProgress:null,archivedSummary:null};break;
        }
        if(selected)break;
      }
      if(!selected)throw new Error(`Combinações válidas esgotadas no item ${index+1}/${config.count}; nenhuma atividade repetida foi inserida.`);activities.push(selected);
    }
    return{schemaVersion:2,listGeneratorVersion:VERSION,seed,configuration:config,status:"not_started",activities};
  }
  return Object.freeze({VERSION,MAX_SEED_TRIES,MAX_GENERATION_ATTEMPTS,MAX_GENERATION_MS,DIFFICULTIES,MODALITIES,MODES,validateConfig,eligiblePatterns,patternsFor,difficultyAt,compose,derivedSeed,signature,conceptSignature});
});
