/*
 * Tudo o que aparece no convite fica aqui.
 * Edite este arquivo; o resto do código não precisa mudar.
 */
window.CONVITE = {
  nome: 'WESLEY\nPEREIRA\nDA SILVA',          // como aparece na janela (\n = quebra de linha)
  nomeCompleto: 'Wesley Pereira da Silva',     // usado na agenda e na prévia
  primeiroNome: 'Wesley',
  curso: 'CIÊNCIA DA COMPUTAÇÃO • PUCRS',
  ano: '2027',
  mensagem: 'O futuro não se\nespera.\nSe constrói.',

  evento: {
    data: '2027-02-06',        // AAAA-MM-DD
    horario: null,             // ex.: '19:30'. Enquanto for null aparece "Horário a definir"
    duracaoHoras: 5,           // usado na agenda quando houver horário
    local: 'Cenna',
    endereco: '',              // TODO: endereço completo (aparece na agenda)
    mapa: 'Cenna'              // TODO: texto buscado no Google Maps. Ex.: 'Cenna, Rua X, 123 - Porto Alegre'
  },

  rsvp: {
    endpoint: 'https://script.google.com/macros/s/AKfycbwBR7dZOcz9rksCRW3BsfYJyUkS-uwSmkkwsDtIOzeLVZcWr5NLEvdZmPr9x0LisG34/exec',
    maxAcompanhantes: 3
  },

  // Vídeo que aparece no "Windows Media Player" para quem confirma que vai.
  // Vazio = o player mostra "vídeo em breve".
  video: {
    src: '',                          // ex.: 'video/mensagem.mp4' (arquivo dentro da pasta video/)
    poster: ''                        // imagem opcional antes do play (ex.: 'img/capa-video.jpg')
  },

  // EXEMPLO — troque pela sua história. O primeiro item é o mais recente.
  trajetoria: [
    { hash: 'f1a1c0d', msg: 'merge: formatura_2027 → main', tag: 'HEAD -> main' },
    { hash: '7cc2a26', msg: 'feat: TCC entregue e aprovado' },
    { hash: '3b1d9e2', msg: 'fix: sobrevivi às provas de Cálculo' },
    { hash: '5e7a0b4', msg: 'chore: muitas madrugadas de código' },
    { hash: '1e110a0', msg: 'init: primeiro "Hello, World!"' }
  ],

  contributors: [
    { nome: 'Família', papel: 'por todo o apoio em cada etapa' },
    { nome: 'Amigos', papel: 'pelas madrugadas, risadas e trabalhos em grupo' },
    { nome: 'Professores', papel: 'por cada linha de conhecimento' },
    { nome: 'Você', papel: 'por fazer parte deste commit ♥' }
  ]
};
