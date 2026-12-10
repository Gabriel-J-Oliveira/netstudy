(function(root,factory){
  const content=typeof module==="object"&&module.exports?require("./living-game-content.js"):root.NetStudyLivingGameContent;
  const api=factory(content);
  if(typeof module==="object"&&module.exports)module.exports=api;else root.NetStudyLivingGameEvaluator=api;
})(typeof globalThis!=="undefined"?globalThis:this,function(content){
  "use strict";
  const same=(actual,expected)=>JSON.stringify(actual)===JSON.stringify(expected);
  function endpoint(mode,end,target){
    const expected=mode==="guided"?{plugA:"pc-a-eth0",plugB:"pc-b-eth0"}:mode==="checkpoint"?{plugA:"pc-c-eth0",plugB:"sw1-port-3"}:null;
    if(!expected||!Object.hasOwn(expected,end))return{correct:false,feedback:"Esta ponta não pertence à conexão disponível."};
    if(target===expected[end])return{correct:true,feedback:"Conector encaixado na interface correta."};
    if(["usb","hdmi"].includes(target))return{correct:false,feedback:"Esse conector tem outra função. Use a interface Ethernet, que corresponde ao cabo deste cenário."};
    if(target===expected[end==="plugA"?"plugB":"plugA"])return{correct:false,feedback:"Essa outra interface pertence à ponta oposta do cabo. Conecte cada ponta a um dispositivo do percurso."};
    return{correct:false,feedback:"Confira o rótulo da estação e da porta física antes de encaixar o cabo."};
  }
  function phaseOneRapid(index,response){
    const correct=index===0?response==="ethernet-interface":index===1?same(response?.pairs,{device:"purpose",interface:"connects",medium:"signals"}):index===2&&response==="loose-connector";
    const item=content.phases[0].rapidFire[index];
    return{correct,feedback:correct?item.correctFeedback:item.wrongFeedback};
  }
  function checkpointOneInterpretation(value){
    const correct=value==="physical-signal";
    return{correct,feedback:correct?content.phases[0].checkpoint.successFeedback:"O enlace físico não demonstra que um arquivo foi enviado ou que uma aplicação respondeu. Procure o que o LED do enlace realmente confirma."};
  }
  function protocolMessage(message,rule=content.phases[1].experiment){
    const delivered=typeof message==="string"&&message.trim().length>0;
    const understood=delivered&&message.trim().toUpperCase()===rule.request;
    return{delivered,understood,reply:understood?rule.response:null,feedback:!delivered?"Escreva uma mensagem para transmitir.":understood?"O receptor recebeu a mensagem e a interpretou segundo a regra apresentada.":"O receptor recebeu o texto, mas ele não corresponde à solicitação esperada. O enlace continua ativo."};
  }
  function phaseTwoRapid(index,response){
    const correct=index===0?same(response?.pairs,{link:"path",protocol:"rules"}):index===1?response==="rule-mismatch":index===2&&same(response?.order,["request","interpret","response"]);
    const item=content.phases[1].rapidFire[index];
    return{correct,feedback:correct?item.correctFeedback:item.wrongFeedback};
  }
  function checkpointTwoRequest(variantIndex,message){
    const variant=content.phases[1].checkpoint.variants[variantIndex];
    const correct=Boolean(variant)&&typeof message==="string"&&message.trim().toUpperCase()===variant.request;
    return{correct,reply:correct?variant.response:null,feedback:correct?"A solicitação segue a regra. O destinatário respondeu: "+variant.response+".":"A regra pede uma solicitação diferente. Releia o exemplo e tente novamente."};
  }
  function checkpointTwoDiagnosis(value){
    const correct=value==="shared-rule";
    return{correct,feedback:correct?content.phases[1].checkpoint.successFeedback:"A mensagem chegou e o enlace está ativo. A evidência aponta para a regra usada para interpretar o conteúdo."};
  }
  return Object.freeze({endpoint,phaseOneRapid,checkpointOneInterpretation,protocolMessage,phaseTwoRapid,checkpointTwoRequest,checkpointTwoDiagnosis});
});
